import { randomUUID } from 'node:crypto';
import type { Database } from '../db/database';
import {
  UK_FOUNDER_WORKFLOW_TRANSITIONS,
  computeUkWorkflowCompletion,
  createUkWorkflowRecord,
  getUkWorkflowReadinessBlockers,
  transitionUkWorkflow,
  validateUkWorkflowTransition,
  type UkFounderWorkflowRecord,
  type UkFounderWorkflowStatus,
  type UkWorkflowReadinessInput,
  type UkWorkflowTransitionInput,
} from '../../src/services/ukFounderWorkflow';
import { computeFounderFactProgress, type FounderFactPack } from '../../src/data/founderFactPack';
import { UK_OPPORTUNITIES } from '../../src/data/ukOpportunities';
import { buildUkThreeYearModel, validateUkFinancialModel } from '../../src/data/ukFinancialModel';
import { loadFounderFacts } from './documentService';
import { loadPlanSections } from './businessPlanService';
import { loadFinancialOverrides } from './financialService';
import { HttpError } from '../http/errors';
import { recordAudit } from './authService';

export interface WorkflowApproval {
  id: string;
  workflowId: string;
  approvalType: 'FOUNDER_REVIEW' | 'SUBMISSION' | 'ENDORSEMENT';
  approvalText: string;
  createdAt: string;
}

export interface WorkflowDetail {
  record: UkFounderWorkflowRecord;
  readiness: UkWorkflowReadinessInput;
  blockers: string[];
  completion: ReturnType<typeof computeUkWorkflowCompletion>;
  readinessScore: number;
  readinessLevel: 'NOT_READY' | 'EARLY' | 'DEVELOPING' | 'NEAR_READY' | 'SUBMISSION_READY';
  approvals: WorkflowApproval[];
  nextStatuses: UkFounderWorkflowStatus[];
}

export interface WorkflowReadinessFacts {
  factsPack: FounderFactPack;
  planSectionCount: number;
  planValid: boolean;
  financialValid: boolean;
  overrides: Awaited<ReturnType<typeof loadFinancialOverrides>>;
}

export async function loadReadinessFacts(
  db: Database,
  userId: string
): Promise<WorkflowReadinessFacts> {
  const facts = await loadFounderFacts(db, userId);
  const documentsResult = await db.query(
    `SELECT id, fact_id, file_name, media_type, size_bytes, uploaded_at, sha256
     FROM founder_documents WHERE user_id = $1 ORDER BY uploaded_at DESC`,
    [userId]
  );
  const documents = documentsResult.rows.map((row) => ({
    id: String(row.id),
    fieldId: String(row.fact_id),
    fileName: String(row.file_name),
    mediaType: String(row.media_type),
    size: Number(row.size_bytes),
    lastModified: new Date(String(row.uploaded_at)).getTime(),
    uploadedAt: new Date(String(row.uploaded_at)).toISOString(),
    sha256: row.sha256 ? String(row.sha256) : null,
    note: 'Server-stored encrypted document',
  }));
  const pack: FounderFactPack = {
    version: 1,
    updatedAt: new Date().toISOString(),
    facts,
    documents,
  };
  const plan = await loadPlanSections(db, userId);
  const overrides = await loadFinancialOverrides(db, userId);
  const planValid = plan.length === 23 && plan.every((section) => section.summary.trim().length > 0);
  const financialValid = (['worst', 'base', 'best'] as const).every((scenario) => {
    const model = buildUkThreeYearModel(scenario, overrides, new Date().toISOString());
    return validateUkFinancialModel(model).length === 0;
  });
  return { factsPack: pack, planSectionCount: plan.length, planValid, financialValid, overrides };
}

async function loadApprovals(
  db: Database,
  userId: string,
  workflowId: string
): Promise<WorkflowApproval[]> {
  const result = await db.query(
    `SELECT id, workflow_id, approval_type, approval_text, created_at
     FROM workflow_approvals WHERE user_id = $1 AND workflow_id = $2 ORDER BY created_at DESC`,
    [userId, workflowId]
  );
  return result.rows.map((row) => ({
    id: String(row.id),
    workflowId: String(row.workflow_id),
    approvalType: String(row.approval_type) as WorkflowApproval['approvalType'],
    approvalText: String(row.approval_text),
    createdAt: new Date(String(row.created_at)).toISOString(),
  }));
}

