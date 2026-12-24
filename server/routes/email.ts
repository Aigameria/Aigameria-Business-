import express, { Router } from 'express';
import { z } from 'zod';
import type { Database } from '../db/database';
import type { ServerConfig } from '../config';
import { asyncHandler, HttpError } from '../http/errors';
import { requireAuth, requireCsrf } from '../middleware/auth';
import { EmailService } from '../services/emailService';
import type { UkEmailProviderId } from '../../src/services/ukEmailIntegration';

const providerSchema = z.enum(['gmail', 'outlook']);

const draftUpdateSchema = z.object({
  subject: z.string().min(3).max(300),
  body: z.string().min(20).max(30_000),
});

const approveSchema = z.object({
  approvedByFounder: z.literal(true),
  approvalText: z.string().trim().min(10).max(4000),
});

const sendSchema = z.object({
  approvedByFounder: z.literal(true),
  accountId: z.string().optional(),
});

const legacySendSchema = z.object({
  opportunityId: z.string().trim().min(1),
  to: z.string(),
  subject: z.string(),
  body: z.string(),
  attachments: z.array(z.string()).optional(),
  idempotencyKey: z.string().trim().min(4),
  approvedByFounder: z.boolean(),
  draftId: z.string().optional(),
});

const attachmentSchema = z.object({ documentId: z.string().trim().min(1) });

function parseProvider(value: unknown): UkEmailProviderId {
  const parsed = providerSchema.safeParse(value);
  if (!parsed.success) {
    throw new HttpError(404, 'Unknown email provider. Supported providers: gmail, outlook.', 'UNKNOWN_PROVIDER');
  }
  return parsed.data;
}

