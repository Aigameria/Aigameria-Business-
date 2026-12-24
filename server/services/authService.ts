import { randomUUID } from 'node:crypto';
import type { Queryable } from '../db/database';
import { FOUNDER_FACT_DEFINITIONS } from '../../src/data/founderFactPack';
import { UK_BUSINESS_PLAN_SECTIONS } from '../../src/data/ukBusinessPlan';
import {
  hashPassword,
  hashToken,
  randomToken,
  verifyPassword,
} from '../security/crypto';
import { HttpError } from '../http/errors';

export interface UserRow {
  id: string;
  email: string;
  display_name: string;
  role: string;
  created_at: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  displayName: string;
  role: string;
  sessionHash: string;
  csrfToken: string;
  expiresAt: string;
}

export const SESSION_TTL_DEFAULT_HOURS = 168;

export async function seedUserWorkspace(db: Queryable, userId: string): Promise<void> {
  for (const fact of FOUNDER_FACT_DEFINITIONS) {
    await db.query(
      `INSERT INTO founder_facts (user_id, fact_id, status)
       VALUES ($1, $2, 'UNKNOWN')
       ON CONFLICT (user_id, fact_id) DO NOTHING`,
      [userId, fact.id]
    );
  }
  for (const section of UK_BUSINESS_PLAN_SECTIONS) {
    await db.query(
      `INSERT INTO business_plan_sections
        (user_id, section_number, title, summary, paragraphs, bullets, evidence_label, evidence_refs, missing_evidence, source, updated_by)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8::jsonb, $9::jsonb, 'SEED', 'system')
       ON CONFLICT (user_id, section_number) DO NOTHING`,
      [
        userId,
        section.number,
        section.title,
        section.summary,
        JSON.stringify(section.paragraphs),
        JSON.stringify(section.bullets),
        section.evidenceLabel,
        JSON.stringify(section.evidenceRefs),
        JSON.stringify(section.missingEvidence),
      ]
    );
  }
}

export async function registerUser(
  db: import('../db/database').Database,
  input: { email: string; password: string; displayName?: string }
): Promise<UserRow> {
  const email = input.email.trim().toLowerCase();
  const displayName = input.displayName?.trim() || email.split('@')[0];
  const passwordHash = await hashPassword(input.password);
  const id = randomUUID();
  try {
    await db.withTransaction(async (client) => {
      await client.query(
        `INSERT INTO users (id, email, display_name, password_hash)
         VALUES ($1, $2, $3, $4)`,
        [id, email, displayName, passwordHash]
      );
      await seedUserWorkspace(client, id);
    });
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    if (code === '23505') {
      throw new HttpError(409, 'An account with this email already exists.', 'ACCOUNT_EXISTS');
    }
    throw error;
  }
  return { id, email, display_name: displayName, role: 'founder', created_at: new Date().toISOString() };
}

export async function authenticateUser(
  db: Queryable,
  email: string,
  password: string
): Promise<UserRow | null> {
  const result = await db.query<{
    id: string;
    email: string;
    display_name: string;
    password_hash: string;
    role: string;
    created_at: string;
  }>(
    `SELECT id, email, display_name, password_hash, role, created_at
     FROM users WHERE lower(email) = lower($1) LIMIT 1`,
    [email.trim()]
  );
  const row = result.rows[0];
  if (!row) return null;
  const ok = await verifyPassword(password, row.password_hash);
  if (!ok) return null;
  return {
    id: row.id,
    email: row.email,
    display_name: row.display_name,
    role: row.role,
    created_at: row.created_at,
  };
}

export async function createSession(
  db: Queryable,
  userId: string,
  meta: { ipHash?: string; userAgent?: string; ttlHours: number }
): Promise<{ token: string; csrfToken: string; expiresAt: string }> {
  const token = randomToken(32);
  const csrfToken = randomToken(24);
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + meta.ttlHours * 3600 * 1000);
  await db.query('DELETE FROM sessions WHERE expires_at < now()');
  await db.query(
    `INSERT INTO sessions (token_hash, user_id, csrf_token, expires_at, ip_hash, user_agent)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      tokenHash,
      userId,
      csrfToken,
      expiresAt.toISOString(),
      meta.ipHash ?? null,
      (meta.userAgent ?? '').slice(0, 240),
    ]
  );
  return { token, csrfToken, expiresAt: expiresAt.toISOString() };
}

export async function getSessionByToken(
  db: Queryable,
  token: string
): Promise<AuthSession | null> {
  if (!token) return null;
  const tokenHash = hashToken(token);
  const result = await db.query<{
    token_hash: string;
    user_id: string;
    csrf_token: string;
    expires_at: string;
    last_seen_at: string;
    email: string;
    display_name: string;
    role: string;
  }>(
    `SELECT s.token_hash, s.user_id, s.csrf_token, s.expires_at, s.last_seen_at,
            u.email, u.display_name, u.role
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 LIMIT 1`,
    [tokenHash]
  );
  const row = result.rows[0];
  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await db.query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
    return null;
  }
  if (Date.now() - new Date(row.last_seen_at).getTime() > 5 * 60 * 1000) {
    await db.query('UPDATE sessions SET last_seen_at = now() WHERE token_hash = $1', [tokenHash]);
  }
  return {
    userId: row.user_id,
    email: row.email,
    displayName: row.display_name,
    role: row.role,
    sessionHash: tokenHash,
    csrfToken: row.csrf_token,
    expiresAt: row.expires_at,
  };
}

export async function deleteSession(db: Queryable, token: string): Promise<void> {
  await db.query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(token)]);
}

export async function recordAudit(
  db: Queryable,
  input: {
    userId?: string | null;
    actorType?: string;
    actorId?: string;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: Record<string, unknown>;
    ipHash?: string | null;
  }
): Promise<void> {
  await db.query(
    `INSERT INTO audit_logs
      (id, user_id, actor_type, actor_id, action, entity_type, entity_id, metadata, ip_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)`,
    [
      randomUUID(),
      input.userId ?? null,
      input.actorType ?? 'user',
      input.actorId ?? input.userId ?? null,
      input.action,
      input.entityType,
      input.entityId ?? null,
      JSON.stringify(input.metadata ?? {}),
      input.ipHash ?? null,
    ]
  );
}