export async function buildReadiness(
  db: Database,
  userId: string,
  record: UkFounderWorkflowRecord,
  approvals?: WorkflowApproval[]
): Promise<{ readiness: UkWorkflowReadinessInput; approvals: WorkflowApproval[] }> {
  const facts = await loadReadinessFacts(db, userId);
  const progress = computeFounderFactProgress(facts.factsPack);
  const workflowApprovals = approvals ?? (await loadApprovals(db, userId, record.id));
  const readiness: UkWorkflowReadinessInput = {
    factProgress: progress,
    businessPlanSections:
      facts.planSectionCount === 23
        ? new Array(23).fill(null).map((_, index) => ({
            number: index + 1,
            title: '',
            evidenceLabel: 'PLANNED',
            summary: '',
            paragraphs: [],
            bullets: [],
            evidenceRefs: [],
            missingEvidence: [],
          }))
        : [],
    financialModelValid: facts.financialValid,
    endorsementPackReady:
      facts.planValid &&
      facts.financialValid &&
      ['ukes', 'innovator-international', 'envestors'].includes(record.opportunityId),
    founderReviewApproved: workflowApprovals.some((item) => item.approvalType === 'FOUNDER_REVIEW'),
    submissionApproved: workflowApprovals.some((item) => item.approvalType === 'SUBMISSION'),
    officialPortalConfirmation: record.submissionConfirmationReference,
    endorsementReceived: Boolean(record.endorsementReference),
  };
  return { readiness, approvals: workflowApprovals };
}

export function applicationReadinessScore(
  readiness: UkWorkflowReadinessInput
): { score: number; level: WorkflowDetail['readinessLevel']; checks: { id: string; weight: number; done: boolean }[] } {
  const facts = readiness.factProgress;
  const checks = [
    { id: 'founder-facts-approved', weight: 30, done: facts.total > 0 && facts.approved === facts.total },
    { id: 'documents-uploaded', weight: 10, done: facts.documentCount > 0 },
    { id: 'business-plan-23-sections', weight: 15, done: readiness.businessPlanSections.length === 23 },
    { id: 'financial-model-valid', weight: 15, done: readiness.financialModelValid },
    { id: 'endorsement-pack-ready', weight: 10, done: readiness.endorsementPackReady },
    { id: 'founder-review-approved', weight: 10, done: readiness.founderReviewApproved },
    { id: 'submission-approved', weight: 5, done: readiness.submissionApproved },
    { id: 'official-confirmation-recorded', weight: 3, done: Boolean(readiness.officialPortalConfirmation) },
    { id: 'endorsement-received', weight: 2, done: readiness.endorsementReceived },
  ];
  const score = checks.filter((check) => check.done).reduce((sum, check) => sum + check.weight, 0);
  const level: WorkflowDetail['readinessLevel'] =
    score >= 90 ? 'SUBMISSION_READY' : score >= 70 ? 'NEAR_READY' : score >= 40 ? 'DEVELOPING' : score > 0 ? 'EARLY' : 'NOT_READY';
  return { score, level, checks };
}

const mapWorkflow = (
  row: Record<string, unknown>,
  events: Record<string, unknown>[]
): UkFounderWorkflowRecord => ({
  id: String(row.id),
  opportunityId: String(row.opportunity_id),
  programName: String(row.program_name),
  status: String(row.status) as UkFounderWorkflowStatus,
  createdAt: new Date(String(row.created_at)).toISOString(),
  updatedAt: new Date(String(row.updated_at)).toISOString(),
  submissionConfirmationReference: row.submission_confirmation_reference
    ? String(row.submission_confirmation_reference)
    : null,
  endorsementReference: row.endorsement_reference ? String(row.endorsement_reference) : null,
  auditTrail: events.map((event) => ({
    at: new Date(String(event.occurred_at)).toISOString(),
    actor: String(event.actor),
    from: event.from_status ? (String(event.from_status) as UkFounderWorkflowStatus) : null,
    to: String(event.to_status) as UkFounderWorkflowStatus,
    evidence: Array.isArray(event.evidence) ? (event.evidence as string[]) : [],
    validationResult: String(event.validation_result),
    approvalRecord: event.approval_record ? String(event.approval_record) : null,
    note: String(event.note ?? ''),
  })),
});

