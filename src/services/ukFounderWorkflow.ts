import type { FounderFactProgress } from '../data/founderFactPack';
import type { UkBusinessPlanSection } from '../data/ukBusinessPlan';

export type UkFounderWorkflowStatus =
  | 'FACT_COLLECTION'
  | 'EVIDENCE_COLLECTION'
  | 'ELIGIBILITY_REVIEW'
  | 'BUSINESS_PLAN_READY'
  | 'FINANCIAL_MODEL_READY'
  | 'ENDORSEMENT_PACK_READY'
  | 'FOUNDER_REVIEW'
  | 'AWAITING_SUBMISSION_APPROVAL'
  | 'SUBMISSION_IN_PROGRESS'
  | 'SUBMISSION_CONFIRMED'
  | 'ENDORSEMENT_PENDING'
  | 'ENDORSEMENT_RECEIVED'
  | 'MISSING_INFORMATION'
  | 'NOT_ELIGIBLE'
  | 'REQUIRES_CORRECTION'
  | 'SUBMISSION_FAILED'
  | 'WITHDRAWN';

export interface UkWorkflowAuditEvent {
  at: string;
  actor: string;
  from: UkFounderWorkflowStatus | null;
  to: UkFounderWorkflowStatus;
  evidence: string[];
  validationResult: string;
  approvalRecord: string | null;
  note: string;
}

export interface UkFounderWorkflowRecord {
  id: string;
  opportunityId: string;
  programName: string;
  status: UkFounderWorkflowStatus;
  createdAt: string;
  updatedAt: string;
  submissionConfirmationReference: string | null;
  endorsementReference: string | null;
  auditTrail: UkWorkflowAuditEvent[];
}

export interface UkWorkflowTransitionInput {
  to: UkFounderWorkflowStatus;
  actor: string;
  evidence: string[];
  validationResult: string;
  approvalRecord?: string | null;
  officialConfirmationReference?: string | null;
  endorsementReference?: string | null;
  note?: string;
  now?: string;
}

export interface UkWorkflowReadinessInput {
  factProgress: FounderFactProgress;
  businessPlanSections: UkBusinessPlanSection[];
  financialModelValid: boolean;
  endorsementPackReady: boolean;
  founderReviewApproved: boolean;
  submissionApproved: boolean;
  officialPortalConfirmation: string | null;
  endorsementReceived: boolean;
}

export const UK_FOUNDER_WORKFLOW_STORAGE_KEY = 'aigameria.uk-founder-workflow.v1';