export function createEmailRouter(
  db: Database,
  config: ServerConfig,
  email: EmailService = new EmailService(db, config)
): Router {
  const router = Router();
  const auth = requireAuth(db, config);
  const csrf = requireCsrf(db, config);

  router.get(
    '/status',
    auth,
    asyncHandler(async (req, res) => {
      res.json(await email.getStatus(req.auth!.userId));
    })
  );

  router.get(
    '/oauth/:provider/start',
    auth,
    asyncHandler(async (req, res) => {
      const provider = parseProvider(req.params.provider);
      const redirectAfter =
        typeof req.query.redirect === 'string' ? req.query.redirect : undefined;
      const { url } = await email.startOAuth(req.auth!.userId, provider, redirectAfter);
      res.redirect(302, url);
    })
  );

  router.get(
    '/oauth/:provider/callback',
    asyncHandler(async (req, res) => {
      const provider = parseProvider(req.params.provider);
      const result = await email.handleOAuthCallback(provider, {
        code: typeof req.query.code === 'string' ? req.query.code : undefined,
        state: typeof req.query.state === 'string' ? req.query.state : undefined,
        error: typeof req.query.error === 'string' ? req.query.error : undefined,
      });
      if (req.query.format === 'json' || req.accepts(['json', 'html']) === 'json') {
        res.json({ connected: true, accountId: result.accountId, provider, emailAddress: result.emailAddress });
        return;
      }
      const frontend =
        config.appOrigins[0] || config.publicBaseUrl || 'http://localhost:5173';
      const safeRedirect = result.redirectAfter.startsWith('/') && !result.redirectAfter.startsWith('//')
        ? result.redirectAfter
        : '/';
      const separator = safeRedirect.includes('?') ? '&' : '?';
      res.redirect(
        302,
        `${frontend}${safeRedirect}${separator}email=connected&provider=${provider}`
      );
    })
  );

  router.post(
    '/disconnect',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const accountId =
        req.body && typeof req.body.accountId === 'string' ? req.body.accountId : undefined;
      res.json(await email.disconnect(req.auth!.userId, accountId));
    })
  );

  router.get(
    '/drafts',
    auth,
    asyncHandler(async (req, res) => {
      res.json({ drafts: await email.listDrafts(req.auth!.userId) });
    })
  );

  router.post(
    '/drafts/prepare',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      res.json(await email.prepareOutreachDrafts(req.auth!.userId));
    })
  );

  router.put(
    '/drafts/:id',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = draftUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, 'Valid subject and body are required.', 'VALIDATION_FAILED');
      }
      res.json({
        draft: await email.updateDraft(req.auth!.userId, req.params.id, parsed.data),
      });
    })
  );

  router.post(
    '/drafts/:id/approve',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = approveSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(
          403,
          'Explicit founder approval (approvedByFounder: true) and approvalText are required.',
          'EXPLICIT_APPROVAL_REQUIRED'
        );
      }
      res.json({
        draft: await email.approveDraft(req.auth!.userId, req.params.id, {
          approvedByFounder: true,
          approvalText: parsed.data.approvalText,
          actor: req.auth!.displayName,
          ipHash: req.clientIpHash,
        }),
      });
    })
  );

  router.post(
    '/drafts/:id/sync',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const accountId =
        req.body && typeof req.body.accountId === 'string' ? req.body.accountId : undefined;
      res.json({
        draft: await email.syncProviderDraft(req.auth!.userId, req.params.id, accountId),
      });
    })
  );

  router.post(
    '/drafts/:id/attachments',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = attachmentSchema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(400, 'documentId is required.', 'VALIDATION_FAILED');
      res.status(201).json({
        draft: await email.addDraftAttachment(
          req.auth!.userId,
          req.params.id,
          parsed.data.documentId
        ),
      });
    })
  );

  router.delete(
    '/drafts/:id/attachments/:attachmentId',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      res.json({
        draft: await email.removeDraftAttachment(
          req.auth!.userId,
          req.params.id,
          req.params.attachmentId
        ),
      });
    })
  );

  router.post(
    '/drafts/:id/send',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = sendSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(403, 'Explicit founder approval (approvedByFounder: true) is required.', 'EXPLICIT_APPROVAL_REQUIRED');
      }
      const result = await email.sendDraft(req.auth!.userId, req.params.id, {
        approvedByFounder: true,
        accountId: parsed.data.accountId,
      });
      res.json({
        status: 'SENT_NOT_CONFIRMED',
        messageId: result.messageId,
        threadId: result.threadId,
        deliveryConfirmed: false,
        providerResponse: result.providerResponse,
        draft: result.draft,
      });
    })
  );

  router.post(
    '/send',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = legacySendSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, 'Valid approved send request is required.', 'VALIDATION_FAILED');
      }
      const result = await email.sendByLegacyRequest(req.auth!.userId, parsed.data);
      res.json(result);
    })
  );

  router.get(
    '/replies',
    auth,
    asyncHandler(async (req, res) => {
      res.json({ messages: await email.listReplies(req.auth!.userId) });
    })
  );

  router.post(
    '/replies/sync',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const accountId =
        req.body && typeof req.body.accountId === 'string' ? req.body.accountId : undefined;
      res.json(await email.syncReplies(req.auth!.userId, accountId));
    })
  );

  router.post(
    '/webhooks/gmail',
    express.json({ limit: '512kb', strict: false }),
    asyncHandler(async (req, res) => {
      const token = typeof req.query.token === 'string' ? req.query.token : '';
      const result = await email.handleGmailWebhook(token, req.body);
      res.json(result);
    })
  );

  router.get(
    '/webhooks/outlook',
    asyncHandler(async (req, res) => {
      const validationToken =
        typeof req.query.validationToken === 'string' ? req.query.validationToken : '';
      if (!validationToken) throw new HttpError(400, 'validationToken is required.', 'VALIDATION_FAILED');
      res.type('text/plain').send(validationToken);
    })
  );

  router.post(
    '/webhooks/outlook',
    express.json({ limit: '512kb', strict: false }),
    asyncHandler(async (req, res) => {
      const validationToken =
        typeof req.query.validationToken === 'string' ? req.query.validationToken : '';
      if (validationToken) {
        res.type('text/plain').send(validationToken);
        return;
      }
      res.json(await email.handleOutlookWebhook(req.body));
    })
  );

  return router;
}