async function loadWorkflowRecord(
  db: Database,
  userId: string,
  workflowId: string
): Promise<UkFounderWorkflowRecord> {
  const workflow = await db.query(
    'SELECT * FROM workflows WHERE id = $1 AND user_id = $2',
    [workflowId, userId]
  );
  if (!workflow.rows[0]) throw new HttpError(404, 'Workflow not found.', 'NOT_FOUND');
  const events = await db.query(
    `SELECT * FROM workflow_events WHERE workflow_id = $1 AND user_id = $2 ORDER BY occurred_at, id`,
    [workflowId, userId]
  );
  return mapWorkflow(workflow.rows[0], events.rows);
}

export async function getWorkflowDetail(
  db: Database,
  userId: string,
  workflowId: string
): Promise<WorkflowDetail> {
  const record = await loadWorkflowRecord(db, userId, workflowId);
  const { readiness, approvals } = await buildReadiness(db, userId, record);
  const blockers = getUkWorkflowReadinessBlockers(record.status, readiness);
  const completion = computeUkWorkflowCompletion(readiness);
  const score = applicationReadinessScore(readiness);
  return {
    record,
    readiness,
    blockers,
    completion,
    readinessScore: score.score,
    readinessLevel: score.level,
    approvals,
    nextStatuses: UK_FOUNDER_WORKFLOW_TRANSITIONS[record.status],
  };
}

export async function listWorkflows(db: Database, userId: string): Promise<UkFounderWorkflowRecord[]> {
  const result = await db.query(
    'SELECT * FROM workflows WHERE user_id = $1 ORDER BY updated_at DESC',
    [userId]
  );
  const records: UkFounderWorkflowRecord[] = [];
  for (const row of result.rows) {
    const events = await db.query(
      `SELECT * FROM workflow_events WHERE workflow_id = $1 AND user_id = $2 ORDER BY occurred_at, id`,
      [row.id, userId]
    );
    records.push(mapWorkflow(row, events.rows));
  }
  return records;
}

async function seedWorkflowTasks(
  db: Database,
  userId: string,
  workflow: UkFounderWorkflowRecord
): Promise<void> {
  const tasks = [
    {
      key: `${workflow.id}:facts`,
      title: 'Complete and approve the Founder Fact Pack',
      description:
        'Enter each founder fact with a source, upload supporting evidence, verify and approve. Do not invent facts.',
      category: 'founder_evidence',
      priority: 'HIGH',
      evidence: 'Founder evidence documents',
    },
    {
      key: `${workflow.id}:plan`,
      title: 'Review and finalise the 23-section UK business plan',
      description:
        'Review each evidence-labelled section, close missing-evidence gaps and keep projections labelled as projections.',
      category: 'business_plan',
      priority: 'HIGH',
      evidence: 'Founder-approved business plan',
    },
    {
      key: `${workflow.id}:financial`,
      title: 'Confirm editable financial assumptions and scenarios',
      description:
        'Validate assumptions, cash flow, runway, break-even and sensitivity analysis; keep the GBP 250,000 ask labelled not secured.',
      category: 'financial_model',
      priority: 'HIGH',
      evidence: 'Validated financial model',
    },
    {
      key: `${workflow.id}:pack`,
      title: `Prepare the ${workflow.programName} endorsement pack`,
      description:
        'Review the endorsing-body-specific checklist and complete every missing item before paying any fee or submitting.',
      category: 'endorsement',
      priority: 'MEDIUM',
      evidence: 'Draft endorsement application pack',
    },
    {
      key: `${workflow.id}:approval`,
      title: 'Record founder review and submission approval checkpoints',
      description:
        'No email or application is sent automatically. Founder must explicitly approve each consequential action.',
      category: 'approval',
      priority: 'MEDIUM',
      evidence: 'Explicit founder approval record',
    },
  ];
  for (const task of tasks) {
    const id = `TASK-${randomUUID()}`;
    await db.query(
      `INSERT INTO founder_tasks
        (id, user_id, workflow_id, task_key, title, description, category, status, priority, evidence_required)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'OPEN',$8,$9)
       ON CONFLICT (user_id, task_key) DO NOTHING`,
      [id, userId, workflow.id, task.key, task.title, task.description, task.category, task.priority, task.evidence]
    );
  }
}

