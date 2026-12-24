import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { sha256Hex } from '../security/crypto';

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      auth?: {
        userId: string;
        email: string;
        displayName: string;
        role: string;
        sessionHash: string;
        csrfToken: string;
      };
      clientIpHash?: string;
    }
  }
}

export function requestContext(req: Request, res: Response, next: NextFunction): void {
  req.requestId = req.get('x-request-id')?.slice(0, 80) || randomUUID();
  res.setHeader('X-Request-Id', req.requestId);
  const forwarded = req.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = forwarded || req.ip || req.socket.remoteAddress || 'unknown';
  req.clientIpHash = sha256Hex(`ip:${ip}`).slice(0, 24);
  next();
}

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const startedAt = Date.now();
  res.on('finish', () => {
    console.info(
      JSON.stringify({
        level: 'info',
        event: 'http_request',
        requestId: req.requestId,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        durationMs: Date.now() - startedAt,
      })
    );
  });
  next();
}

export function parseCookies(header: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    const name = part.slice(0, index).trim();
    const raw = part.slice(index + 1).trim();
    if (!name) continue;
    try {
      cookies[name] = decodeURIComponent(raw);
    } catch {
      cookies[name] = raw;
    }
  }
  return cookies;
}

export function serializeSessionCookie(input: {
  name: string;
  value: string;
  maxAgeSeconds: number;
  secure: boolean;
  sameSite: 'Lax' | 'None' | 'Strict';
}): string {
  const parts = [
    `${input.name}=${encodeURIComponent(input.value)}`,
    'Path=/',
    'HttpOnly',
    `SameSite=${input.sameSite}`,
    `Max-Age=${Math.max(0, Math.floor(input.maxAgeSeconds))}`,
  ];
  if (input.secure) parts.push('Secure');
  return parts.join('; ');
}
