import request from 'supertest';
import { loadConfig, type ServerConfig } from '../config';
import { Database } from '../db/database';
import { createApp } from '../app';

export interface TestContext {
  config: ServerConfig;
  db: Database;
  app: ReturnType<typeof createApp>;
}

const testEncryptionKey = Buffer.alloc(32, 7).toString('base64');

export function requireTestDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL?.trim();
  if (!url) {
    throw new Error('TEST_DATABASE_URL must be set to run server integration tests.');
  }
  return url;
}

export async function createTestContext(overrides: NodeJS.ProcessEnv = {}): Promise<TestContext> {
  const config = loadConfig({
    ...process.env,
    NODE_ENV: 'test',
    DATABASE_URL: requireTestDatabaseUrl(),
    DATABASE_SSL: 'false',
    UK_ENCRYPTION_KEY: testEncryptionKey,
    APP_ORIGIN: 'http://localhost:4173',
    APP_BASE_URL: 'http://localhost:4173',
    COOKIE_SECURE: 'false',
    COOKIE_SAME_SITE: 'Lax',
    SERVE_STATIC: 'false',
    AUTO_MIGRATE: 'false',
    ...overrides,
  });
  const db = new Database(config);
  await db.migrate();
  const app = createApp({ config, db });
  return { config, db, app };
}

export async function resetDatabase(db: Database): Promise<void> {
  await db.query('TRUNCATE TABLE users CASCADE');
  await db.query('TRUNCATE TABLE rate_limits');
}

export function parseBinary(
  res: { on(event: string, listener: (...args: unknown[]) => void): void },
  callback: (err: Error | null, body: Buffer) => void
): void {
  const chunks: Buffer[] = [];
  res.on('data', (chunk: unknown) => {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
  });
  res.on('end', () => callback(null, Buffer.concat(chunks)));
  res.on('error', (error: unknown) =>
    callback(error instanceof Error ? error : new Error('Binary response failed'), Buffer.alloc(0))
  );
}

export function extractSessionCookie(res: request.Response): string {
  const header = res.headers['set-cookie'];
  const cookie = Array.isArray(header) ? header[0] : header;
  if (!cookie) throw new Error('No session cookie returned');
  return cookie.split(';')[0];
}

export async function registerFounder(
  app: ReturnType<typeof createApp>,
  email = 'founder@example.com',
  password = 'Correct-Horse-Battery-9'
): Promise<{ agent: ReturnType<typeof request.agent>; csrf: string; userId: string; cookie: string }> {
  const agent = request.agent(app);
  const response = await agent
    .post('/api/auth/register')
    .send({ email, password, displayName: 'Test Founder' });
  if (response.status !== 201) {
    throw new Error(`Registration failed: ${response.status} ${JSON.stringify(response.body)}`);
  }
  return {
    agent,
    csrf: response.body.csrfToken as string,
    userId: response.body.user.id as string,
    cookie: extractSessionCookie(response),
  };
}
