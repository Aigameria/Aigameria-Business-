import { Router } from 'express';
import { z } from 'zod';
import type { Database } from '../db/database';
import { asyncHandler, HttpError } from '../http/errors';
import { parseCookies, serializeSessionCookie } from '../http/context';
import type { ServerConfig } from '../config';
import { requireAuth, requireCsrf, sessionTokenFromRequest } from '../middleware/auth';
import { enforceRateLimit } from '../services/rateLimit';
import {
  authenticateUser,
  createSession,
  deleteSession,
  getSessionByToken,
  recordAudit,
  registerUser,
} from '../services/authService';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const registerSchema = z.object({
  email: z.string().trim().toLowerCase().regex(emailPattern),
  password: z.string().min(12).max(200),
  displayName: z.string().trim().min(1).max(120).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().regex(emailPattern),
  password: z.string().min(1).max(200),
});

function setSessionCookie(
  res: import('express').Response,
  config: ServerConfig,
  token: string,
  expiresAt: string
): void {
  const maxAge = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
  res.setHeader(
    'Set-Cookie',
    serializeSessionCookie({
      name: config.sessionCookieName,
      value: token,
      maxAgeSeconds: maxAge,
      secure: config.cookieSecure,
      sameSite: config.cookieSameSite,
    })
  );
}

function clearSessionCookie(res: import('express').Response, config: ServerConfig): void {
  res.setHeader(
    'Set-Cookie',
    serializeSessionCookie({
      name: config.sessionCookieName,
      value: '',
      maxAgeSeconds: 0,
      secure: config.cookieSecure,
      sameSite: config.cookieSameSite,
    })
  );
}

export function createAuthRouter(db: Database, config: ServerConfig): Router {
  const router = Router();

  router.post(
    '/register',
    asyncHandler(async (req, res) => {
      await enforceRateLimit(db, `register:${req.clientIpHash}`, 10, 15 * 60);
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, 'Valid email, password (12+ characters) and optional display name are required.', 'VALIDATION_FAILED');
      }
      const user = await registerUser(db, parsed.data);
      const session = await createSession(db, user.id, {
        ipHash: req.clientIpHash,
        userAgent: req.get('user-agent'),
        ttlHours: config.sessionTtlHours,
      });
      await recordAudit(db, {
        userId: user.id,
        action: 'auth.register',
        entityType: 'user',
        entityId: user.id,
        ipHash: req.clientIpHash,
      });
      setSessionCookie(res, config, session.token, session.expiresAt);
      res.status(201).json({
        user: { id: user.id, email: user.email, displayName: user.display_name, role: user.role },
        csrfToken: session.csrfToken,
        expiresAt: session.expiresAt,
      });
    })
  );

  router.post(
    '/login',
    asyncHandler(async (req, res) => {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) throw new HttpError(400, 'Email and password are required.', 'VALIDATION_FAILED');
      await enforceRateLimit(db, `login-ip:${req.clientIpHash}`, 20, 15 * 60);
      await enforceRateLimit(
        db,
        `login-account:${req.clientIpHash}:${parsed.data.email}`,
        8,
        15 * 60
      );
      const user = await authenticateUser(db, parsed.data.email, parsed.data.password);
      if (!user) {
        await recordAudit(db, {
          action: 'auth.login_failed',
          entityType: 'user',
          ipHash: req.clientIpHash,
        });
        throw new HttpError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
      }
      const session = await createSession(db, user.id, {
        ipHash: req.clientIpHash,
        userAgent: req.get('user-agent'),
        ttlHours: config.sessionTtlHours,
      });
      await recordAudit(db, {
        userId: user.id,
        action: 'auth.login',
        entityType: 'user',
        entityId: user.id,
        ipHash: req.clientIpHash,
      });
      setSessionCookie(res, config, session.token, session.expiresAt);
      res.json({
        user: { id: user.id, email: user.email, displayName: user.display_name, role: user.role },
        csrfToken: session.csrfToken,
        expiresAt: session.expiresAt,
      });
    })
  );

  router.post(
    '/logout',
    requireAuth(db, config),
    requireCsrf(db, config),
    asyncHandler(async (req, res) => {
      const token = sessionTokenFromRequest(req, config);
      if (token) await deleteSession(db, token);
      if (req.auth) {
        await recordAudit(db, {
          userId: req.auth.userId,
          action: 'auth.logout',
          entityType: 'session',
          ipHash: req.clientIpHash,
        });
      }
      clearSessionCookie(res, config);
      res.json({ ok: true });
    })
  );

  router.get(
    '/session',
    asyncHandler(async (req, res) => {
      const cookie = parseCookies(req.get('cookie'))[config.sessionCookieName];
      if (!cookie) {
        res.json({ authenticated: false, user: null, csrfToken: null });
        return;
      }
      const session = await getSessionByToken(db, cookie);
      if (!session) {
        clearSessionCookie(res, config);
        res.json({ authenticated: false, user: null, csrfToken: null });
        return;
      }
      res.json({
        authenticated: true,
        user: {
          id: session.userId,
          email: session.email,
          displayName: session.displayName,
          role: session.role,
        },
        csrfToken: session.csrfToken,
        expiresAt: session.expiresAt,
      });
    })
  );

  return router;
}
