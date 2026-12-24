import { Router } from 'express';
import { z } from 'zod';
import type { Database } from '../db/database';
import type { ServerConfig } from '../config';
import { asyncHandler, HttpError } from '../http/errors';
import { requireAuth, requireCsrf } from '../middleware/auth';
import {
  createWorkflow,
  getWorkflowDetail,
  listWorkflows,
  recordWorkflowApproval,
  transitionWorkflow,
} from '../services/workflowService';
import { UK_FOUNDER_WORKFLOW_STATUSES, type UkFounderWorkflowStatus } from '../../src/services/ukFounderWorkflow';
import {
  createTask,
  deleteTask,
  listTasks,
  recommendFounderTasks,
  updateTask,
} from '../services/taskService';

const createWorkflowSchema = z.object({ opportunityId: z.string().trim().min(1).max(120) });

const approvalSchema = z.object({
  approvalType: z.enum(['FOUNDER_REVIEW', 'SUBMISSION', 'ENDORSEMENT']),
  approvalText: z.string().trim().min(10).max(4000),
});

const transitionSchema = z.object({
  to: z.enum(UK_FOUNDER_WORKFLOW_STATUSES as [UkFounderWorkflowStatus, ...UkFounderWorkflowStatus[]]),
  evidence: z.array(z.string().trim().min(2).max(1000)).min(1).max(30),
  validationResult: z.string().max(1000).optional(),
  approvalRecord: z.string().max(2000).nullable().optional(),
  officialConfirmationReference: z.string().max(200).nullable().optional(),
  endorsementReference: z.string().max(200).nullable().optional(),
  note: z.string().max(2000).optional(),
});

const taskCreateSchema = z.object({
  workflowId: z.string().nullable().optional(),
  title: z.string().trim().min(2).max(200),
  description: z.string().max(2000).optional(),
  category: z.string().trim().max(60).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  dueAt: z.string().datetime().nullable().optional(),
  evidenceRequired: z.string().max(500).nullable().optional(),
});

const taskPatchSchema = z.object({
  status: z.enum(['OPEN', 'DONE', 'BLOCKED']).optional(),
  dueAt: z.string().datetime().nullable().optional(),
});

export function createWorkflowRouter(db: Database, config: ServerConfig): Router {
  const router = Router();
  const auth = requireAuth(db, config);
  const csrf = requireCsrf(db, config);

  router.get(
    '/workflows',
    auth,
    asyncHandler(async (req, res) => {
      res.json({ workflows: await listWorkflows(db, req.auth!.userId) });
    })
  );

  router.post(
    '/workflows',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = createWorkflowSchema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(400, 'opportunityId is required.', 'VALIDATION_FAILED');
      const detail = await createWorkflow(
        db,
        req.auth!.userId,
        parsed.data.opportunityId,
        req.auth!.displayName
      );
      res.status(201).json(detail);
    })
  );

  router.get(
    '/workflows/:id',
    auth,
    asyncHandler(async (req, res) => {
      res.json(await getWorkflowDetail(db, req.auth!.userId, req.params.id));
    })
  );

  router.post(
    '/workflows/:id/approvals',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = approvalSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, 'approvalType and explicit approvalText (10+ characters) are required.', 'VALIDATION_FAILED');
      }
      const detail = await recordWorkflowApproval({
        db,
        userId: req.auth!.userId,
        workflowId: req.params.id,
        actor: req.auth!.displayName,
        approvalType: parsed.data.approvalType,
        approvalText: parsed.data.approvalText,
      });
      res.json(detail);
    })
  );

  router.post(
    '/workflows/:id/transition',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = transitionSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, 'Valid target status and supporting evidence are required.', 'VALIDATION_FAILED');
      }
      const detail = await transitionWorkflow({
        db,
        userId: req.auth!.userId,
        workflowId: req.params.id,
        actor: req.auth!.displayName,
        transition: parsed.data,
      });
      res.json(detail);
    })
  );

  router.get(
    '/tasks',
    auth,
    asyncHandler(async (req, res) => {
      const workflowId =
        typeof req.query.workflowId === 'string' ? req.query.workflowId : undefined;
      res.json({ tasks: await listTasks(db, req.auth!.userId, workflowId) });
    })
  );

  router.post(
    '/tasks',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = taskCreateSchema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(400, 'Valid task title is required.', 'VALIDATION_FAILED');
      const task = await createTask(db, req.auth!.userId, parsed.data);
      res.status(201).json({ task });
    })
  );

  router.post(
    '/tasks/recommend',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const workflowId =
        req.body && typeof req.body.workflowId === 'string' ? req.body.workflowId : undefined;
      res.json(await recommendFounderTasks(db, req.auth!.userId, workflowId));
    })
  );

  router.patch(
    '/tasks/:id',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = taskPatchSchema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(400, 'Invalid task update.', 'VALIDATION_FAILED');
      const task = await updateTask(db, req.auth!.userId, req.params.id, parsed.data);
      res.json({ task });
    })
  );

  router.delete(
    '/tasks/:id',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      await deleteTask(db, req.auth!.userId, req.params.id);
      res.json({ ok: true });
    })
  );

  return router;
}
