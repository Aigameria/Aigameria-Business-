import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FOUNDER_FACT_DEFINITIONS,
  approveFounderFact,
  attachFounderDocument,
  computeFounderFactProgress,
  createEmptyFounderFactPack,
  redactFounderFactPackForPublicReport,
  updateFounderFact,
  validateFounderFactPack,
  verifyFounderFact,
} from './founderFactPack';

const NOW = '2026-12-22T12:00:00.000Z';

test('founder fact pack starts with 22 unknown facts and no invented values', () => {
  const pack = createEmptyFounderFactPack(NOW);
  assert.equal(pack.facts.length, 22);
  assert.equal(FOUNDER_FACT_DEFINITIONS.length, 22);
  assert.ok(pack.facts.every((fact) => fact.status === 'UNKNOWN'));
  assert.ok(pack.facts.every((fact) => fact.value === '' && fact.source === ''));
  assert.ok(pack.facts.every((fact) => fact.approvalStatus === 'NOT_APPROVED'));
  assert.deepEqual(validateFounderFactPack(pack), []);
  const progress = computeFounderFactProgress(pack);
  assert.equal(progress.total, 22);
  assert.equal(progress.unknown, 22);
  assert.equal(progress.providedPct, 0);
  assert.equal(progress.approvedPct, 0);
});

test('fact lifecycle enforces source, supporting document, verification and approval states', () => {
  const empty = createEmptyFounderFactPack(NOW);
  assert.throws(() => updateFounderFact(empty, 'founder-identity-nationality', { value: 'Test', source: '' }, NOW), /source is required/i);
  let pack = updateFounderFact(
    empty,
    'founder-identity-nationality',
    { value: 'Test value', source: 'Founder confirmation' },
    '2026-12-22T12:01:00.000Z'
  );
  assert.equal(pack.facts.find((f) => f.id === 'founder-identity-nationality')?.status, 'USER_PROVIDED');
  assert.deepEqual(validateFounderFactPack(pack), []);
  assert.throws(() => verifyFounderFact(pack, 'founder-identity-nationality', 'Checked', NOW), /supporting document/i);

  pack = attachFounderDocument(
    pack,
    'founder-identity-nationality',
    { fileName: 'passport-copy.pdf', mediaType: 'application/pdf', size: 12345, lastModified: 1700000000000, sha256: 'abc123' },
    '2026-12-22T12:02:00.000Z'
  );
  assert.equal(pack.facts.find((f) => f.id === 'founder-identity-nationality')?.status, 'DOCUMENT_UPLOADED');
  assert.equal(pack.documents.length, 1);
  assert.throws(() => approveFounderFact(pack, 'founder-identity-nationality', 'Founder', NOW), /Only verified facts/i);

  pack = verifyFounderFact(
    pack,
    'founder-identity-nationality',
    'Passport copy matches legal name',
    '2026-12-22T12:03:00.000Z'
  );
  assert.equal(pack.facts.find((f) => f.id === 'founder-identity-nationality')?.status, 'VERIFIED');
  pack = approveFounderFact(pack, 'founder-identity-nationality', 'Founder', '2026-12-22T12:04:00.000Z');
  const approved = pack.facts.find((f) => f.id === 'founder-identity-nationality');
  assert.equal(approved?.status, 'APPROVED');
  assert.equal(approved?.approvalStatus, 'APPROVED');
  assert.equal(approved?.approvedBy, 'Founder');
  assert.deepEqual(validateFounderFactPack(pack), []);
  const progress = computeFounderFactProgress(pack);
  assert.equal(progress.approved, 1);
  assert.ok(progress.approvedPct > 0);
  assert.equal(progress.documentCount, 1);
});

test('validation catches invented values on unknown facts and missing document backing', () => {
  const empty = createEmptyFounderFactPack(NOW);
  const invented = {
    ...empty,
    facts: empty.facts.map((fact, index) =>
      index === 0 ? { ...fact, value: 'Invented value' } : fact
    ),
  };
  assert.ok(validateFounderFactPack(invented).some((issue) => issue.includes('UNKNOWN facts must not carry invented values')));
  const badStatus = {
    ...empty,
    facts: empty.facts.map((fact, index) =>
      index === 0 ? { ...fact, status: 'VERIFIED' as const, value: 'x', source: 'y' } : fact
    ),
  };
  assert.ok(validateFounderFactPack(badStatus).some((issue) => issue.includes('VERIFIED requires a supporting document')));
});

test('public report redaction removes identity values and private document metadata', () => {
  let pack = updateFounderFact(createEmptyFounderFactPack(NOW), 'founder-identity-nationality', { value: 'Secret Name', source: 'Passport' }, NOW);
  pack = attachFounderDocument(pack, 'founder-identity-nationality', { fileName: 'passport.pdf', mediaType: 'application/pdf', size: 100, lastModified: 1 }, NOW);
  const redacted = redactFounderFactPackForPublicReport(pack);
  assert.equal(redacted.facts.find((fact) => fact.id === 'founder-identity-nationality')?.value, '[REDACTED IN PUBLIC REPORT]');
  assert.equal(redacted.documents[0]?.fileName, '[PRIVATE DOCUMENT]');
  assert.equal(redacted.documents[0]?.sha256, null);
});
