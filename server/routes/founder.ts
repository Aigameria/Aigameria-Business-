import { Router } from 'express';
import { z } from 'zod';
import type { Database } from '../db/database';
import type { ServerConfig } from '../config';
import { asyncHandler, HttpError } from '../http/errors';
import { requireAuth, requireCsrf } from '../middleware/auth';
import {
  approveFounderFactRecord,
  getFounderFactProgressForUser,
  saveFounderFact,
  verifyFounderFactRecord,
} from '../services/founderService';

const factSchema = z.object({
  value: z.string().trim().min(1).max(20_000),
  source: z.string().trim().min(2).max(2000),
});

const verifySchema = z.object({
  note: z.string().trim().min(3).max(2000),
});

export function createFounderRouter(db: Database, config: ServerConfig): Router {
  const router = Router();
  const auth = requireAuth(db, config);
  const csrf = requireCsrf(db, config);

  router.get(
    '/facts',
    auth,
    asyncHandler(async (req, res) => {
      const result = await getFounderFactProgressForUser(db, req.auth!.userId);
      res.json(result);
    })
  );

  router.put(
    '/facts/:factId',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = factSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, 'A value and source are required; do not invent founder facts.', 'VALIDATION_FAILED');
      }
      const fact = await saveFounderFact(db, req.auth!.userId, req.params.factId, parsed.data);
      res.json({ fact });
    })
  );

  router.post(
    '/facts/:factId/verify',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      const parsed = verifySchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, 'A verification note (3+ characters) is required.', 'VALIDATION_FAILED');
      }
      try {
        const fact = await verifyFounderFactRecord(
          db,
          req.auth!.userId,
          req.auth!.displayName,
          req.params.factId,
          parsed.data.note
        );
        res.json({ fact });
      } catch (error) {
        if (error instanceof Error && !(error instanceof HttpError)) {
          throw new HttpError(400, error.message, 'FACT_VERIFICATION_FAILED');
        }
        throw error;
      }
    })
  );

  router.post(
    '/facts/:factId/approve',
    auth,
    csrf,
    asyncHandler(async (req, res) => {
      try {
        const fact = await approveFounderFactRecord(
          db,
          req.auth!.userId,
          req.auth!.displayName,
          req.params.factId
        );
        res.json({ fact });
      } catch (error) {
        if (error instanceof Error && !(error instanceof HttpError)) {
          throw new HttpError(400, error.message, 'FACT_APPROVAL_FAILED');
        }
        throw error;
      }
    })
  );

  return router;
}
