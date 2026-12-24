import { Router } from 'express';
import type { Database } from '../db/database';
import type { ServerConfig } from '../config';
import { asyncHandler } from '../http/errors';
import { requireAuth } from '../middleware/auth';
import { getWorkspace } from '../services/workspaceService';

export function createUkRouter(db: Database, config: ServerConfig): Router {
  const router = Router();
  const auth = requireAuth(db, config);

  router.get(
    '/workspace',
    auth,
    asyncHandler(async (req, res) => {
      const workspace = await getWorkspace(db, req.auth!.userId);
      res.json({ workspace });
    })
  );

  return router;
}
