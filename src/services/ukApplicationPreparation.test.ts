import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UK_APPLICATION_PIPELINE_STATUSES,
  getUkApplicationPipelineCounts,
  prepareUkApplication,
  recordUkPortalSubmission,
  requestUkSubmissionApproval,
  validateUkApplicationRecord,
} from './ukApplicationPreparation';
import { UK_OPPORTUNITIES } from '../data/ukOpportunities';

test('application preparation maps Milestone 3 artifacts, records missing facts and does not submit', () => {
  const record = prepareUkApplication('ukes', '2026-12-22T12:00:00.000Z');
  assert.equal(record.opportunityId, 'ukes');
  assert.equal(record.status, 'APPLICATION_PREPARED');
  assert.equal(record.submittedAt, null);
  assert.equal(record.confirmationNumber, null);
  assert.equal(record.portalSubmissionConfirmed, false);
  assert.equal(record.outreachStatus, 'EMAIL_PREPARED');
  assert.equal(record.mappedDocuments.length, 13);
  assert.ok(record.missingDocuments.length > 0);
  assert.ok(record.missingFacts.length > 0);
  assert.ok(record.preparedAnswers.some((answer) => answer.field === 'ventureName' && answer.value === 'AIGAMERIA'));
  const founderAnswer = record.preparedAnswers.find((answer) => answer.field === 'founderFactsStatus');
  assert.ok(founderAnswer?.value.includes('Do not invent personal information'));
  assert.ok(record.preparedAnswers.every((answer) => answer.source.length > 5));
  assert.ok(record.auditTrail.some((event) => event.event === 'APPLICATION_PREPARED'));
  assert.ok(record.disclaimer.includes('No application has been submitted'));
  assert.deepEqual(validateUkApplicationRecord(record), []);
  assert.ok(record.validationIssues.length > 0);
});

test('pipeline includes all required statuses and counts records accurately', () => {
  const expected = [
    'DISCOVERED',
    'REQUIREMENTS_VERIFIED',
    'ELIGIBILITY_ASSESSED',
    'QUALIFIED',
    'EMAIL_PREPARED',
    'AWAITING_EMAIL_APPROVAL',
    'EMAIL_SENT',
    'RESPONSE_RECEIVED',
    'DOCUMENTS_REQUIRED',
    'APPLICATION_PREPARED',
    'AWAITING_SUBMISSION_APPROVAL',
    'SUBMITTED',
    'INTERVIEW',
    'ACCEPTED',
    'REJECTED',
    'FOLLOW_UP_REQUIRED',
  ];
  assert.deepEqual(UK_APPLICATION_PIPELINE_STATUSES, expected);
  const prepared = prepareUkApplication('envestors', '2026-12-22T12:00:00.000Z');
  const approved = requestUkSubmissionApproval(prepared, '2026-12-22T13:00:00.000Z');
  const submitted = recordUkPortalSubmission(
    approved,
    'TEST-CONFIRMATION-123',
    true,
    '2026-12-22T14:00:00.000Z'
  );
  const counts = getUkApplicationPipelineCounts([prepared, approved, submitted]);
  assert.equal(counts.prepared, 2);
  assert.equal(counts.awaitingApproval, 1);
  assert.equal(counts.submitted, 1);
  assert.equal(counts.accepted, 0);
});

test('submission requires explicit approval and official portal confirmation number', () => {
  const prepared = prepareUkApplication('innovator-international', '2026-12-22T12:00:00.000Z');
  const awaiting = requestUkSubmissionApproval(prepared, '2026-12-22T13:00:00.000Z');
  assert.equal(awaiting.status, 'AWAITING_SUBMISSION_APPROVAL');
  assert.ok(awaiting.approvalRequestedAt);
  assert.equal(awaiting.submittedAt, null);
  assert.deepEqual(validateUkApplicationRecord(awaiting), []);

  assert.throws(
    () => recordUkPortalSubmission(awaiting, 'CONF-123', false, '2026-12-22T14:00:00.000Z'),
    /explicit founder approval/i
  );
  assert.throws(
    () => recordUkPortalSubmission(awaiting, '   ', true, '2026-12-22T14:00:00.000Z'),
    /confirmation number/i
  );
  assert.throws(
    () => recordUkPortalSubmission(prepared, 'CONF-123', true, '2026-12-22T14:00:00.000Z'),
    /AWAITING_SUBMISSION_APPROVAL/i
  );

  const submitted = recordUkPortalSubmission(
    awaiting,
    'OFFICIAL-CONF-456',
    true,
    '2026-12-22T14:00:00.000Z'
  );
  assert.equal(submitted.status, 'SUBMITTED');
  assert.equal(submitted.confirmationNumber, 'OFFICIAL-CONF-456');
  assert.equal(submitted.portalSubmissionConfirmed, true);
  assert.ok(submitted.auditTrail.some((event) => event.event === 'SUBMITTED'));
  assert.deepEqual(validateUkApplicationRecord(submitted), []);
});

test('preparation works for every active UK opportunity and preserves missing evidence discipline', () => {
  const active = UK_OPPORTUNITIES.filter((item) => item.category !== 'Closed pathway');
  for (const opportunity of active) {
    const record = prepareUkApplication(opportunity.id, '2026-12-22T12:00:00.000Z');
    assert.equal(record.status, 'APPLICATION_PREPARED');
    assert.equal(record.submittedAt, null);
    assert.equal(record.mappedDocuments.length, 13);
    assert.ok(record.missingFacts.length > 0);
    assert.ok(record.preparedAnswers.length >= 9);
    assert.deepEqual(validateUkApplicationRecord(record), []);
  }
});
