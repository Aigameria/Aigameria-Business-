import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { loadConfig, describeConfiguration } from './config';
import { Database } from './db/database';
import { createApp } from './app';
import {
  createTestContext,
  extractSessionCookie,
  registerFounder,
  resetDatabase,
  type TestContext,
} from './test/helpers';

let ctx: TestContext;

before(async () => {
  ctx = await createTestContext();
});

after(async () => {
  await ctx.db.close();
});

beforeEach(async () => {
  await resetDatabase(ctx.db);
});

test('health reports BLOCKED and exposes no secrets when database is not configured', async () => {
  const config = loadConfig({
    NODE_ENV: 'test',
    DATABASE_URL: '',
    UK_ENCRYPTION_KEY: '',
    OPENAI_API_KEY: 'should-never-appear',
    GOOGLE_OAUTH_CLIENT_SECRET: 'secret-google',
    SERVE_STATIC: 'false',
  });
  const db = new Database(config);
  const app = createApp({ config, db });
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 503);
  assert.equal(response.body.status, 'BLOCKED');
  assert.equal(response.body.checks.database, 'BLOCKED');
  const body = JSON.stringify(response.body);
  assert.equal(body.includes('should-never-appear'), false);
  assert.equal(body.includes('secret-google'), false);
  assert.equal(describeConfiguration(config).database, 'missing');
  await db.close();
});

test('register creates a server-side session cookie, seeds 22 facts and 23 plan sections, and hashes the password', async () => {
  const response = await request(ctx.app)
    .post('/api/auth/register')
    .send({ email: 'Founder@Example.com', password: 'Correct-Horse-Battery-9', displayName: 'Founder' });
  assert.equal(response.status, 201);
  assert.equal(response.body.user.email, 'founder@example.com');
  assert.ok(response.body.csrfToken.length >= 20);
  const cookie = extractSessionCookie(response);
  assert.match(String(response.headers['set-cookie']), /HttpOnly/);
  assert.match(String(response.headers['set-cookie']), /SameSite=Lax/);

  const session = await request(ctx.app).get('/api/auth/session').set('Cookie', cookie);
  assert.equal(session.status, 200);
  assert.equal(session.body.authenticated, true);
  assert.equal(session.body.user.id, response.body.user.id);

  const stored = await ctx.db.query<{ password_hash: string }>(
    'SELECT password_hash FROM users WHERE id = $1',
    [response.body.user.id]
  );
  assert.equal(stored.rows[0].password_hash.startsWith('scrypt$'), true);
  assert.equal(stored.rows[0].password_hash.includes('Correct-Horse-Battery-9'), false);

  const facts = await ctx.db.query(
    'SELECT count(*)::int AS count FROM founder_facts WHERE user_id = $1',
    [response.body.user.id]
  );
  assert.equal(facts.rows[0].count, 22);
  const sections = await ctx.db.query(
    'SELECT count(*)::int AS count FROM business_plan_sections WHERE user_id = $1',
    [response.body.user.id]
  );
  assert.equal(sections.rows[0].count, 23);
});

test('duplicate registration is rejected and login enforces correct credentials', async () => {
  await registerFounder(ctx.app, 'dupe@example.com', 'Correct-Horse-Battery-9');
  const duplicate = await request(ctx.app)
    .post('/api/auth/register')
    .send({ email: 'dupe@example.com', password: 'Another-Password-123' });
  assert.equal(duplicate.status, 409);

  const wrong = await request(ctx.app)
    .post('/api/auth/login')
    .send({ email: 'dupe@example.com', password: 'Wrong-Password-123' });
  assert.equal(wrong.status, 401);

  const ok = await request(ctx.app)
    .post('/api/auth/login')
    .send({ email: 'dupe@example.com', password: 'Correct-Horse-Battery-9' });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.user.email, 'dupe@example.com');
});

test('protected actions require authentication and CSRF protection; logout revokes the server-side session', async () => {
  const unauthWorkspace = await request(ctx.app).get('/api/uk/workspace');
  assert.equal(unauthWorkspace.status, 401);
  assert.equal(unauthWorkspace.body.error, 'UNAUTHENTICATED');
  const unauth = await request(ctx.app).post('/api/auth/logout').send({});
  assert.equal(unauth.status, 401);

  const founder = await registerFounder(ctx.app, 'csrf@example.com');
  const noCsrf = await founder.agent.post('/api/auth/logout').send({});
  assert.equal(noCsrf.status, 403);
  assert.equal(noCsrf.body.error, 'CSRF_FAILED');

  const badOrigin = await founder.agent
    .post('/api/auth/logout')
    .set('x-csrf-token', founder.csrf)
    .set('Origin', 'https://evil.example')
    .send({});
  assert.equal(badOrigin.status, 403);
  assert.equal(badOrigin.body.error, 'ORIGIN_NOT_ALLOWED');

  const logout = await founder.agent
    .post('/api/auth/logout')
    .set('x-csrf-token', founder.csrf)
    .send({});
  assert.equal(logout.status, 200);

  const afterLogout = await request(ctx.app).get('/api/auth/session').set('Cookie', founder.cookie);
  assert.equal(afterLogout.body.authenticated, false);
});

test('login is rate limited after repeated bad attempts', async () => {
  await registerFounder(ctx.app, 'limit@example.com');
  let lastStatus = 0;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const response = await request(ctx.app)
      .post('/api/auth/login')
      .set('X-Forwarded-For', '203.0.113.44')
      .send({ email: 'limit@example.com', password: 'incorrect-password' });
    lastStatus = response.status;
  }
  assert.equal(lastStatus, 429);
});

test('one authenticated user cannot read another user workspace', async () => {
  const first = await registerFounder(ctx.app, 'first@example.com');
  const second = await registerFounder(ctx.app, 'second@example.com');
  assert.notEqual(first.userId, second.userId);

  const firstWorkspace = await first.agent.get('/api/uk/workspace');
  const secondWorkspace = await second.agent.get('/api/uk/workspace');
  assert.equal(firstWorkspace.status, 200);
  assert.equal(secondWorkspace.status, 200);
  assert.equal(firstWorkspace.body.workspace.owner.id, first.userId);
  assert.equal(secondWorkspace.body.workspace.owner.id, second.userId);
  assert.equal(firstWorkspace.body.workspace.owner.email, 'first@example.com');
});