export const UK_FOUNDER_WORKFLOW_STATUSES: UkFounderWorkflowStatus[] = [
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

export const UK_FOUNDER_WORKFLOW_TRANSITIONS: Record<
  UkFounderWorkflowStatus,
  UkFounderWorkflowStatus[]
> = {
  FACT_COLLECTION: ['EVIDENCE_COLLECTION', 'MISSING_INFORMATION', 'WITHDRAWN'],
  EVIDENCE_COLLECTION: ['ELIGIBILITY_REVIEW', 'MISSING_INFORMATION', 'WITHDRAWN'],
  ELIGIBILITY_REVIEW: ['BUSINESS_PLAN_READY', 'NOT_ELIGIBLE', 'MISSING_INFORMATION', 'WITHDRAWN'],
  BUSINESS_PLAN_READY: ['FINANCIAL_MODEL_READY', 'REQUIRES_CORRECTION', 'MISSING_INFORMATION', 'WITHDRAWN'],
  FINANCIAL_MODEL_READY: ['ENDORSEMENT_PACK_READY', 'REQUIRES_CORRECTION', 'MISSING_INFORMATION', 'WITHDRAWN'],
  ENDORSEMENT_PACK_READY: ['FOUNDER_REVIEW', 'REQUIRES_CORRECTION', 'MISSING_INFORMATION', 'WITHDRAWN'],
  FOUNDER_REVIEW: ['AWAITING_SUBMISSION_APPROVAL', 'REQUIRES_CORRECTION', 'MISSING_INFORMATION', 'WITHDRAWN'],
  AWAITING_SUBMISSION_APPROVAL: ['SUBMISSION_IN_PROGRESS', 'REQUIRES_CORRECTION', 'WITHDRAWN'],
  SUBMISSION_IN_PROGRESS: ['SUBMISSION_CONFIRMED', 'SUBMISSION_FAILED', 'REQUIRES_CORRECTION'],
  SUBMISSION_CONFIRMED: ['ENDORSEMENT_PENDING', 'WITHDRAWN'],
  ENDORSEMENT_PENDING: ['ENDORSEMENT_RECEIVED', 'WITHDRAWN'],
  ENDORSEMENT_RECEIVED: ['WITHDRAWN'],
  MISSING_INFORMATION: ['FACT_COLLECTION', 'EVIDENCE_COLLECTION', 'FOUNDER_REVIEW', 'WITHDRAWN'],
  NOT_ELIGIBLE: ['WITHDRAWN'],
  REQUIRES_CORRECTION: ['EVIDENCE_COLLECTION', 'FOUNDER_REVIEW', 'MISSING_INFORMATION', 'WITHDRAWN'],
  SUBMISSION_FAILED: ['FOUNDER_REVIEW', 'REQUIRES_CORRECTION', 'WITHDRAWN'],
  WITHDRAWN: [],
};

export const UK_REQUIRED_TRANSITION_APPROVALS: UkFounderWorkflowStatus[] = [
  'AWAITING_SUBMISSION_APPROVAL',
  'SUBMISSION_IN_PROGRESS',
  'SUBMISSION_CONFIRMED',
  'ENDORSEMENT_PENDING',
  'ENDORSEMENT_RECEIVED',
];

export function createUkWorkflowRecord(
  opportunityId: string,
  programName: string,
  now: string = new Date().toISOString(),
  actor = 'Founder'
): UkFounderWorkflowRecord {
  return {
    id: `UK-WF-${opportunityId}`,
    opportunityId,
    programName,
    status: 'FACT_COLLECTION',
    createdAt: now,
    updatedAt: now,
    submissionConfirmationReference: null,
    endorsementReference: null,
    auditTrail: [
      {
        at: now,
        actor,
        from: null,
        to: 'FACT_COLLECTION',
        evidence: ['UK application workflow initialized from verified opportunity record'],
        validationResult: 'PASS — initial state created; no submission or fee action performed',
        approvalRecord: null,
        note: 'Workflow created. Founder facts and evidence collection required.',
      },
    ],
  };
}

export function validateUkWorkflowTransition(
  record: UkFounderWorkflowRecord,
  input: UkWorkflowTransitionInput
): string[] {
  const issues: string[] = [];
  const allowed = UK_FOUNDER_WORKFLOW_TRANSITIONS[record.status];
  if (!allowed.includes(input.to)) {
    issues.push(`Transition ${record.status} → ${input.to} is not allowed`);
  }
  if (!input.actor || input.actor.trim().length < 2) issues.push('Actor is required');
  if (!Array.isArray(input.evidence) || input.evidence.length === 0 || input.evidence.some((item) => item.trim().length < 2)) {
    issues.push('Supporting evidence is required for every transition');
  }
  if (!input.validationResult || input.validationResult.trim().length < 3) {
    issues.push('Validation result is required for every transition');
  }
  if (UK_REQUIRED_TRANSITION_APPROVALS.includes(input.to)) {
    if (!input.approvalRecord || input.approvalRecord.trim().length < 2) {
      issues.push(`Approval record is required before entering ${input.to}`);
    }
  }
  if (input.to === 'SUBMISSION_CONFIRMED') {
    const ref = input.officialConfirmationReference?.trim();
    if (!ref || ref.length < 3) {
      issues.push('SUBMISSION_CONFIRMED requires an official portal confirmation/receipt reference');
    }
  }
  if (input.to === 'ENDORSEMENT_RECEIVED') {
    const ref = input.endorsementReference?.trim();
    if (!ref || ref.length < 3) {
      issues.push('ENDORSEMENT_RECEIVED requires endorsement evidence reference');
    }
  }
  if (['WITHDRAWN', 'NOT_ELIGIBLE', 'MISSING_INFORMATION', 'REQUIRES_CORRECTION', 'SUBMISSION_FAILED'].includes(input.to)) {
    if (!input.note || input.note.trim().length < 3) {
      issues.push(`${input.to} requires an explanatory note`);
    }
  }
  return issues;
}

export function transitionUkWorkflow(
  record: UkFounderWorkflowRecord,
  input: UkWorkflowTransitionInput
): UkFounderWorkflowRecord {
  const issues = validateUkWorkflowTransition(record, input);
  if (issues.length > 0) throw new Error(issues.join(' '));
  const now = input.now ?? new Date().toISOString();
  return {
    ...record,
    status: input.to,
    updatedAt: now,
    submissionConfirmationReference:
      input.to === 'SUBMISSION_CONFIRMED'
        ? input.officialConfirmationReference!.trim()
        : record.submissionConfirmationReference,
    endorsementReference:
      input.to === 'ENDORSEMENT_RECEIVED'
        ? input.endorsementReference!.trim()
        : record.endorsementReference,
    auditTrail: [
      ...record.auditTrail,
      {
        at: now,
        actor: input.actor,
        from: record.status,
        to: input.to,
        evidence: input.evidence.map((item) => item.trim()),
        validationResult: input.validationResult.trim(),
        approvalRecord: input.approvalRecord?.trim() || null,
        note: input.note?.trim() || '',
      },
    ],
  };
}

export function getUkWorkflowNextStatuses(
  record: UkFounderWorkflowRecord
): UkFounderWorkflowStatus[] {
  return UK_FOUNDER_WORKFLOW_TRANSITIONS[record.status];
}

export function getUkWorkflowReadinessBlockers(
  status: UkFounderWorkflowStatus,
  readiness: UkWorkflowReadinessInput
): string[] {
  const blockers: string[] = [];
  if (status === 'FACT_COLLECTION' || status === 'EVIDENCE_COLLECTION') {
    if (readiness.factProgress.unknown > 0) {
      blockers.push(`${readiness.factProgress.unknown} founder facts still UNKNOWN.`);
    }
    if (readiness.factProgress.needsApprovalFieldIds.length > 0) {
      blockers.push(`${readiness.factProgress.needsApprovalFieldIds.length} founder facts need verification/approval.`);
    }
    if (readiness.factProgress.documentCount === 0) {
      blockers.push('No supporting documents uploaded yet.');
    }
  }
  if (['ELIGIBILITY_REVIEW', 'BUSINESS_PLAN_READY', 'FINANCIAL_MODEL_READY', 'ENDORSEMENT_PACK_READY', 'FOUNDER_REVIEW'].includes(status)) {
    if (readiness.businessPlanSections.length !== 23) {
      blockers.push('UK business plan must contain 23 sections.');
    }
    if (!readiness.financialModelValid) {
      blockers.push('UK financial model has not passed validation.');
    }
    if (!readiness.endorsementPackReady) {
      blockers.push('Endorsement application pack is not ready.');
    }
  }
  if (status === 'FOUNDER_REVIEW' && !readiness.founderReviewApproved) {
    blockers.push('Founder review approval has not been recorded.');
  }
  if (status === 'AWAITING_SUBMISSION_APPROVAL' && !readiness.submissionApproved) {
    blockers.push('Explicit founder approval to submit has not been recorded.');
  }
  if (status === 'SUBMISSION_IN_PROGRESS' && !readiness.submissionApproved) {
    blockers.push('Explicit founder approval to submit has not been recorded.');
  }
  if (status === 'SUBMISSION_CONFIRMED' && !readiness.officialPortalConfirmation) {
    blockers.push('Official portal confirmation/receipt reference is missing.');
  }
  if (status === 'ENDORSEMENT_PENDING' && !readiness.officialPortalConfirmation) {
    blockers.push('Submission confirmation reference is required before endorsement pending.');
  }
  if (status === 'ENDORSEMENT_RECEIVED' && !readiness.endorsementReceived) {
    blockers.push('Endorsement evidence has not been received.');
  }
  return blockers;
}

export function computeUkWorkflowCompletion(readiness: UkWorkflowReadinessInput) {
  const checks = [
    { id: 'facts', label: 'Founder facts approved', done: readiness.factProgress.unknown === 0 && readiness.factProgress.approved === readiness.factProgress.total },
    { id: 'documents', label: 'Supporting document uploaded', done: readiness.factProgress.documentCount > 0 },
    { id: 'business-plan', label: 'UK business plan sections generated', done: readiness.businessPlanSections.length === 23 },
    { id: 'financial-model', label: 'Financial model validation passed', done: readiness.financialModelValid },
    { id: 'endorsement-pack', label: 'Endorsement pack ready', done: readiness.endorsementPackReady },
    { id: 'founder-review', label: 'Founder review approved', done: readiness.founderReviewApproved },
    { id: 'submission-approval', label: 'Submission approved', done: readiness.submissionApproved },
    { id: 'submission-confirmed', label: 'Official portal confirmation recorded', done: Boolean(readiness.officialPortalConfirmation) },
    { id: 'endorsement', label: 'Endorsement received', done: readiness.endorsementReceived },
  ];
  const completed = checks.filter((check) => check.done).length;
  return {
    checks,
    completed,
    total: checks.length,
    completedPct: Math.round((completed / checks.length) * 100),
  };
}

export function loadUkWorkflowRecords(): UkFounderWorkflowRecord[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(UK_FOUNDER_WORKFLOW_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UkFounderWorkflowRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveUkWorkflowRecords(records: UkFounderWorkflowRecord[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(UK_FOUNDER_WORKFLOW_STORAGE_KEY, JSON.stringify(records));
}

export function upsertUkWorkflowRecord(record: UkFounderWorkflowRecord): UkFounderWorkflowRecord[] {
  const existing = loadUkWorkflowRecords();
  const next = [record, ...existing.filter((item) => item.opportunityId !== record.opportunityId)];
  saveUkWorkflowRecords(next);
  return next;
}
