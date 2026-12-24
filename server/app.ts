import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import helmet from 'helmet';
import path from 'node:path';
import fs from 'node:fs';
import type { Database } from './db/database';
import { describeConfiguration, type ServerConfig } from './config';
import { requestContext, requestLogger } from './http/context';
import { errorHandler, HttpError } from './http/errors';
import { createAuthRouter } from './routes/auth';
import { createUkRouter } from './routes/uk';
import { createEmailRouter } from './routes/email';
import { AiProviderService } from './services/aiProvider';
import { EmailService } from './services/emailService';

export interface AppDependencies {
  config: ServerConfig;
  db: Database;
  ai?: AiProviderService;
  emailService?: EmailService;
}

export function configuredDatabase(db: Database) {
  return (_req: Request, _res: Response, next: NextFunction) => {
    if (!db.configured) {
      next(new HttpError(503, 'Database is not configured.', 'DATABASE_NOT_CONFIGURED'));
      return;
    }
    next();
  };
}

export function createApp(deps: AppDependencies): Express {
  const { config, db } = deps;
  const app = express();
  const ai = deps.ai ?? new AiProviderService(config);
  const emailService = deps.emailService ?? new EmailService(db, config);
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(requestContext);
  app.use(requestLogger);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'same-site' },
      contentSecurityPolicy: config.serveStatic
        ? {
            directives: {
              defaultSrc: ["'self'", 'blob:'],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'", 'https:'],
              imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
              fontSrc: ["'self'", 'https:', 'data:'],
              connectSrc: ["'self'", 'https:'],
              objectSrc: ["'none'"],
              baseUri: ["'self'"],
              frameAncestors: ["'self'"],
            },
          }
        : false,
    })
  );

  app.use((req, res, next) => {
    const origin = req.get('origin');
    if (origin && config.appOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,X-CSRF-Token,Idempotency-Key');
      res.setHeader('Access-Control-Expose-Headers', 'X-Request-Id');
    }
    if (req.method === 'OPTIONS') {
      if (origin && !config.appOrigins.includes(origin)) {
        res.status(403).end();
        return;
      }
      res.status(204).end();
      return;
    }
    next();
  });

  app.use((req, res, next) => {
    if (req.path.startsWith('/api/uk-email/webhooks/') || req.path === '/api/uk-email/oauth/callback') {
      next();
      return;
    }
    express.json({ limit: '1mb', strict: true })(req, res, next);
  });

  app.get('/api/health', async (_req, res) => {
    const database = await db.healthCheck();
    const configuration = describeConfiguration(config);
    const ok = database.ok && Boolean(config.databaseUrl);
    res.status(ok ? 200 : 503).json({
      status: ok ? 'OK' : 'BLOCKED',
      service: 'aigameria-uk-founder-api',
      version: '1.0.0',
      time: new Date().toISOString(),
      checks: {
        database: database.ok ? 'OK' : 'BLOCKED',
        configuration,
      },
    });
  });

  app.use('/api/auth', configuredDatabase(db), createAuthRouter(db, config));
  app.use('/api/uk', configuredDatabase(db), createUkRouter(db, config, ai));
  app.use('/api/uk-email', configuredDatabase(db), createEmailRouter(db, config, emailService));

  // Feature routers are mounted by later modules in server/routes/index.ts.
  app.use('/api', (_req, _res, next) => {
    next(new HttpError(404, 'API endpoint not found.', 'NOT_FOUND'));
  });

  if (config.serveStatic) {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      if (db.configured) {
        app.use((req, res, next) => {
          if (req.method === 'GET' && !req.path.startsWith('/api/')) {
            res.setHeader(
              'Set-Cookie',
              `aigameria_server_mode=1; Path=/; SameSite=Lax; Max-Age=31536000${config.cookieSecure ? '; Secure' : ''}`
            );
          }
          next();
        });
      }
      app.use(express.static(distDir, { index: false, maxAge: '1h' }));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api/')) {
          next();
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.use(errorHandler);
  return app;
}
