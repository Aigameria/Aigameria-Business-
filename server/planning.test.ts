import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app';
import {
  createTestContext,
  parseBinary,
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

test('founder facts follow server-enforced lifecycle and verification requires a stored document', async () => {
  const founder = await registerFounder(ctx.app, 'facts@example.com');
  const update = await founder.agent
    .put('/api/uk/facts/founder-identity-nationality')
    .set('x-csrf-token', founder.csrf)
    .send({ value: 'Synthetic test founder fact', source: 'Founder confirmation' });
  assert.equal(update.status, 200, JSON.stringify(update.body));
  assert.equal(update.body.fact.status, 'USER_PROVIDED');
  assert.equal(update.body.fact.approvalStatus, 'NOT_APPROVED');

  const verifyWithoutDoc = await founder.agent
    .post('/api/uk/facts/founder-identity-nationality/verify')
    .set('x-csrf-token', founder.csrf)
    .send({ note: 'Checked against no document' });
  assert.equal(verifyWithoutDoc.status, 400);

  const upload = await founder.agent
    .post('/api/uk/documents')
    .set('x-csrf-token', founder.csrf)
    .field('factId', 'founder-identity-nationality')
    .attach('file', Buffer.from('Synthetic founder identity evidence for automated tests.'), {
      filename: 'identity-evidence.txt',
      contentType: 'text/plain',
    });
  assert.equal(upload.status, 201, JSON.stringify(upload.body));

  const verify = await founder.agent
    .post('/api/uk/facts/founder-identity-nationality/verify')
    .set('x-csrf-token', founder.csrf)
    .send({ note: 'Verified synthetic fact against uploaded evidence document.' });
  assert.equal(verify.status, 200, JSON.stringify(verify.body));
  assert.equal(verify.body.fact.status, 'VERIFIED');
  assert.equal(verify.body.fact.approvalStatus, 'NOT_APPROVED');

  const approve = await founder.agent
    .post('/api/uk/facts/founder-identity-nationality/approve')
    .set('x-csrf-token', founder.csrf)
    .send({});
  assert.equal(approve.status, 200, JSON.stringify(approve.body));
  assert.equal(approve.body.fact.status, 'APPROVED');
  assert.equal(approve.body.fact.approvalStatus, 'APPROVED');
  assert.ok(approve.body.fact.approvedAt);

  const audit = await ctx.db.query(
    `SELECT action FROM audit_logs WHERE user_id = $1 AND action LIKE 'fact.%' ORDER BY created_at`,
    [founder.userId]
  );
  assert.deepEqual(
    audit.rows.map((row) => row.action),
    ['fact.update', 'fact.verify', 'fact.approve']
  );
});

test('financial model persists editable assumptions, validates input, resets and exports PDF/DOCX', async () => {
  const founder = await registerFounder(ctx.app, 'finance@example.com');
  const initial = await founder.agent.get('/api/uk/financial-model?scenario=base');
  assert.equal(initial.status, 200);
  assert.equal(initial.body.model.years.length, 3);
  assert.deepEqual(initial.body.issues, []);
  assert.equal(initial.body.sensitivity.length, 16);
  assert.equal(initial.body.scenarioComparison.length, 3);
  assert.match(initial.body.model.evidenceStatus.proposedInvestment, /not secured/);

  const outOfRange = await founder.agent
    .put('/api/uk/financial-model/base')
    .set('x-csrf-token', founder.csrf)
    .send({ assumptions: { proArpuMonthly: 99999 } });
  assert.equal(outOfRange.status, 400);
  assert.equal(outOfRange.body.error, 'ASSUMPTION_OUT_OF_RANGE');

  const unknownKey = await founder.agent
    .put('/api/uk/financial-model/base')
    .set('x-csrf-token', founder.csrf)
    .send({ assumptions: { notAnAssumption: 10 } });
  assert.equal(unknownKey.status, 400);

  const baseRevenue = initial.body.model.years[2].recognizedRevenue;
  const saved = await founder.agent
    .put('/api/uk/financial-model/base')
    .set('x-csrf-token', founder.csrf)
    .send({ assumptions: { proArpuMonthly: 12.99 } });
  assert.equal(saved.status, 200, JSON.stringify(saved.body));
  assert.equal(saved.body.model.assumptions.proArpuMonthly, 12.99);
  assert.notEqual(saved.body.model.years[2].recognizedRevenue, baseRevenue);
  assert.deepEqual(saved.body.issues, []);

  const persisted = await founder.agent.get('/api/uk/financial-model?scenario=base');
  assert.equal(persisted.body.model.assumptions.proArpuMonthly, 12.99);
  assert.equal(persisted.body.overrides.base.proArpuMonthly, 12.99);

  const pdf = await founder.agent.get('/api/uk/financial-model-export?scenario=base&format=pdf');
  assert.equal(pdf.status, 200);
  assert.match(String(pdf.headers['content-type']), /application\/pdf/);
  assert.equal(pdf.body.subarray(0, 5).toString('utf8'), '%PDF-');
  assert.match(String(pdf.headers['content-disposition']), /attachment/);

  const docx = await founder.agent
    .get('/api/uk/financial-model-export?scenario=base&format=docx')
    .buffer(true)
    .parse(parseBinary);
  assert.equal(docx.status, 200);
  assert.equal(docx.body.subarray(0, 2).toString('utf8'), 'PK');
  assert.ok(docx.body.length > 1000);

  const reset = await founder.agent
    .post('/api/uk/financial-model/base/reset')
    .set('x-csrf-token', founder.csrf)
    .send({});
  assert.equal(reset.status, 200);
  const afterReset = await founder.agent.get('/api/uk/financial-model?scenario=base');
  assert.equal(afterReset.body.model.years[2].recognizedRevenue, baseRevenue);
});

test('business plan edits are versioned, evidence-safe and exportable; missing AI provider never invents a draft', async () => {
  const founder = await registerFounder(ctx.app, 'plan@example.com');
  const plan = await founder.agent.get('/api/uk/business-plan');
  assert.equal(plan.status, 200);
  assert.equal(plan.body.sections.length, 23);
  const first = plan.body.sections[0];

  const unsupported = await founder.agent
    .put('/api/uk/business-plan/1')
    .set('x-csrf-token', founder.csrf)
    .send({
      summary: 'AIGAMERIA is market leader and patent granted.',
      paragraphs: ['Unsupported claim.'],
      bullets: [],
      evidenceLabel: first.evidenceLabel,
      evidenceRefs: first.evidenceRefs,
      missingEvidence: first.missingEvidence,
    });
  assert.equal(unsupported.status, 400);
  assert.equal(unsupported.body.error, 'UNSUPPORTED_CLAIM');

  const updated = await founder.agent
    .put('/api/uk/business-plan/1')
    .set('x-csrf-token', founder.csrf)
    .send({
      summary: `${first.summary} Founder-reviewed wording (synthetic test edit).`,
      paragraphs: first.paragraphs,
      bullets: first.bullets,
      evidenceLabel: first.evidenceLabel,
      evidenceRefs: first.evidenceRefs,
      missingEvidence: first.missingEvidence,
      note: 'Synthetic update for test evidence',
    });
  assert.equal(updated.status, 200, JSON.stringify(updated.body));
  assert.equal(updated.body.section.version, 2);
  assert.match(updated.body.section.summary, /synthetic test edit/i);

  const history = await founder.agent.get('/api/uk/business-plan/1/history');
  assert.equal(history.status, 200);
  assert.equal(history.body.history.length, 1);

  const assist = await founder.agent
    .post('/api/uk/business-plan/1/assist')
    .set('x-csrf-token', founder.csrf)
    .send({ instruction: 'Improve clarity' });
  assert.equal(assist.status, 200);
  assert.equal(assist.body.status, 'AI_BLOCKED_LOCAL_FALLBACK');
  assert.equal(assist.body.saved, false);
  assert.equal(assist.body.draft, null);

  const afterAssist = await founder.agent.get('/api/uk/business-plan');
  assert.equal(afterAssist.body.sections[0].version, 2, 'AI assist must not save automatically');

  const pdf = await founder.agent.get('/api/uk/business-plan-export?format=pdf');
  assert.equal(pdf.status, 200);
  assert.equal(pdf.body.subarray(0, 5).toString('utf8'), '%PDF-');
  const docx = await founder.agent
    .get('/api/uk/business-plan-export?format=docx')
    .buffer(true)
    .parse(parseBinary);
  assert.equal(docx.status, 200);
  assert.equal(docx.body.subarray(0, 2).toString('utf8'), 'PK');
});

test('UK pathway intelligence exposes provenance, freshness warnings and deterministic AI fallback without live credentials', async () => {
  const founder = await registerFounder(ctx.app, 'pathways@example.com');
  const pathways = await founder.agent.get('/api/uk/pathways');
  assert.equal(pathways.status, 200);
  assert.equal(pathways.body.verificationDate, '2026-12-24');
  assert.ok(Array.isArray(pathways.body.opportunities));
  assert.equal(pathways.body.summary.activeEndorsingBodies >= 3, true);
  assert.ok(pathways.body.freshnessWarning.length > 20);
  assert.ok(pathways.body.provenance.official.includes('Official'));
  assert.match(pathways.body.disclaimer, /No eligibility/i);
  assert.equal(pathways.body.opportunities.some((item: { id: string }) => item.id === 'uk-start-up-visa-closed'), true);

  const research = await founder.agent
    .post('/api/uk/ai/analyze')
    .set('x-csrf-token', founder.csrf)
    .send({ task: 'uk_pathways' });
  assert.equal(research.status, 200, JSON.stringify(research.body));
  assert.equal(research.body.status, 'AI_BLOCKED_LOCAL_FALLBACK');
  assert.equal(research.body.saved, false);
  assert.equal(research.body.provider, null);
  assert.match(research.body.message, /not configured/i);
  assert.ok(research.body.deterministic.activeOpportunities >= 10);

  const tasks = await founder.agent
    .post('/api/uk/ai/analyze')
    .set('x-csrf-token', founder.csrf)
    .send({ task: 'founder_tasks' });
  assert.equal(tasks.status, 200);
  assert.equal(tasks.body.status, 'AI_BLOCKED_LOCAL_FALLBACK');
  assert.equal(tasks.body.saved, false);

  const stream = await founder.agent
    .post('/api/uk/ai/stream')
    .set('x-csrf-token', founder.csrf)
    .send({ task: 'founder_profile' });
  assert.equal(stream.status, 503);
  assert.equal(stream.body.error, 'AI_PROVIDER_NOT_CONFIGURED');
});
