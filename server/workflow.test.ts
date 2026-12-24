import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app';
import {
  createTestContext,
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

async function approveAllFactsDirectly(userId: string): Promise<void> {
  await ctx.db.query(
    `UPDATE founder_facts
     SET status = 'APPROVED', approval_status = 'APPROVED', value = 'Synthetic test value',
         source = 'Synthetic test source', approved_at = now(), approved_by = 'Test Founder',
         last_updated = now()
     WHERE user_id = $1`,
    [userId]
  );
}

test('workflow blocks unready progress, enforces approval checkpoints and never confirms submission without a receipt', async () => {
  const founder = await registerFounder(ctx.app, 'workflow@example.com');
  const created = await founder.agent
    .post('/api/uk/workflows')
    .set('x-csrf-token', founder.csrf)
    .send({ opportunityId: 'ukes' });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  assert.equal(created.body.record.status, 'FACT_COLLECTION');
  assert.ok(created.body.readinessScore >= 30 && created.body.readinessScore < 100);
  const workflowId = created.body.record.id as string;

  const blocked = await founder.agent
    .post(`/api/uk/workflows/${workflowId}/transition`)
    .set('x-csrf-token', founder.csrf)
    .send({
      to: 'EVIDENCE_COLLECTION',
      evidence: ['Attempted transition before facts'],
    });
  assert.equal(blocked.status, 409);
  assert.equal(blocked.body.error, 'READINESS_BLOCKED');
  assert.match(JSON.stringify(blocked.body.details), /founder facts still UNKNOWN/i);

  const upload = await founder.agent
    .post('/api/uk/documents')
    .set('x-csrf-token', founder.csrf)
    .field('factId', 'founder-identity-nationality')
    .attach('file', Buffer.from('Synthetic evidence document for workflow readiness.'), {
      filename: 'workflow-evidence.txt',
      contentType: 'text/plain',
    });
  assert.equal(upload.status, 201);
  await approveAllFactsDirectly(founder.userId);

  const advance = async (
    to: string,
    extras: Record<string, unknown> = {}
  ): Promise<{ status: number; body: Record<string, unknown> }> => {
    const response = await founder.agent
      .post(`/api/uk/workflows/${workflowId}/transition`)
      .set('x-csrf-token', founder.csrf)
      .send({
        to,
        evidence: [`Synthetic evidence for transition to ${to}`],
        ...extras,
      });
    return { status: response.status, body: response.body };
  };

  assert.equal((await advance('EVIDENCE_COLLECTION')).status, 200);
  assert.equal((await advance('ELIGIBILITY_REVIEW')).status, 200);
  assert.equal((await advance('BUSINESS_PLAN_READY')).status, 200);
  assert.equal((await advance('FINANCIAL_MODEL_READY')).status, 200);
  assert.equal((await advance('ENDORSEMENT_PACK_READY')).status, 200);
  assert.equal((await advance('FOUNDER_REVIEW')).status, 200);

  const noFounderApproval = await advance('AWAITING_SUBMISSION_APPROVAL');
  assert.equal(noFounderApproval.status, 409);
  assert.equal(noFounderApproval.body.error, 'READINESS_BLOCKED');

  const founderApproval = await founder.agent
    .post(`/api/uk/workflows/${workflowId}/approvals`)
    .set('x-csrf-token', founder.csrf)
    .send({
      approvalType: 'FOUNDER_REVIEW',
      approvalText: 'I have reviewed the facts, plan, model and endorsement pack and approve founder review.',
    });
  assert.equal(founderApproval.status, 200, JSON.stringify(founderApproval.body));
  assert.equal((await advance('AWAITING_SUBMISSION_APPROVAL')).status, 200);

  const noSubmissionApproval = await advance('SUBMISSION_IN_PROGRESS');
  assert.equal(noSubmissionApproval.status, 409);
  assert.equal(noSubmissionApproval.body.error, 'READINESS_BLOCKED');

  const submissionApproval = await founder.agent
    .post(`/api/uk/workflows/${workflowId}/approvals`)
    .set('x-csrf-token', founder.csrf)
    .send({
      approvalType: 'SUBMISSION',
      approvalText: 'I explicitly approve preparing the submission; the app will not submit automatically.',
    });
  assert.equal(submissionApproval.status, 200, JSON.stringify(submissionApproval.body));
  assert.equal((await advance('SUBMISSION_IN_PROGRESS')).status, 200);

  const confirmWithoutReceipt = await advance('SUBMISSION_CONFIRMED');
  assert.equal(confirmWithoutReceipt.status, 400);
  assert.match(JSON.stringify(confirmWithoutReceipt.body), /official portal confirmation/i);

  const confirmed = await advance('SUBMISSION_CONFIRMED', {
    officialConfirmationReference: 'SYNTHETIC-PORTAL-RECEIPT-0001',
  });
  assert.equal(confirmed.status, 200, JSON.stringify(confirmed.body));
  assert.equal((await advance('ENDORSEMENT_PENDING')).status, 200);

  const endorsementWithoutRef = await advance('ENDORSEMENT_RECEIVED');
  assert.equal(endorsementWithoutRef.status, 409);

  const received = await advance('ENDORSEMENT_RECEIVED', {
    endorsementReference: 'SYNTHETIC-ENDORSEMENT-REF-0001',
  });
  assert.equal(received.status, 200, JSON.stringify(received.body));
  const record = received.body.record as {
    status: string;
    auditTrail: { at: string; actor: string; evidence: string[]; validationResult: string; approvalRecord: string | null }[];
  };
  assert.equal(record.status, 'ENDORSEMENT_RECEIVED');
  assert.equal(record.auditTrail.length, 12);
  for (const event of record.auditTrail) {
    assert.ok(event.at);
    assert.ok(event.actor);
    assert.ok(event.evidence.length > 0);
    assert.ok(event.validationResult.length > 0);
  }
  assert.equal(
    record.auditTrail.some((event) => event.approvalRecord !== null),
    true
  );

  const approvalRows = await ctx.db.query(
    'SELECT approval_type FROM workflow_approvals WHERE user_id = $1 ORDER BY created_at',
    [founder.userId]
  );
  assert.deepEqual(
    approvalRows.rows.map((row) => row.approval_type),
    ['FOUNDER_REVIEW', 'SUBMISSION']
  );
});

test('workflows are isolated by user, reject closed pathways and reject duplicate creation', async () => {
  const owner = await registerFounder(ctx.app, 'wf-owner@example.com');
  const other = await registerFounder(ctx.app, 'wf-other@example.com');
  const created = await owner.agent
    .post('/api/uk/workflows')
    .set('x-csrf-token', owner.csrf)
    .send({ opportunityId: 'innovator-international' });
  assert.equal(created.status, 201);

  const duplicate = await owner.agent
    .post('/api/uk/workflows')
    .set('x-csrf-token', owner.csrf)
    .send({ opportunityId: 'innovator-international' });
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.error, 'WORKFLOW_EXISTS');

  const closed = await owner.agent
    .post('/api/uk/workflows')
    .set('x-csrf-token', owner.csrf)
    .send({ opportunityId: 'uk-start-up-visa-closed' });
  assert.equal(closed.status, 400);
  assert.equal(closed.body.error, 'CLOSED_PATHWAY');

  const id = created.body.record.id as string;
  const crossGet = await other.agent.get(`/api/uk/workflows/${id}`);
  assert.equal(crossGet.status, 404);
  const crossTransition = await other.agent
    .post(`/api/uk/workflows/${id}/transition`)
    .set('x-csrf-token', other.csrf)
    .send({ to: 'EVIDENCE_COLLECTION', evidence: ['Cross-user attempt'] });
  assert.equal(crossTransition.status, 404);
  const crossApproval = await other.agent
    .post(`/api/uk/workflows/${id}/approvals`)
    .set('x-csrf-token', other.csrf)
    .send({ approvalType: 'FOUNDER_REVIEW', approvalText: 'Cross-user approval attempt invalid' });
  assert.equal(crossApproval.status, 404);
});

test('founder tasks can be recommended, completed and remain isolated', async () => {
  const founder = await registerFounder(ctx.app, 'tasks@example.com');
  const other = await registerFounder(ctx.app, 'tasks-other@example.com');
  const recommended = await founder.agent
    .post('/api/uk/tasks/recommend')
    .set('x-csrf-token', founder.csrf)
    .send({});
  assert.equal(recommended.status, 200, JSON.stringify(recommended.body));
  assert.ok(recommended.body.generated >= 3);
  assert.ok(recommended.body.tasks.length >= 3);

  const task = recommended.body.tasks[0];
  const done = await founder.agent
    .patch(`/api/uk/tasks/${task.id}`)
    .set('x-csrf-token', founder.csrf)
    .send({ status: 'DONE' });
  assert.equal(done.status, 200);
  assert.equal(done.body.task.status, 'DONE');
  assert.ok(done.body.task.completedAt);

  const cross = await other.agent
    .patch(`/api/uk/tasks/${task.id}`)
    .set('x-csrf-token', other.csrf)
    .send({ status: 'BLOCKED' });
  assert.equal(cross.status, 404);
});