export async function createWorkflow(
  db: Database,
  userId: string,
  opportunityId: string,
  actor: string
): Promise<WorkflowDetail> {
  const opportunity = UK_OPPORTUNITIES.find((item) => item.id === opportunityId);
  if (!opportunity) throw new HttpError(404, 'UK opportunity not found.', 'NOT_FOUND');
  if (opportunity.category === 'Closed pathway') {
    throw new HttpError(400, 'Cannot create an application workflow for a closed pathway.', 'CLOSED_PATHWAY');
  }
  const existing = await db.query(
    'SELECT id FROM workflows WHERE user_id = $1 AND opportunity_id = $2',
    [userId, opportunityId]
  );
  if (existing.rows[0]) {
    throw new HttpError(409, 'A workflow already exists for this opportunity.', 'WORKFLOW_EXISTS', {
      workflowId: String(existing.rows[0].id),
    });
  }
  const baseRecord = createUkWorkflowRecord(
    opportunity.id,
    opportunity.programName,
    new Date().toISOString(),
    actor
  );
  // Workflow IDs must be unique across accounts; the pure frontend helper uses
  // a deterministic per-opportunity ID for local browser storage only.
  const record: UkFounderWorkflowRecord = {
    ...baseRecord,
    id: `UK-WF-${opportunity.id}-${randomUUID()}`,
  };
  const event = record.auditTrail[0];
  await db.withTransaction(async (client) => {
    await client.query(
      `INSERT INTO workflows
        (id, user_id, opportunity_id, program_name, status, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$6)`,
      [
        record.id,
        userId,
        record.opportunityId,
        record.programName,
        record.status,
        record.createdAt,
      ]
    );
    await client.query(
      `INSERT INTO workflow_events
        (workflow_id, user_id, occurred_at, actor, from_status, to_status, evidence, validation_result, approval_record, note)
       VALUES ($1,$2,$3,$4,NULL,$5,$6::jsonb,$7,$8,$9)`,
      [
        record.id,
        userId,
        event.at,
        event.actor,
        event.to,
        JSON.stringify(event.evidence),
        event.validationResult,
        event.approvalRecord,
        event.note,
      ]
    );
  });
  await seedWorkflowTasks(db, userId, record);
  await recordAudit(db, {
    userId,
    action: 'workflow.create',
    entityType: 'workflow',
    entityId: record.id,
    metadata: { opportunityId },
  });
  return getWorkflowDetail(db, userId, record.id);
}

