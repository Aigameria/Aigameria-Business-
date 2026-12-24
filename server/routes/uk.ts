import { Router } from 'express';
import type { Database } from '../db/database';
import type { ServerConfig } from '../config';
import { asyncHandler } from '../http/errors';
import { requireAuth } from '../middleware/auth';
import { getWorkspace } from '../services/workspaceService';
import { AiProviderService } from '../services/aiProvider';
import { createDocumentRouter } from './documents';
import { createFounderRouter } from './founder';
import { createPlanningRouter } from './planning';
import { createWorkflowRouter } from './workflow';
import { createAiRouter } from './ai';

export function createUkRouter(
  db: Database,
  config: ServerConfig,
  ai: AiProviderService = new AiProviderService(config)
): Router {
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

  router.use(createDocumentRouter(db, config, ai));
  router.use(createFounderRouter(db, config));
  router.use(createPlanningRouter(db, config, ai));
  router.use(createWorkflowRouter(db, config));
  router.use(createAiRouter(db, config, ai));

  return router;
}
