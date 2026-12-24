import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UK_FOUNDER_WORKFLOW_STATUSES,
  UK_FOUNDER_WORKFLOW_TRANSITIONS,
  computeUkWorkflowCompletion,
  createUkWorkflowRecord,
  getUkWorkflowNextStatuses,
  getUkWorkflowReadinessBlockers,
  transitionUkWorkflow,
  validateUkWorkflowTransition,
} from './ukFounderWorkflow';
import { createEmptyFounderFactPack } from '../data/founderFactPack';

test('workflow exposes all required statuses and terminal/exception states', () => {
  const required = [
    'FACT_COLLECTION',
    'EVIDENCE_COLLECTION',
    'ELIGIBILITY_REVIEW',
    'BUSINESS_PLAN_READY',
    'FINANCIAL_MODEL_READY',
    'ENDORSEMENT_PACK_READY',
    'FOUNDER_REVIEW',
    'AWAITING_SUBMISSION_APPROVAL',
    'SUBMISSION_IN_PROGRESS',
    'SUBMISSION_CONFIRMED',
    'ENDORSEMENT_PENDING',
    'ENDORSEMENT_RECEIVED',
    'MISSING_INFORMATION',
    'NOT_ELIGIBLE',
    'REQUIRES_CORRECTION',
    'SUBMISSION_FAILED',
    'WITHDRAWN',
  ];
  for (const status of required) {
    assert.ok(UK_FOUNDER_WORKFLOW_STATUSES.includes(status as never), `${status} should exist`);
  }
  assert.equal(UK_FOUNDER_WORKFLOW_TRANSITIONS.FACT_COLLECTION[0], 'EVIDENCE_COLLECTION');
  assert.equal(UK_FOUNDER_WORKFLOW_TRANSITIONS.ENDORSEMENT_RECEIVED[0], 'WITHDRAWN');
  assert.deepEqual(UK_FOUNDER_WORKFLOW_TRANSITIONS.WITHDRAWN, []);
});

