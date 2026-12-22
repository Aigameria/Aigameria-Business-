import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CREDENTIAL_PROTECTION_RULES,
  DATA_RETENTION_RULES,
  GOVERNANCE_COUNTS,
  ROLE_PERMISSIONS,
  SENSITIVE_ACTIONS,
  assertApprovedForAction,
  buildGovernanceTaskRegister,
  buildRiskOwnershipRegister,
  createApprovalRequest,
  createPrivacyRequest,
  createSecurityEvent,
  decideApproval,
  hasPermission,
  registerLegalDocument,
  requirePermission,
  transitionContract,
  updatePrivacyRequest,
  type ContractRecord,
} from './governanceService';

const now = '2026-12-22T00:00:00.000Z';

test('role permissions protect sensitive actions and approval requires an authorized decision', () => {
  assert.equal(hasPermission('viewer', 'read:business-os'), true);
  assert.equal(hasPermission('viewer', 'write:ledger'), false);
  assert.equal(hasPermission('finance', 'write:ledger'), true);
  assert.throws(() => requirePermission('operator', 'approve:sensitive'), /lacks permission/);
  assert.equal(SENSITIVE_ACTIONS.payment_transfer.requiresApproval, true);

  const request = createApprovalRequest({
    id: 'APP-1',
    action: 'payment_transfer',
    entityCollection: 'ledger',
    entityId: 'LED-1',
    requestedBy: 'Admin One',
    requestedByRole: 'admin',
    reason: 'Pay approved vendor invoice',
  });
  assert.equal(request.status, 'Pending');
  assert.throws(() => decideApproval(request, 'Approved', 'Admin One', 'admin', 'Approved'), /different authorized person/);
  const approved = decideApproval(request, 'Approved', 'Founder', 'founder', 'Reviewed invoice and budget.', now);
  assert.equal(approved.status, 'Approved');
  assert.equal(approved.decidedBy, 'Founder');
  assertApprovedForAction('payment_transfer', approved);
  assert.throws(() => assertApprovedForAction('payment_transfer', request), /Pending/);
  assert.throws(() => assertApprovedForAction('production_deployment', approved), /Approval is for/);
});

test('privacy requests track verification, statutory due dates and evidence-gated completion', () => {
  const request = createPrivacyRequest({ id: 'PRIV-1', type: 'deletion', subject: 'Test data subject' }, now);
  assert.equal(request.status, 'Received');
  assert.ok(request.dueAt.startsWith('2027-01-21'));
  const verified = updatePrivacyRequest(request, 'Verified', 'Identity verified.');
  assert.equal(verified.status, 'Verified');
  assert.throws(() => updatePrivacyRequest(verified, 'Completed', 'Done'), /evidence reference/);
  const completed = updatePrivacyRequest({ ...verified, evidenceReference: 'EVIDENCE-1' }, 'Completed', 'Deletion completed.');
  assert.equal(completed.status, 'Completed');
  assert.throws(() => updatePrivacyRequest(completed, 'In Progress', 'Reopen'), /closed/);
  assert.equal(DATA_RETENTION_RULES.length, 5);
  assert.ok(DATA_RETENTION_RULES.some((rule) => rule.tier.includes('Tier 3')));
});

test('legal documents and contracts require references before counsel review, execution and signature', () => {
  const draft = registerLegalDocument(
    {
      id: 'LEGAL-1',
      title: 'Privacy policy',
      documentType: 'policy',
      version: '0.1',
      status: 'Draft',
      owner: 'Founder',
    },
    now
  );
  assert.equal(draft.status, 'Draft');
  assert.throws(
    () => registerLegalDocument({ ...draft, status: 'Counsel Reviewed' }, now),
    /counsel reference/
  );
  const reviewed = registerLegalDocument(
    { ...draft, status: 'Counsel Reviewed', counselReference: 'COUNSEL-1' },
    now
  );
  assert.equal(reviewed.status, 'Counsel Reviewed');

  const contract: ContractRecord = {
    id: 'CONTRACT-1',
    counterparty: 'Test studio',
    title: 'Pilot agreement',
    status: 'Approved',
    currency: 'USD',
    updatedAt: now,
  };
  assert.throws(() => transitionContract(contract, 'Signed', {}), /document reference/);
  const sent = transitionContract(contract, 'Sent', { at: now });
  const signed = transitionContract(sent, 'Signed', {
    documentReference: 'FILE-1',
    approvalReference: 'APPROVAL-1',
    at: now,
  });
  assert.equal(signed.status, 'Signed');
  const active = transitionContract(signed, 'Active', { at: now });
  assert.equal(active.status, 'Active');
  assert.throws(() => transitionContract(active, 'Draft'), /Cannot transition/);
});

test('risk ownership, governance tasks and credential rules are derived from the source registers', () => {
  const risks = buildRiskOwnershipRegister();
  assert.equal(risks.length, GOVERNANCE_COUNTS.legalRisks);
  assert.ok(risks.every((risk) => risk.owner.length > 0 && risk.mitigation.length > 0));
  assert.ok(risks.some((risk) => risk.launchBlocker === 'Yes'));
  const tasks = buildGovernanceTaskRegister();
  assert.ok(tasks.length > 0);
  assert.ok(tasks.some((task) => task.approvalRequired));
  assert.ok([...ROLE_PERMISSIONS.founder].includes('approve:sensitive'));
  assert.ok(CREDENTIAL_PROTECTION_RULES.some((rule) => rule.includes('Vite-exposed')));
  const event = createSecurityEvent({
    id: 'SEC-1',
    type: 'access',
    severity: 'High',
    description: 'Unexpected admin login',
    occurredAt: now,
    owner: 'Founder',
  });
  assert.equal(event.status, 'Open');
});
