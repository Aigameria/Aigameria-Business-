import { LEGAL_RISK_REGISTER, COMPLIANCE_MATRIX, LICENSING_DEPENDENCIES, DATA_GOVERNANCE_POLICY } from '../data/legalRisk';

export type Role = 'founder' | 'admin' | 'finance' | 'operator' | 'viewer';
export type Permission =
  | 'read:business-os'
  | 'write:tasks'
  | 'write:projects'
  | 'write:crm'
  | 'write:ledger'
  | 'write:settings'
  | 'approve:sensitive'
  | 'manage:users'
  | 'delete:records'
  | 'publish:documents'
  | 'write:legal'
  | 'manage:integrations';

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  founder: [
    'read:business-os', 'write:tasks', 'write:projects', 'write:crm', 'write:ledger',
    'write:settings', 'approve:sensitive', 'manage:users', 'delete:records',
    'publish:documents', 'write:legal', 'manage:integrations',
  ],
  admin: [
    'read:business-os', 'write:tasks', 'write:projects', 'write:crm', 'write:ledger',
    'write:settings', 'approve:sensitive', 'manage:users', 'publish:documents',
    'write:legal', 'manage:integrations',
  ],
  finance: ['read:business-os', 'write:ledger', 'write:tasks', 'publish:documents'],
  operator: ['read:business-os', 'write:tasks', 'write:projects', 'write:crm'],
  viewer: ['read:business-os'],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function requirePermission(role: Role, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new Error(`Role ${role} lacks permission ${permission}`);
  }
}

export type SensitiveAction =
  | 'payment_transfer'
  | 'publish_external_commitment'
  | 'sign_or_accept_contract'
  | 'investor_communication_with_commitment'
  | 'destructive_operation'
  | 'production_deployment'
  | 'change_financial_assumption';

export const SENSITIVE_ACTIONS: Record<SensitiveAction, { permission: Permission; requiresApproval: boolean; label: string }> = {
  payment_transfer: { permission: 'write:ledger', requiresApproval: true, label: 'Payment or financial transfer' },
  publish_external_commitment: { permission: 'publish:documents', requiresApproval: true, label: 'Publish an external commitment' },
  sign_or_accept_contract: { permission: 'write:legal', requiresApproval: true, label: 'Sign or accept a contract' },
  investor_communication_with_commitment: { permission: 'publish:documents', requiresApproval: true, label: 'Investor communication containing commitments' },
  destructive_operation: { permission: 'delete:records', requiresApproval: true, label: 'Destructive operation or reset' },
  production_deployment: { permission: 'manage:integrations', requiresApproval: true, label: 'Production deployment' },
  change_financial_assumption: { permission: 'write:ledger', requiresApproval: true, label: 'Change a sensitive financial assumption' },
};

export interface ApprovalRequest {
  id: string;
  action: SensitiveAction;
  entityCollection: string;
  entityId: string;
  requestedBy: string;
  requestedByRole: Role;
  requestedAt: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Expired';
  decidedBy?: string;
  decidedByRole?: Role;
  decidedAt?: string;
  decisionNote?: string;
}

export function createApprovalRequest(
  input: Omit<ApprovalRequest, 'status' | 'requestedAt'> & { requestedAt?: string }
): ApprovalRequest {
  const rule = SENSITIVE_ACTIONS[input.action];
  requirePermission(input.requestedByRole, rule.permission);
  if (!input.requestedBy.trim() || !input.reason.trim()) {
    throw new Error('Approval request requires requester and reason');
  }
  return {
    ...input,
    requestedAt: input.requestedAt ?? new Date().toISOString(),
    status: 'Pending',
  };
}

export function decideApproval(
  request: ApprovalRequest,
  decision: 'Approved' | 'Rejected',
  actor: string,
  actorRole: Role,
  note: string,
  now = new Date().toISOString()
): ApprovalRequest {
  if (request.status !== 'Pending') throw new Error(`Approval request is already ${request.status}`);
  requirePermission(actorRole, 'approve:sensitive');
  if (actor === request.requestedBy && actorRole !== 'founder') {
    throw new Error('Approval must be decided by a different authorized person or the founder');
  }
  if (!note.trim()) throw new Error('Approval decision requires a note');
  return {
    ...request,
    status: decision,
    decidedBy: actor,
    decidedByRole: actorRole,
    decidedAt: now,
    decisionNote: note,
  };
}