export async function recordWorkflowApproval(input: {
  db: Database;
  userId: string;
  workflowId: string;
  actor: string;
  approvalType: WorkflowApproval['approvalType'];
  approvalText: string;
}): Promise<WorkflowDetail> {
  const { db, userId, workflowId, actor, approvalType, approvalText } = input;
  if (approvalText.trim().length < 10) {
    throw new HttpError(
      400,
      'Explicit approval text (at least 10 characters) is required.',
      'APPROVAL_TEXT_REQUIRED'
    );
  }
  const record = await loadWorkflowRecord(db, userId, workflowId);
  const { readiness, approvals } = await buildReadiness(db, userId, record);
  if (approvalType === 'FOUNDER_REVIEW') {
    if (record.status !== 'FOUNDER_REVIEW') {
      throw new HttpError(
        409,
        'Founder review approval can only be recorded while the workflow is in FOUNDER_REVIEW.',
        'INVALID_STATUS'
      );
    }
    const blockers = getUkWorkflowReadinessBlockers('FOUNDER_REVIEW', {
      ...readiness,
      founderReviewApproved: true,
    });
    if (blockers.length > 0) {
      throw new HttpError(409, `Cannot approve founder review: ${blockers.join(' ')}`, 'READINESS_BLOCKED');
    }
  }
  if (approvalType === 'SUBMISSION') {
    if (record.status !== 'AWAITING_SUBMISSION_APPROVAL') {
      throw new HttpError(
        409,
        'Submission approval can only be recorded while awaiting submission approval.',
        'INVALID_STATUS'
      );
    }
    if (!approvals.some((item) => item.approvalType === 'FOUNDER_REVIEW')) {
      throw new HttpError(409, 'Founder review approval must be recorded first.', 'FOUNDER_REVIEW_REQUIRED');
    }
    const blockers = getUkWorkflowReadinessBlockers('AWAITING_SUBMISSION_APPROVAL', {
      ...readiness,
      submissionApproved: true,
    });
    if (blockers.length > 0) {
      throw new HttpError(409, `Cannot approve submission: ${blockers.join(' ')}`, 'READINESS_BLOCKED');
    }
    if (readiness.factProgress.unknown > 0 || readiness.factProgress.needsApprovalFieldIds.length > 0) {
      throw new HttpError(
        409,
        'All founder facts must be verified and approved before submission approval.',
        'FACTS_NOT_APPROVED'
      );
    }
  }
  if (approvalType === 'ENDORSEMENT') {
    if (!record.submissionConfirmationReference) {
      throw new HttpError(409, 'Official submission confirmation is required first.', 'CONFIRMATION_REQUIRED');
    }
  }
  const id = `APPROVAL-${randomUUID()}`;
  await db.query(
    `INSERT INTO workflow_approvals (id, user_id, workflow_id, approval_type, approval_text)
     VALUES ($1,$2,$3,$4,$5)`,
    [id, userId, workflowId, approvalType, approvalText.trim()]
  );
  await db.query(
    `INSERT INTO notifications (id, user_id, kind, title, body)
     VALUES ($1,$2,'WORKFLOW_APPROVAL',$3,$4)`,
    [
      `NOTIF-${randomUUID()}`,
      userId,
      `${approvalType} approval recorded`,
      `Approval recorded by ${actor}. No automatic payment, email or official submission was performed.`,
    ]
  );
  await recordAudit(db, {
    userId,
    action: 'workflow.approval',
    entityType: 'workflow',
    entityId: workflowId,
    metadata: { approvalType },
  });
  return getWorkflowDetail(db, userId, workflowId);
}

