import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import type { Database } from '../db/database';
import type { ServerConfig } from '../config';
import { asyncHandler, HttpError } from '../http/errors';
import { requireAuth, requireCsrf } from '../middleware/auth';
import { AiProviderService } from '../services/aiProvider';
import {
  analyzeDocumentWithAi,
  getDocumentBytes,
  getDocumentMetadata,
  getDocumentPages,
  listDocumentSuggestions,
  reviewSuggestion,
  uploadFounderDocument,
} from '../services/documentService';

const reviewSchema = z.object({
  decision: z.enum(['ACCEPT', 'REJECT']),
  value: z.string().max(20_000).optional(),
  source: z.string().max(1000).optional(),
});

export function createDocumentRouter(
  db: Database,
  config: ServerConfig,
  ai: AiProviderService
): Router {
  const router = Router();
  const auth = requireAuth(db, config);
  const csrf = requireCsrf(db, config);
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: config.uploadMaxBytes, files: 1, fields: 4 },
  });

  router.get(
    '/documents/:id',
    auth,
    asyncHandler(async (req, res) => {
      const document = await getDocumentMetadata(db, req.auth!.userId, req.params.id);
      const pages = await getDocumentPages(db, config, req.auth!.userId, req.params.id);
      const suggestions = await listDocumentSuggestions(db, req.auth!.userId, req.params.id);
      res.json({ document, pages, suggestions });
    })
  );

  router.get(
    '/documents/:id/download',
    auth,
    asyncHandler(async (req, res) => {
      const { metadata, buffer } = await getDocumentBytes(
        db,
        config,
        req.auth!.userId,
        req.params.id
      );
      const asciiName = metadata.fileName.replace(/[^A-Za-z0-9._-]/g, '_');
      res.setHeader('Content-Type', metadata.mediaType);
      res.setHeader('Content-Length', String(buffer.length));
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(metadata.fileName)}`
      );
      res.send(buffer);
    })
  );

  router.post(
    '/documents',
    auth,
    csrf,
    upload.single('file'),
    asyncHandler(async (req, res) => {
      if (!req.file) throw new HttpError(400, 'A document file is required.', 'FILE_REQUIRED');
      const factId = typeof req.body?.factId === 'string' ? req.body.factId.trim() : '';
      if (!factId) throw new HttpError(400, 'factId is required.', 'VALIDATION_FAILED');
      const result = await uploadFounderDocument({
        db,
        config,
        userId: req.auth!.userId,
        factId,
        file: {
          buffer: req.file.buffer,
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
        },
      });
      res.status(201).json(result);
    })
  );

  router.post(
    '/documents/:id/analyze',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const result = await analyzeDocumentWithAi({
        db,
        config,
        ai,
        userId: req.auth!.userId,
        documentId: req.params.id,
      });
      res.json(result);
    })
  );

  router.get(
    '/suggestions',
    auth,
    asyncHandler(async (req, res) => {
      const documentId =
        typeof req.query.documentId === 'string' ? req.query.documentId : undefined;
      const suggestions = await listDocumentSuggestions(db, req.auth!.userId, documentId);
      res.json({ suggestions });
    })
  );

  router.post(
    '/suggestions/:id/review',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = reviewSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, 'Valid decision (ACCEPT or REJECT) is required.', 'VALIDATION_FAILED');
      }
      const result = await reviewSuggestion({
        db,
        userId: req.auth!.userId,
        suggestionId: req.params.id,
        decision: parsed.data.decision,
        value: parsed.data.value,
        source: parsed.data.source,
        actor: req.auth!.displayName,
      });
      res.json(result);
    })
  );

  router.get(
    '/ai/health',
    auth,
    asyncHandler(async (_req, res) => {
      const health = await ai.health();
      res.status(health.status === 'BLOCKED' ? 503 : 200).json({
        ...health,
        configuration: ai.describe(),
        deterministicFallback: 'Local deterministic rules and computed models remain available without AI.',
      });
    })
  );

  return router;
}