export function assertApprovedForAction(
  action: SensitiveAction,
  approval?: ApprovalRequest | null
): void {
  if (!SENSITIVE_ACTIONS[action].requiresApproval) return;
  if (!approval) throw new Error(`${SENSITIVE_ACTIONS[action].label} requires human approval`);
  if (approval.action !== action) throw new Error(`Approval is for ${approval.action}, not ${action}`);
  if (approval.status !== 'Approved') throw new Error(`Approval is ${approval.status}, not Approved`);
}

export interface GovernanceAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: Role;
  action: string;
  entityCollection: string;
  entityId: string;
  details: string;
}

export function createGovernanceAudit(
  actor: string,
  actorRole: Role,
  action: string,
  entityCollection: string,
  entityId: string,
  details: string,
  now = new Date().toISOString()
): GovernanceAuditEntry {
  return {
    id: `GOV-AUDIT-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: now,
    actor,
    actorRole,
    action,
    entityCollection,
    entityId,
    details,
  };
}

export type PrivacyRequestType = 'access' | 'export' | 'deletion' | 'correction';
export interface PrivacyRequest {
  id: string;
  type: PrivacyRequestType;
  subject: string;
  status: 'Received' | 'Verified' | 'In Progress' | 'Completed' | 'Rejected';
  receivedAt: string;
  dueAt: string;
  completedAt?: string;
  evidenceReference?: string;
  notes: string[];
}

export function createPrivacyRequest(
  input: { id: string; type: PrivacyRequestType; subject: string; receivedAt?: string },
  now = new Date().toISOString()
): PrivacyRequest {
  if (!input.subject.trim()) throw new Error('Privacy request subject is required');
  const receivedAt = input.receivedAt ?? now;
  const due = new Date(receivedAt);
  due.setUTCDate(due.getUTCDate() + 30);
  return {
    ...input,
    receivedAt,
    dueAt: due.toISOString(),
    status: 'Received',
    notes: ['Request recorded. Identity and scope must be verified before processing.'],
  };
}

export function updatePrivacyRequest(
  request: PrivacyRequest,
  status: PrivacyRequest['status'],
  note: string,
  now = new Date().toISOString()
): PrivacyRequest {
  if (request.status === 'Completed' || request.status === 'Rejected') {
    throw new Error('A closed privacy request cannot be changed');
  }
  if (status === 'Completed' && !request.evidenceReference) {
    throw new Error('Completing a privacy request requires an evidence reference');
  }
  return {
    ...request,
    status,
    completedAt: status === 'Completed' ? now : request.completedAt,
    notes: [...request.notes, note],
  };
}

export const DATA_RETENTION_RULES = [
  { tier: 'Tier 1 — Public game metadata', retention: 'Versioned indefinitely for historical patch diffs.', deletion: 'No personal data; not subject to user deletion.' },
  { tier: 'Tier 2 — User preference and identity graph', retention: 'Retained while account is active.', deletion: 'Purged within 30 days of verified deletion request; export available.' },
  { tier: 'Tier 3 — Restricted auth, minor and payment data', retention: 'Retained only as required by tax, payment and statutory obligations.', deletion: 'Token revocation immediate; audit trail retained per statute; encrypted at rest.' },
  { tier: 'Tier 4 — B2B intelligence aggregates', retention: 'Aggregated, k-anonymised cohorts; no PII.', deletion: 'Threshold k ≥ 50; differential noise; not reversible to an individual.' },
  { tier: 'Audit logs', retention: 'Retain sensitive action and approval history for governance review.', deletion: 'Not editable by normal users; purge only by authorized admin under retention policy.' },
] as const;

export interface SecurityEventRecord {
  id: string;
  type: 'auth' | 'access' | 'data' | 'integration' | 'payment' | 'privacy' | 'other';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  description: string;
  occurredAt: string;
  status: 'Open' | 'Mitigated' | 'Closed';
  owner: string;
  evidenceReference?: string;
}

export function createSecurityEvent(
  input: Omit<SecurityEventRecord, 'status'> & { status?: SecurityEventRecord['status'] }
): SecurityEventRecord {
  if (!input.description.trim() || !input.owner.trim()) throw new Error('Security event requires description and owner');
  return { ...input, status: input.status ?? 'Open' };
}

export const CREDENTIAL_PROTECTION_RULES = [
  'Never put a secret token, private key or service-account credential in a Vite-exposed VITE_ variable.',
  'Frontend configuration may contain only public identifiers and endpoints.',
  'Store integration secrets in server-side environment variables or an approved secret manager.',
  'Record the secret reference name, owner, rotation date and last rotation; never store the secret value in UI records.',
  'Use least-privilege scopes and rotate credentials after team or vendor changes.',
] as const;

export type LegalDocumentStatus = 'Draft' | 'Under Review' | 'Counsel Reviewed' | 'Executed' | 'Expired';
export interface LegalDocumentRecord {
  id: string;
  title: string;
  documentType: string;
  version: string;
  status: LegalDocumentStatus;
  fileReference?: string;
  owner: string;
  counselReference?: string;
  effectiveDate?: string;
  expiryDate?: string;
  updatedAt: string;
}

export function registerLegalDocument(
  input: Omit<LegalDocumentRecord, 'updatedAt'>,
  now = new Date().toISOString()
): LegalDocumentRecord {
  if (!input.title.trim() || !input.owner.trim()) throw new Error('Legal document requires title and owner');
  if ((input.status === 'Counsel Reviewed' || input.status === 'Executed') && !input.counselReference) {
    throw new Error(`${input.status} document requires a counsel reference`);
  }
  if (input.status === 'Executed' && !input.fileReference) {
    throw new Error('Executed document requires a file reference');
  }
  return { ...input, updatedAt: now };
}

export type ContractStatus = 'Draft' | 'Under Review' | 'Approved' | 'Sent' | 'Signed' | 'Active' | 'Completed' | 'Terminated';
export interface ContractRecord {
  id: string;
  counterparty: string;
  title: string;
  status: ContractStatus;
  value?: number;
  currency: 'USD';
  startDate?: string;
  endDate?: string;
  paymentTerms?: string;
  documentReference?: string;
  approvalReference?: string;
  updatedAt: string;
}

const CONTRACT_TRANSITIONS: Record<ContractStatus, ContractStatus[]> = {
  Draft: ['Under Review', 'Terminated'],
  'Under Review': ['Approved', 'Draft', 'Terminated'],
  Approved: ['Sent', 'Terminated'],
  Sent: ['Signed', 'Terminated'],
  Signed: ['Active', 'Terminated'],
  Active: ['Completed', 'Terminated'],
  Completed: [],
  Terminated: [],
};

export function transitionContract(
  contract: ContractRecord,
  nextStatus: ContractStatus,
  options: { approvalReference?: string; documentReference?: string; at?: string } = {}
): ContractRecord {
  if (!CONTRACT_TRANSITIONS[contract.status].includes(nextStatus)) {
    throw new Error(`Cannot transition contract from ${contract.status} to ${nextStatus}`);
  }
  if (nextStatus === 'Signed') {
    if (!contract.documentReference && !options.documentReference) throw new Error('Signed contract requires a document reference');
    if (!contract.approvalReference && !options.approvalReference) throw new Error('Signed contract requires an approval reference');
  }
  if (nextStatus === 'Active' && contract.status !== 'Signed') {
    throw new Error('A contract must be Signed before Active');
  }
  return {
    ...contract,
    status: nextStatus,
    approvalReference: options.approvalReference ?? contract.approvalReference,
    documentReference: options.documentReference ?? contract.documentReference,
    updatedAt: options.at ?? new Date().toISOString(),
  };
}

export function buildRiskOwnershipRegister() {
  return LEGAL_RISK_REGISTER.map((risk) => ({
    id: risk.id,
    category: risk.category,
    description: risk.description,
    severity: risk.severity,
    probability: risk.probability,
    owner: risk.owner,
    monitoringFrequency: risk.monitoringFrequency,
    mitigation: risk.mitigation,
    mitigationDeadline: 'Not scheduled — requires operator assignment',
    launchBlocker: risk.launchBlocker,
    requiresQualifiedCounsel: risk.requiresQualifiedCounsel,
    evidenceAttachments: [] as string[],
    status: 'Open',
  }));
}

export function buildGovernanceTaskRegister() {
  return LEGAL_RISK_REGISTER.filter((risk) => risk.launchBlocker !== 'No').map((risk, index) => ({
    id: `GOV-TASK-${String(index + 1).padStart(2, '0')}`,
    riskId: risk.id,
    title: risk.mitigation,
    owner: risk.owner,
    due: risk.launchBlocker === 'Yes' ? 'Before launch' : 'Before dependent workflow',
    approvalRequired: risk.requiresQualifiedCounsel,
    status: 'Not Started',
    evidenceAttachments: [] as string[],
  }));
}

export const GOVERNANCE_COUNTS = {
  complianceMatrix: COMPLIANCE_MATRIX.length,
  legalRisks: LEGAL_RISK_REGISTER.length,
  licensingDependencies: LICENSING_DEPENDENCIES.length,
  governancePrinciples: DATA_GOVERNANCE_POLICY.principles.length,
  retentionRules: DATA_RETENTION_RULES.length,
  credentialRules: CREDENTIAL_PROTECTION_RULES.length,
} as const;
