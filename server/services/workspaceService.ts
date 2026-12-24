import type { Database } from '../db/database';
import {
  FOUNDER_FACT_DEFINITIONS,
  type FounderFact,
  type FounderFactCategory,
  type FounderFactDocument,
  type FounderFactPack,
  type FounderFactStatus,
} from '../../src/data/founderFactPack';
import type { UkPlanEvidenceLabel, UkBusinessPlanSection } from '../../src/data/ukBusinessPlan';
import type {
  UkFounderWorkflowRecord,
  UkFounderWorkflowStatus,
  UkWorkflowAuditEvent,
} from '../../src/services/ukFounderWorkflow';
import type { UkFinancialOverrides, UkFinancialScenario } from '../../src/data/ukFinancialModel';

const iso = (value: unknown): string | null => {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }
  return null;
};

export interface WorkspaceDocument {
  id: string;
  factId: string;
  logicalId: string;
  version: number;
  fileName: string;
  mediaType: string;
  size: number;
  sha256: string;
  uploadedAt: string;
  updatedAt: string;
  extractionStatus: string;
  extractor: string | null;
  pageCount: number | null;
  ocrUsed: boolean;
  classification: string | null;
  reviewStatus: string;
  malwareScanStatus: string;
}

export interface WorkspaceTask {
  id: string;
  workflowId: string | null;
  title: string;
  description: string;
  category: string;
  status: 'OPEN' | 'DONE' | 'BLOCKED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueAt: string | null;
  evidenceRequired: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface WorkspaceEmailDraft {
  id: string;
  opportunityId: string;
  toEmail: string;
  subject: string;
  status: string;
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
  approvedAt: string | null;
  sentAt: string | null;
  provider: string | null;
  providerMessageId: string | null;
  deliveryStatus: string | null;
  lastError: string | null;
}

export interface WorkspaceEmailMessage {
  id: string;
  provider: string;
  direction: 'outbound' | 'inbound';
  providerMessageId: string;
  providerThreadId: string | null;
  fromEmail: string;
  toEmails: string[];
  subject: string;
  snippet: string;
  sentAt: string | null;
  receivedAt: string | null;
  deliveryStatus: string;
  classification: string | null;
}

export interface WorkspacePayload {
  owner: { id: string; email: string; displayName: string; role: string };
  backendStatus: 'LIVE_POSTGRES';
  founderFactPack: FounderFactPack;
  documents: WorkspaceDocument[];
  businessPlan: (UkBusinessPlanSection & {
    source: string;
    version: number;
    updatedAt: string;
    updatedBy: string;
  })[];
  financialOverrides: UkFinancialOverrides;
  financialAssumptionVersions: {
    scenario: string;
    version: number;
    updatedAt: string;
    updatedBy: string;
  }[];
  workflows: UkFounderWorkflowRecord[];
  tasks: WorkspaceTask[];
  notifications: { id: string; kind: string; title: string; body: string; readAt: string | null; createdAt: string }[];
  emailAccounts: {
    id: string;
    provider: string;
    emailAddress: string;
    status: string;
    scopes: string[];
    connectedAt: string;
    lastRefreshedAt: string | null;
    lastSyncAt: string | null;
    lastError: string | null;
  }[];
  emailDrafts: WorkspaceEmailDraft[];
  emailMessages: WorkspaceEmailMessage[];
  emailCounts: {
    draftsAwaitingApproval: number;
    approvedNotSent: number;
    sent: number;
    replies: number;
    connectedAccounts: number;
  };
  aiRuns: {
    id: string;
    kind: string;
    provider: string | null;
    model: string | null;
    status: string;
    promptVersion: string;
    latencyMs: number | null;
    createdAt: string;
    error: string | null;
  }[];
}

export async function getWorkspace(db: Database, userId: string): Promise<WorkspacePayload> {
  const userResult = await db.query<{
    id: string;
    email: string;
    display_name: string;
    role: string;
  }>('SELECT id, email, display_name, role FROM users WHERE id = $1', [userId]);
  const user = userResult.rows[0];
  if (!user) throw new Error('User not found');

  const [factsResult, documentsResult, planResult, financeResult, financeHistoryResult, workflowsResult, workflowEventsResult, tasksResult, notificationsResult, accountsResult, draftsResult, messagesResult, aiResult] =
    await Promise.all([
      db.query('SELECT * FROM founder_facts WHERE user_id = $1', [userId]),
      db.query(
        `SELECT id, fact_id, logical_id, version, file_name, media_type, size_bytes, sha256,
                uploaded_at, updated_at, extraction_status, extractor, page_count, ocr_used,
                classification, review_status, malware_scan_status
         FROM founder_documents WHERE user_id = $1 ORDER BY uploaded_at DESC`,
        [userId]
      ),
      db.query('SELECT * FROM business_plan_sections WHERE user_id = $1 ORDER BY section_number', [userId]),
      db.query('SELECT scenario, assumptions FROM financial_models WHERE user_id = $1', [userId]),
      db.query(
        `SELECT scenario, version, updated_at, updated_by FROM financial_models
         WHERE user_id = $1 ORDER BY scenario`,
        [userId]
      ),
      db.query('SELECT * FROM workflows WHERE user_id = $1 ORDER BY updated_at DESC', [userId]),
      db.query('SELECT * FROM workflow_events WHERE user_id = $1 ORDER BY occurred_at, id', [userId]),
      db.query('SELECT * FROM founder_tasks WHERE user_id = $1 ORDER BY created_at DESC', [userId]),
      db.query('SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50', [userId]),
      db.query(
        `SELECT id, provider, email_address, status, scopes, connected_at, last_refreshed_at, last_sync_at, last_error
         FROM email_accounts WHERE user_id = $1 ORDER BY connected_at DESC`,
        [userId]
      ),
      db.query(
        `SELECT id, opportunity_id, to_email, subject, status, idempotency_key, created_at, updated_at,
                approved_at, sent_at, provider, provider_message_id, delivery_status, last_error
         FROM email_drafts WHERE user_id = $1 ORDER BY created_at DESC`,
        [userId]
      ),
      db.query(
        `SELECT id, provider, direction, provider_message_id, provider_thread_id, from_email,
                to_emails, subject, snippet, sent_at, received_at, delivery_status, classification
         FROM email_messages WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100`,
        [userId]
      ),
      db.query(
        `SELECT id, kind, provider, model, status, prompt_version, latency_ms, created_at, error
         FROM ai_runs WHERE user_id = $1 ORDER BY created_at DESC LIMIT 25`,
        [userId]
      ),
    ]);

  const factsById = new Map(
    (factsResult.rows as Record<string, unknown>[]).map((row) => [String(row.fact_id), row])
  );
  const documents: WorkspaceDocument[] = (documentsResult.rows as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    factId: String(row.fact_id),
    logicalId: String(row.logical_id),
    version: Number(row.version),
    fileName: String(row.file_name),
    mediaType: String(row.media_type),
    size: Number(row.size_bytes),
    sha256: String(row.sha256),
    uploadedAt: iso(row.uploaded_at) ?? '',
    updatedAt: iso(row.updated_at) ?? '',
    extractionStatus: String(row.extraction_status),
    extractor: row.extractor ? String(row.extractor) : null,
    pageCount: row.page_count === null || row.page_count === undefined ? null : Number(row.page_count),
    ocrUsed: Boolean(row.ocr_used),
    classification: row.classification ? String(row.classification) : null,
    reviewStatus: String(row.review_status),
    malwareScanStatus: String(row.malware_scan_status),
  }));

  const factDocuments: FounderFactDocument[] = documents.map((doc) => ({
    id: doc.id,
    fieldId: doc.factId,
    fileName: doc.fileName,
    mediaType: doc.mediaType,
    size: doc.size,
    lastModified: new Date(doc.updatedAt).getTime(),
    uploadedAt: doc.uploadedAt,
    sha256: doc.sha256,
    note: `Server-stored encrypted document v${doc.version}; extraction ${doc.extractionStatus}.`,
  }));

  const facts: FounderFact[] = FOUNDER_FACT_DEFINITIONS.map((definition) => {
    const row = factsById.get(definition.id);
    if (!row) {
      return {
        ...definition,
        status: 'UNKNOWN' as FounderFactStatus,
        value: '',
        source: '',
        verifiedBy: '',
        verificationNote: '',
        documentIds: [],
        lastUpdated: null,
        approvalStatus: 'NOT_APPROVED',
        approvedAt: null,
        approvedBy: null,
      };
    }
    const storedDocumentIds = Array.isArray(row.document_ids)
      ? (row.document_ids as string[])
      : [];
    const documentIds = Array.from(
      new Set([
        ...storedDocumentIds,
        ...documents.filter((doc) => doc.factId === definition.id).map((doc) => doc.id),
      ])
    );
    return {
      ...definition,
      category: definition.category as FounderFactCategory,
      status: (row.status as FounderFactStatus) ?? 'UNKNOWN',
      value: String(row.value ?? ''),
      source: String(row.source ?? ''),
      verifiedBy: String(row.verified_by ?? ''),
      verificationNote: String(row.verification_note ?? ''),
      documentIds,
      lastUpdated: iso(row.last_updated),
      approvalStatus: (row.approval_status as 'NOT_APPROVED' | 'APPROVED') ?? 'NOT_APPROVED',
      approvedAt: iso(row.approved_at),
      approvedBy: row.approved_by ? String(row.approved_by) : null,
    };
  });

  const founderFactPack: FounderFactPack = {
    version: 1,
    updatedAt: iso(userResult.rows[0]) ?? new Date().toISOString(),
    facts,
    documents: factDocuments,
  };

  const businessPlan = (planResult.rows as Record<string, unknown>[]).map((row) => ({
    number: Number(row.section_number),
    title: String(row.title),
    summary: String(row.summary),
    paragraphs: Array.isArray(row.paragraphs) ? (row.paragraphs as string[]) : [],
    bullets: Array.isArray(row.bullets) ? (row.bullets as string[]) : [],
    evidenceLabel: String(row.evidence_label) as UkPlanEvidenceLabel,
    evidenceRefs: Array.isArray(row.evidence_refs) ? (row.evidence_refs as string[]) : [],
    missingEvidence: Array.isArray(row.missing_evidence) ? (row.missing_evidence as string[]) : [],
    source: String(row.source ?? 'SEED'),
    version: Number(row.version ?? 1),
    updatedAt: iso(row.updated_at) ?? '',
    updatedBy: String(row.updated_by ?? 'system'),
  }));

  const financialOverrides: UkFinancialOverrides = {};
  for (const row of financeResult.rows as { scenario: string; assumptions: unknown }[]) {
    if (['best', 'base', 'worst'].includes(row.scenario)) {
      financialOverrides[row.scenario as UkFinancialScenario] =
        row.assumptions && typeof row.assumptions === 'object'
          ? (row.assumptions as Record<string, number>)
          : {};
    }
  }

  const eventsByWorkflow = new Map<string, UkWorkflowAuditEvent[]>();
  for (const row of workflowEventsResult.rows as Record<string, unknown>[]) {
    const workflowId = String(row.workflow_id);
    const list = eventsByWorkflow.get(workflowId) ?? [];
    list.push({
      at: iso(row.occurred_at) ?? '',
      actor: String(row.actor),
      from: row.from_status ? (String(row.from_status) as UkFounderWorkflowStatus) : null,
      to: String(row.to_status) as UkFounderWorkflowStatus,
      evidence: Array.isArray(row.evidence) ? (row.evidence as string[]) : [],
      validationResult: String(row.validation_result ?? ''),
      approvalRecord: row.approval_record ? String(row.approval_record) : null,
      note: String(row.note ?? ''),
    });
    eventsByWorkflow.set(workflowId, list);
  }

  const workflows: UkFounderWorkflowRecord[] = (workflowsResult.rows as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    opportunityId: String(row.opportunity_id),
    programName: String(row.program_name),
    status: String(row.status) as UkFounderWorkflowStatus,
    createdAt: iso(row.created_at) ?? '',
    updatedAt: iso(row.updated_at) ?? '',
    submissionConfirmationReference: row.submission_confirmation_reference
      ? String(row.submission_confirmation_reference)
      : null,
    endorsementReference: row.endorsement_reference ? String(row.endorsement_reference) : null,
    auditTrail: eventsByWorkflow.get(String(row.id)) ?? [],
  }));

  const tasks: WorkspaceTask[] = (tasksResult.rows as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    workflowId: row.workflow_id ? String(row.workflow_id) : null,
    title: String(row.title),
    description: String(row.description ?? ''),
    category: String(row.category ?? 'evidence'),
    status: row.status as WorkspaceTask['status'],
    priority: row.priority as WorkspaceTask['priority'],
    dueAt: iso(row.due_at),
    evidenceRequired: row.evidence_required ? String(row.evidence_required) : null,
    createdAt: iso(row.created_at) ?? '',
    updatedAt: iso(row.updated_at) ?? '',
    completedAt: iso(row.completed_at),
  }));

  const notifications = (notificationsResult.rows as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    kind: String(row.kind),
    title: String(row.title),
    body: String(row.body),
    readAt: iso(row.read_at),
    createdAt: iso(row.created_at) ?? '',
  }));

  const emailAccounts = (accountsResult.rows as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    provider: String(row.provider),
    emailAddress: String(row.email_address),
    status: String(row.status),
    scopes: Array.isArray(row.scopes) ? (row.scopes as string[]) : [],
    connectedAt: iso(row.connected_at) ?? '',
    lastRefreshedAt: iso(row.last_refreshed_at),
    lastSyncAt: iso(row.last_sync_at),
    lastError: row.last_error ? String(row.last_error) : null,
  }));

  const emailDrafts: WorkspaceEmailDraft[] = (draftsResult.rows as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    opportunityId: String(row.opportunity_id),
    toEmail: String(row.to_email),
    subject: String(row.subject),
    status: String(row.status),
    idempotencyKey: String(row.idempotency_key),
    createdAt: iso(row.created_at) ?? '',
    updatedAt: iso(row.updated_at) ?? '',
    approvedAt: iso(row.approved_at),
    sentAt: iso(row.sent_at),
    provider: row.provider ? String(row.provider) : null,
    providerMessageId: row.provider_message_id ? String(row.provider_message_id) : null,
    deliveryStatus: row.delivery_status ? String(row.delivery_status) : null,
    lastError: row.last_error ? String(row.last_error) : null,
  }));

  const emailMessages: WorkspaceEmailMessage[] = (messagesResult.rows as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    provider: String(row.provider),
    direction: row.direction as 'outbound' | 'inbound',
    providerMessageId: String(row.provider_message_id),
    providerThreadId: row.provider_thread_id ? String(row.provider_thread_id) : null,
    fromEmail: String(row.from_email),
    toEmails: Array.isArray(row.to_emails) ? (row.to_emails as string[]) : [],
    subject: String(row.subject ?? ''),
    snippet: String(row.snippet ?? ''),
    sentAt: iso(row.sent_at),
    receivedAt: iso(row.received_at),
    deliveryStatus: String(row.delivery_status ?? 'UNKNOWN'),
    classification: row.classification ? String(row.classification) : null,
  }));

  const aiRuns = (aiResult.rows as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    kind: String(row.kind),
    provider: row.provider ? String(row.provider) : null,
    model: row.model ? String(row.model) : null,
    status: String(row.status),
    promptVersion: String(row.prompt_version),
    latencyMs: row.latency_ms === null || row.latency_ms === undefined ? null : Number(row.latency_ms),
    createdAt: iso(row.created_at) ?? '',
    error: row.error ? String(row.error) : null,
  }));

  return {
    owner: {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      role: user.role,
    },
    backendStatus: 'LIVE_POSTGRES',
    founderFactPack,
    documents,
    businessPlan,
    financialOverrides,
    financialAssumptionVersions: (financeHistoryResult.rows as Record<string, unknown>[]).map((row) => ({
      scenario: String(row.scenario),
      version: Number(row.version),
      updatedAt: iso(row.updated_at) ?? '',
      updatedBy: String(row.updated_by),
    })),
    workflows,
    tasks,
    notifications,
    emailAccounts,
    emailDrafts,
    emailMessages,
    emailCounts: {
      draftsAwaitingApproval: emailDrafts.filter((draft) =>
        ['DRAFT', 'AWAITING_APPROVAL'].includes(draft.status)
      ).length,
      approvedNotSent: emailDrafts.filter((draft) => draft.status === 'APPROVED').length,
      sent: emailDrafts.filter((draft) =>
        ['SENT', 'SENT_NOT_CONFIRMED'].includes(draft.status)
      ).length,
      replies: emailMessages.filter((message) => message.direction === 'inbound').length,
      connectedAccounts: emailAccounts.filter((account) => account.status === 'CONNECTED').length,
    },
    aiRuns,
  };
}