test('every transition records timestamp, actor, evidence, validation result and approval where required', () => {
  const record = createUkWorkflowRecord('ukes', 'UKES Innovator Founder endorsement', '2026-12-22T12:00:00.000Z');
  assert.equal(record.status, 'FACT_COLLECTION');
  assert.equal(record.auditTrail.length, 1);
  assert.ok(record.auditTrail[0].evidence.length > 0);
  assert.ok(record.auditTrail[0].validationResult.length > 0);

  assert.throws(
    () => transitionUkWorkflow(record, { to: 'EVIDENCE_COLLECTION', actor: 'Founder', evidence: [], validationResult: 'PASS', now: '2026-12-22T12:01:00.000Z' }),
    /evidence/i
  );
  assert.throws(
    () => transitionUkWorkflow(record, { to: 'SUBMISSION_IN_PROGRESS', actor: 'Founder', evidence: ['test'], validationResult: 'PASS' }),
    /not allowed/i
  );
  let current = transitionUkWorkflow(record, {
    to: 'EVIDENCE_COLLECTION',
    actor: 'Founder',
    evidence: ['Founder fact pack started'],
    validationResult: 'PASS — transition test',
    now: '2026-12-22T12:01:00.000Z',
  });
  assert.equal(current.status, 'EVIDENCE_COLLECTION');
  assert.equal(current.auditTrail.length, 2);
  assert.deepEqual(getUkWorkflowNextStatuses(current), ['ELIGIBILITY_REVIEW', 'MISSING_INFORMATION', 'WITHDRAWN']);

  const synthetic: typeof current = { ...current, status: 'FOUNDER_REVIEW' };
  assert.ok(
    validateUkWorkflowTransition(synthetic, {
      to: 'AWAITING_SUBMISSION_APPROVAL',
      actor: 'Founder',
      evidence: ['Pack reviewed'],
      validationResult: 'PASS',
    }).some((issue) => issue.includes('Approval record'))
  );
  current = transitionUkWorkflow(synthetic, {
    to: 'AWAITING_SUBMISSION_APPROVAL',
    actor: 'Founder',
    evidence: ['Pack reviewed'],
    validationResult: 'PASS',
    approvalRecord: 'Founder review approval record #1',
    now: '2026-12-22T13:00:00.000Z',
  });
  current = transitionUkWorkflow(current, {
    to: 'SUBMISSION_IN_PROGRESS',
    actor: 'Founder',
    evidence: ['Founder approved portal submission'],
    validationResult: 'PASS',
    approvalRecord: 'Founder submission approval #2',
    now: '2026-12-22T14:00:00.000Z',
  });
  assert.throws(
    () => transitionUkWorkflow(current, { to: 'SUBMISSION_CONFIRMED', actor: 'Founder', evidence: ['Submitted'], validationResult: 'PASS', approvalRecord: 'Approval #3' }),
    /confirmation\/receipt reference/i
  );
  current = transitionUkWorkflow(current, {
    to: 'SUBMISSION_CONFIRMED',
    actor: 'Founder',
    evidence: ['Official portal receipt uploaded'],
    validationResult: 'PASS',
    approvalRecord: 'Founder approval #3',
    officialConfirmationReference: 'PORTAL-REF-2026-001',
    now: '2026-12-22T15:00:00.000Z',
  });
  assert.equal(current.status, 'SUBMISSION_CONFIRMED');
  assert.equal(current.submissionConfirmationReference, 'PORTAL-REF-2026-001');
  current = transitionUkWorkflow(current, {
    to: 'ENDORSEMENT_PENDING',
    actor: 'Founder',
    evidence: ['Submission confirmed'],
    validationResult: 'PASS',
    approvalRecord: 'Founder approval #4',
    now: '2026-12-22T15:05:00.000Z',
  });
  current = transitionUkWorkflow(current, {
    to: 'ENDORSEMENT_RECEIVED',
    actor: 'Founder',
    evidence: ['Endorsement letter received'],
    validationResult: 'PASS',
    approvalRecord: 'Founder approval #5',
    endorsementReference: 'ENDORSEMENT-REF-1',
    now: '2026-12-22T16:00:00.000Z',
  });
  assert.equal(current.status, 'ENDORSEMENT_RECEIVED');
  assert.equal(current.endorsementReference, 'ENDORSEMENT-REF-1');
  assert.equal(current.auditTrail.length, 7);
  assert.ok(current.auditTrail.every((event) => event.at && event.actor && event.validationResult && event.evidence.length > 0));
});

test('readiness blockers and completion use actual founder and model evidence', () => {
  const factProgress = {
    total: 22,
    unknown: 22,
    userProvided: 0,
    documentUploaded: 0,
    verified: 0,
    approved: 0,
    documentCount: 0,
    providedPct: 0,
    verifiedPct: 0,
    approvedPct: 0,
    missingFieldIds: ['a'],
    needsApprovalFieldIds: [],
  };
  const blockers = getUkWorkflowReadinessBlockers('FACT_COLLECTION', {
    factProgress,
    businessPlanSections: [],
    financialModelValid: false,
    endorsementPackReady: false,
    founderReviewApproved: false,
    submissionApproved: false,
    officialPortalConfirmation: null,
    endorsementReceived: false,
  });
  assert.ok(blockers.some((item) => item.includes('UNKNOWN')));
  assert.ok(blockers.some((item) => item.includes('No supporting documents')));
  const completion = computeUkWorkflowCompletion({
    factProgress: { ...factProgress, unknown: 0, approved: 22, documentCount: 3, approvedPct: 100, providedPct: 100, missingFieldIds: [], needsApprovalFieldIds: [] },
    businessPlanSections: new Array(23).fill({}) as never,
    financialModelValid: true,
    endorsementPackReady: true,
    founderReviewApproved: true,
    submissionApproved: true,
    officialPortalConfirmation: 'REF-1',
    endorsementReceived: true,
  });
  assert.equal(completion.total, 9);
  assert.equal(completion.completed, 9);
  assert.equal(completion.completedPct, 100);
  assert.equal(createEmptyFounderFactPack().facts.length, 22);
});
