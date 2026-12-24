import type { NextFunction, Request, Response } from 'express';
import type { Database } from '../db/database';
import type { ServerConfig } from '../config';
import { parseCookies } from '../http/context';
import { HttpError } from '../http/errors';
import { getSessionByToken } from '../services/authService';

export function sessionTokenFromRequest(req: Request, config: ServerConfig): string | null {
  const cookies = parseCookies(req.get('cookie'));
  return cookies[config.sessionCookieName] || null;
}

export function requireAuth(db: Database, config: ServerConfig) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const token = sessionTokenFromRequest(req, config);
      if (!token) throw new HttpError(401, 'Authentication required.', 'UNAUTHENTICATED');
      const session = await getSessionByToken(db, token);
      if (!session) throw new HttpError(401, 'Authentication required.', 'UNAUTHENTICATED');
      req.auth = {
        userId: session.userId,
        email: session.email,
        displayName: session.displayName,
        role: session.role,
        sessionHash: session.sessionHash,
        csrfToken: session.csrfToken,
      };
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function requireCsrf(db: Database, config: ServerConfig) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (!req.auth) throw new HttpError(401, 'Authentication required.', 'UNAUTHENTICATED');
      const origin = req.get('origin');
      const allowed = new Set([
        ...config.appOrigins,
        config.publicBaseUrl,
        `${req.protocol}://${req.get('host')}`,
      ]);
      if (origin && !allowed.has(origin)) {
        throw new HttpError(403, 'Origin is not allowed.', 'ORIGIN_NOT_ALLOWED');
      }
      const provided = req.get('x-csrf-token') || '';
      if (!provided || provided !== req.auth.csrfToken) {
        throw new HttpError(403, 'A valid CSRF token is required.', 'CSRF_FAILED');
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

export async function requireSessionForRead(
  db: Database,
  config: ServerConfig,
  req: Request
): Promise<NonNullable<Request['auth']>> {
  const token = sessionTokenFromRequest(req, config);
  if (!token) throw new HttpError(401, 'Authentication required.', 'UNAUTHENTICATED');
  const session = await getSessionByToken(db, token);
  if (!session) throw new HttpError(401, 'Authentication required.', 'UNAUTHENTICATED');
  return {
    userId: session.userId,
    email: session.email,
    displayName: session.displayName,
    role: session.role,
    sessionHash: session.sessionHash,
    csrfToken: session.csrfToken,
  };
}