export async function transitionWorkflow(input: {
  db: Database;
  userId: string;
  workflowId: string;
  actor: string;
  transition: Omit<UkWorkflowTransitionInput, 'actor' | 'validationResult'> & {
    validationResult?: string;
  };
  readinessOverride?: Partial<UkWorkflowReadinessInput>;
}): Promise<WorkflowDetail> {
  const { db, userId, workflowId, actor, transition } = input;
  const record = await loadWorkflowRecord(db, userId, workflowId);
  const { readiness, approvals } = await buildReadiness(db, userId, record);
  const effectiveReadiness: UkWorkflowReadinessInput = {
    ...readiness,
    ...input.readinessOverride,
  };
  const blockers = getUkWorkflowReadinessBlockers(record.status, effectiveReadiness);
  if (blockers.length > 0) {
    throw new HttpError(409, `Cannot advance workflow: ${blockers.join(' ')}`, 'READINESS_BLOCKED', {
      blockers,
    });
  }
  if (
    record.status === 'FOUNDER_REVIEW' &&
    !approvals.some((item) => item.approvalType === 'FOUNDER_REVIEW')
  ) {
    throw new HttpError(409, 'Founder review approval must be recorded before advancing.', 'APPROVAL_REQUIRED');
  }
  if (
    ['SUBMISSION_IN_PROGRESS', 'SUBMISSION_CONFIRMED', 'ENDORSEMENT_PENDING'].includes(transition.to) &&
    !approvals.some((item) => item.approvalType === 'SUBMISSION')
  ) {
    throw new HttpError(409, 'Explicit submission approval must be recorded before this status.', 'APPROVAL_REQUIRED');
  }
  if (transition.to === 'ENDORSEMENT_PENDING' && !record.submissionConfirmationReference && !transition.officialConfirmationReference) {
    throw new HttpError(409, 'Official portal confirmation reference is required.', 'CONFIRMATION_REQUIRED');
  }
  if (transition.to === 'ENDORSEMENT_RECEIVED' && !transition.endorsementReference) {
    throw new HttpError(409, 'Endorsement evidence reference is required.', 'ENDORSEMENT_REQUIRED');
  }
  const requiredApprovalType: WorkflowApproval['approvalType'] | null =
    transition.to === 'AWAITING_SUBMISSION_APPROVAL'
      ? 'FOUNDER_REVIEW'
      : ['SUBMISSION_IN_PROGRESS', 'SUBMISSION_CONFIRMED', 'ENDORSEMENT_PENDING', 'ENDORSEMENT_RECEIVED'].includes(transition.to)
        ? 'SUBMISSION'
        : null;
  const requiredApproval = requiredApprovalType
    ? approvals.find((item) => item.approvalType === requiredApprovalType)
    : null;
  if (requiredApprovalType && !requiredApproval) {
    throw new HttpError(409, `${requiredApprovalType} approval must be recorded first.`, 'APPROVAL_REQUIRED');
  }
  const inputForPure: UkWorkflowTransitionInput = {
    ...transition,
    actor,
    evidence: transition.evidence.map((item) => item.trim()).filter(Boolean),
    validationResult: transition.validationResult?.trim() || 'PASS - server readiness validation completed',
    approvalRecord:
      transition.approvalRecord?.trim() ||
      (requiredApproval
        ? `${requiredApproval.approvalType} approval: ${requiredApproval.approvalText} (${requiredApproval.createdAt})`
        : null),
    officialConfirmationReference:
      transition.to === 'SUBMISSION_CONFIRMED' || transition.to === 'ENDORSEMENT_PENDING'
        ? transition.officialConfirmationReference?.trim() || record.submissionConfirmationReference
        : transition.officialConfirmationReference,
    endorsementReference:
      transition.to === 'ENDORSEMENT_RECEIVED'
        ? transition.endorsementReference?.trim()
        : transition.endorsementReference,
  };
  const issues = validateUkWorkflowTransition(record, inputForPure);
  if (issues.length > 0) {
    throw new HttpError(400, issues.join(' '), 'INVALID_TRANSITION', issues);
  }
  const updated = transitionUkWorkflow(record, inputForPure);
  const lastEvent = updated.auditTrail[updated.auditTrail.length - 1];
  await db.withTransaction(async (client) => {
    await client.query(
      `UPDATE workflows
       SET status = $3,
           submission_confirmation_reference = $4,
           endorsement_reference = $5,
           updated_at = $6
       WHERE id = $1 AND user_id = $2`,
      [
        workflowId,
        userId,
        updated.status,
        updated.submissionConfirmationReference,
        updated.endorsementReference,
        updated.updatedAt,
      ]
    );
    await client.query(
      `INSERT INTO workflow_events
        (workflow_id, user_id, occurred_at, actor, from_status, to_status, evidence, validation_result, approval_record, note)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10)`,
      [
        workflowId,
        userId,
        lastEvent.at,
        lastEvent.actor,
        lastEvent.from,
        lastEvent.to,
        JSON.stringify(lastEvent.evidence),
        lastEvent.validationResult,
        lastEvent.approvalRecord,
        lastEvent.note,
      ]
    );
    await client.query(
      `INSERT INTO notifications (id, user_id, kind, title, body)
       VALUES ($1,$2,'WORKFLOW_STATUS',$3,$4)`,
      [
        `NOTIF-${randomUUID()}`,
        userId,
        `Workflow status: ${updated.status}`,
        `Moved from ${record.status} to ${updated.status}. No automatic payment, signature or official submission was performed.`,
      ]
    );
  });
  await recordAudit(db, {
    userId,
    action: 'workflow.transition',
    entityType: 'workflow',
    entityId: workflowId,
    metadata: { from: record.status, to: updated.status },
  });
  return getWorkflowDetail(db, userId, workflowId);
}
