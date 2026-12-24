import type {
  FounderFact,
  FounderFactPack,
} from '../data/founderFactPack';
import type { UkBusinessPlanSection } from '../data/ukBusinessPlan';
import type {
  UkFinancialOverrides,
  UkThreeYearModel,
  UkFinancialScenario,
} from '../data/ukFinancialModel';
import type { UkFounderWorkflowRecord } from './ukFounderWorkflow';

export interface UkBackendConfigResult {
  enabled: boolean;
  baseUrl: string;
  reason: string;
}

export interface UkBackendUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
}

export interface UkBackendSession {
  authenticated: boolean;
  user: UkBackendUser | null;
  csrfToken: string | null;
  expiresAt?: string;
}

export class UkBackendError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'UkBackendError';
  }
}

let csrfToken: string | null = null;

export function setUkBackendCsrfToken(value: string | null): void {
  csrfToken = value;
}

export function getUkBackendCsrfToken(): string | null {
  return csrfToken;
}

const readServerModeCookie = (): boolean => {
  if (typeof document === 'undefined' || typeof document.cookie !== 'string') return false;
  return document.cookie
    .split(';')
    .map((item) => item.trim())
    .includes('aigameria_server_mode=1');
};

/**
 * Backend mode is enabled by explicit public configuration, or by the
 * same-origin server setting a non-sensitive mode cookie when its database is
 * configured. The static preview keeps local prototype mode and never probes
 * an absent API.
 */
export function resolveUkBackendConfig(
  env: Record<string, string | undefined> = (import.meta.env ?? {}) as Record<string, string | undefined>,
  runtime: { serverModeCookie?: boolean } = { serverModeCookie: readServerModeCookie() }
): UkBackendConfigResult {
  const raw = env.VITE_UK_API_BASE?.trim() ?? '';
  if (!raw) {
    if (runtime.serverModeCookie) {
      return {
        enabled: true,
        baseUrl: '',
        reason: 'Same-origin production server mode enabled by the server workspace cookie.',
      };
    }
    return {
      enabled: false,
      baseUrl: '',
      reason: 'VITE_UK_API_BASE is not configured; local prototype mode only. No server persistence is claimed.',
    };
  }
  if (raw === '/' || raw === 'same-origin') {
    return {
      enabled: true,
      baseUrl: '',
      reason: 'Same-origin production API mode.',
    };
  }
  return {
    enabled: true,
    baseUrl: raw.replace(/\/+$/, ''),
    reason: 'Configured backend API mode.',
  };
}

const endpoint = (path: string): string => {
  const config = resolveUkBackendConfig();
  return `${config.baseUrl}${path}`;
};

async function readPayload(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return { message: text.slice(0, 300) };
  }
}

export async function ukBackendRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    formData?: FormData;
    csrf?: boolean;
    signal?: AbortSignal;
  } = {}
): Promise<T> {
  const config = resolveUkBackendConfig();
  if (!config.enabled) {
    throw new UkBackendError(0, 'BACKEND_NOT_CONFIGURED', config.reason);
  }
  const method = options.method ?? 'GET';
  const headers: Record<string, string> = { Accept: 'application/json' };
  let body: BodyInit | undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  if (options.csrf !== false && method !== 'GET' && csrfToken) {
    headers['X-CSRF-Token'] = csrfToken;
  }
  let response: Response;
  try {
    response = await fetch(endpoint(path), {
      method,
      headers,
      body,
      credentials: 'include',
      signal: options.signal,
    });
  } catch (cause) {
    throw new UkBackendError(
      0,
      'NETWORK_ERROR',
      `Backend request failed: ${cause instanceof Error ? cause.message : 'network error'}`
    );
  }
  const payload = await readPayload(response);
  if (!response.ok) {
    const data = (payload && typeof payload === 'object' ? payload : {}) as {
      error?: string;
      message?: string;
      details?: unknown;
    };
    throw new UkBackendError(
      response.status,
      data.error ?? `HTTP_${response.status}`,
      data.message ?? `Backend request failed with HTTP ${response.status}.`,
      data.details
    );
  }
  return payload as T;
}

export async function fetchUkBackendSession(): Promise<UkBackendSession> {
  const payload = await ukBackendRequest<UkBackendSession>('/api/auth/session');
  if (payload.authenticated && payload.csrfToken) setUkBackendCsrfToken(payload.csrfToken);
  else setUkBackendCsrfToken(null);
  return payload;
}

export async function registerUkBackendFounder(input: {
  email: string;
  password: string;
  displayName?: string;
}): Promise<UkBackendSession> {
  const payload = await ukBackendRequest<{
    user: UkBackendUser;
    csrfToken: string;
    expiresAt: string;
  }>('/api/auth/register', { method: 'POST', body: input, csrf: false });
  setUkBackendCsrfToken(payload.csrfToken);
  return {
    authenticated: true,
    user: payload.user,
    csrfToken: payload.csrfToken,
    expiresAt: payload.expiresAt,
  };
}

export async function loginUkBackendFounder(input: {
  email: string;
  password: string;
}): Promise<UkBackendSession> {
  const payload = await ukBackendRequest<{
    user: UkBackendUser;
    csrfToken: string;
    expiresAt: string;
  }>('/api/auth/login', { method: 'POST', body: input, csrf: false });
  setUkBackendCsrfToken(payload.csrfToken);
  return {
    authenticated: true,
    user: payload.user,
    csrfToken: payload.csrfToken,
    expiresAt: payload.expiresAt,
  };
}

export async function logoutUkBackendFounder(): Promise<void> {
  await ukBackendRequest('/api/auth/logout', { method: 'POST', body: {} });
  setUkBackendCsrfToken(null);
}

export interface UkBackendDocument {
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

export interface UkBackendSuggestion {
  id: string;
  documentId: string | null;
  suggestedFactId: string | null;
  suggestion: string;
  sourceQuote: string;
  sourcePage: number | null;
  confidence: 'High' | 'Medium' | 'Low';
  status: string;
  modelProvider: string | null;
  modelName: string | null;
  requiresFounderApproval: true;
}

export interface UkBackendTask {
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

export interface UkBackendEmailAccount {
  id: string;
  provider: string;
  emailAddress: string;
  status: string;
  scopes: string[];
  connectedAt: string;
  lastRefreshedAt: string | null;
  lastSyncAt: string | null;
  lastError: string | null;
}

export interface UkBackendEmailDraft {
  id: string;
  opportunityId: string;
  toEmail: string;
  recipientVerified?: boolean;
  recipientVerificationNote?: string;
  subject: string;
  body?: string;
  attachments?: { id: string; documentId: string; fileName: string; mediaType: string; size: number }[];
  status: string;
  idempotencyKey: string;
  contentHash?: string;
  provider?: string | null;
  providerDraftId?: string | null;
  providerMessageId?: string | null;
  providerThreadId?: string | null;
  deliveryStatus?: string | null;
  lastError?: string | null;
  createdAt: string;
  updatedAt: string;
  approvedAt: string | null;
  approvedBy?: string | null;
  sentAt: string | null;
}

export interface UkBackendEmailStatus {
  status: 'BLOCKED' | 'CONFIGURED_NOT_CONNECTED' | 'CONNECTED';
  providers: { id: string; label: string; configured: boolean; scopes: string[]; note: string }[];
  accounts: UkBackendEmailAccount[];
  missingConfiguration: string[];
  counts: {
    draftsAwaitingApproval: number;
    approvedNotSent: number;
    sent: number;
    failed: number;
    totalDrafts: number;
    replies: number;
  };
  note: string;
}

export interface UkBackendEmailMessage {
  id: string;
  provider: string;
  direction: 'outbound' | 'inbound';
  providerMessageId: string;
  providerThreadId: string | null;
  fromEmail: string;
  toEmails: string[];
  subject: string;
  body: string;
  snippet: string;
  sentAt: string | null;
  receivedAt: string | null;
  deliveryStatus: string;
  classification: string | null;
}

export interface UkBackendBusinessPlanSection extends UkBusinessPlanSection {
  source: string;
  version: number;
  updatedAt: string;
  updatedBy: string;
}

export interface UkBackendWorkspace {
  owner: UkBackendUser;
  backendStatus: 'LIVE_POSTGRES';
  founderFactPack: FounderFactPack;
  documents: UkBackendDocument[];
  businessPlan: UkBackendBusinessPlanSection[];
  financialOverrides: UkFinancialOverrides;
  financialAssumptionVersions: {
    scenario: string;
    version: number;
    updatedAt: string;
    updatedBy: string;
  }[];
  workflows: UkFounderWorkflowRecord[];
  tasks: UkBackendTask[];
  notifications: {
    id: string;
    kind: string;
    title: string;
    body: string;
    readAt: string | null;
    createdAt: string;
  }[];
  emailAccounts: UkBackendEmailAccount[];
  emailDrafts: UkBackendEmailDraft[];
  emailMessages: {
    id: string;
    provider: string;
    direction: string;
    providerMessageId: string;
    subject: string;
    snippet: string;
    sentAt: string | null;
    receivedAt: string | null;
    deliveryStatus: string;
    classification: string | null;
  }[];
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

export interface UkBackendFinancialResult {
  model: UkThreeYearModel;
  issues: string[];
  overrides: UkFinancialOverrides;
  sensitivity?: {
    assumptionId: string;
    label: string;
    variation: string;
    year2029RevenueDelta: number;
    year2029EbitdaDelta: number;
    year2029EndingCashDelta: number;
    fundingNeedDelta: number;
  }[];
  scenarioComparison?: {
    scenario: string;
    year2029Revenue: number;
    year2029Ebitda: number;
    year2029EndingCash: number;
    fundingNeed: number;
    projectedEbitdaBreakevenYear: number | null;
  }[];
}

export interface UkBackendWorkflowDetail {
  record: UkFounderWorkflowRecord;
  blockers: string[];
  completion: { completed: number; total: number; completedPct: number };
  readinessScore: number;
  readinessLevel: string;
  approvals: { id: string; approvalType: string; approvalText: string; createdAt: string }[];
  nextStatuses: string[];
}

export interface UkBackendAiHealth {
  status: 'OK' | 'BLOCKED' | 'ERROR';
  provider: string | null;
  model: string | null;
  latencyMs: number;
  detail: string;
  fallbackConfigured: boolean;
  configuration?: { configured: boolean; provider: string | null; model: string | null; fallbackConfigured: boolean };
}

export async function getUkBackendWorkspace(): Promise<UkBackendWorkspace> {
  const payload = await ukBackendRequest<{ workspace: UkBackendWorkspace }>('/api/uk/workspace');
  return payload.workspace;
}

export async function saveUkBackendFact(factId: string, value: string, source: string): Promise<FounderFact> {
  const payload = await ukBackendRequest<{ fact: FounderFact }>(`/api/uk/facts/${encodeURIComponent(factId)}`, {
    method: 'PUT',
    body: { value, source },
  });
  return payload.fact;
}

export async function verifyUkBackendFact(factId: string, note: string): Promise<FounderFact> {
  const payload = await ukBackendRequest<{ fact: FounderFact }>(
    `/api/uk/facts/${encodeURIComponent(factId)}/verify`,
    { method: 'POST', body: { note } }
  );
  return payload.fact;
}

export async function approveUkBackendFact(factId: string): Promise<FounderFact> {
  const payload = await ukBackendRequest<{ fact: FounderFact }>(
    `/api/uk/facts/${encodeURIComponent(factId)}/approve`,
    { method: 'POST', body: {} }
  );
  return payload.fact;
}

export async function uploadUkBackendDocument(
  factId: string,
  file: File
): Promise<{
  document: UkBackendDocument;
  extraction: { status: string; ocrUsed: boolean; classification: string; promptInjectionSignals: string[]; warnings: string[] };
  suggestions: UkBackendSuggestion[];
  factStatus: string;
  warnings: string[];
}> {
  const formData = new FormData();
  formData.append('factId', factId);
  formData.append('file', file);
  return ukBackendRequest('/api/uk/documents', { method: 'POST', formData, csrf: true });
}

export async function analyzeUkBackendDocument(documentId: string) {
  return ukBackendRequest<{
    status: string;
    provider: string | null;
    model: string | null;
    aiProviderStatus: string;
    promptVersion: string;
    suggestions: UkBackendSuggestion[];
    warnings: string[];
    note: string;
  }>(`/api/uk/documents/${encodeURIComponent(documentId)}/analyze`, {
    method: 'POST',
    body: {},
  });
}

export async function listUkBackendSuggestions(documentId?: string): Promise<UkBackendSuggestion[]> {
  const query = documentId ? `?documentId=${encodeURIComponent(documentId)}` : '';
  const payload = await ukBackendRequest<{ suggestions: UkBackendSuggestion[] }>(`/api/uk/suggestions${query}`);
  return payload.suggestions;
}

export async function reviewUkBackendSuggestion(
  suggestionId: string,
  decision: 'ACCEPT' | 'REJECT',
  options: { value?: string; source?: string } = {}
): Promise<{ suggestion: UkBackendSuggestion; factStatus: string | null }> {
  return ukBackendRequest(`/api/uk/suggestions/${encodeURIComponent(suggestionId)}/review`, {
    method: 'POST',
    body: { decision, value: options.value, source: options.source },
  });
}

export async function getUkBackendFinancialModel(scenario: UkFinancialScenario): Promise<UkBackendFinancialResult> {
  return ukBackendRequest(`/api/uk/financial-model?scenario=${scenario}`);
}

export async function saveUkBackendFinancialAssumptions(
  scenario: UkFinancialScenario,
  assumptions: Record<string, number>
): Promise<UkBackendFinancialResult> {
  return ukBackendRequest(`/api/uk/financial-model/${scenario}`, {
    method: 'PUT',
    body: { assumptions },
  });
}

export async function resetUkBackendFinancialScenario(scenario: UkFinancialScenario): Promise<UkBackendFinancialResult> {
  return ukBackendRequest(`/api/uk/financial-model/${scenario}/reset`, { method: 'POST', body: {} });
}

export async function analyzeUkBackendFinancialModel(scenario: UkFinancialScenario) {
  return ukBackendRequest<Record<string, unknown>>(`/api/uk/financial-model/${scenario}/analyze`, {
    method: 'POST',
    body: {},
  });
}

export async function updateUkBackendPlanSection(
  sectionNumber: number,
  input: {
    summary: string;
    paragraphs: string[];
    bullets: string[];
    evidenceLabel: 'VERIFIED' | 'PLANNED' | 'CONCEPT' | 'PROJECTED' | 'MISSING';
    evidenceRefs: string[];
    missingEvidence: string[];
    note?: string;
  }
): Promise<UkBackendBusinessPlanSection> {
  const payload = await ukBackendRequest<{ section: UkBackendBusinessPlanSection }>(
    `/api/uk/business-plan/${sectionNumber}`,
    { method: 'PUT', body: input }
  );
  return payload.section;
}

export async function assistUkBackendPlanSection(
  sectionNumber: number,
  instruction: string
): Promise<{
  status: string;
  saved: false;
  provider: string | null;
  model: string | null;
  draft: {
    summary: string;
    paragraphs: string[];
    bullets: string[];
    evidenceLabel: string;
    evidenceRefs: string[];
    missingEvidence: string[];
  } | null;
  message?: string;
  warnings?: string[];
}> {
  return ukBackendRequest(`/api/uk/business-plan/${sectionNumber}/assist`, {
    method: 'POST',
    body: { instruction },
  });
}

export async function createUkBackendWorkflow(opportunityId: string): Promise<UkBackendWorkflowDetail> {
  return ukBackendRequest('/api/uk/workflows', { method: 'POST', body: { opportunityId } });
}

export async function getUkBackendWorkflow(workflowId: string): Promise<UkBackendWorkflowDetail> {
  return ukBackendRequest(`/api/uk/workflows/${encodeURIComponent(workflowId)}`);
}

export async function approveUkBackendWorkflow(
  workflowId: string,
  approvalType: 'FOUNDER_REVIEW' | 'SUBMISSION',
  approvalText: string
): Promise<UkBackendWorkflowDetail> {
  return ukBackendRequest(`/api/uk/workflows/${encodeURIComponent(workflowId)}/approvals`, {
    method: 'POST',
    body: { approvalType, approvalText },
  });
}

export async function transitionUkBackendWorkflow(
  workflowId: string,
  input: {
    to: string;
    evidence: string[];
    officialConfirmationReference?: string;
    endorsementReference?: string;
    note?: string;
  }
): Promise<UkBackendWorkflowDetail> {
  return ukBackendRequest(`/api/uk/workflows/${encodeURIComponent(workflowId)}/transition`, {
    method: 'POST',
    body: input,
  });
}

export async function recommendUkBackendTasks(workflowId?: string): Promise<{ tasks: UkBackendTask[]; generated: number }> {
  return ukBackendRequest('/api/uk/tasks/recommend', {
    method: 'POST',
    body: workflowId ? { workflowId } : {},
  });
}

export async function updateUkBackendTask(
  taskId: string,
  status: 'OPEN' | 'DONE' | 'BLOCKED'
): Promise<UkBackendTask> {
  const payload = await ukBackendRequest<{ task: UkBackendTask }>(`/api/uk/tasks/${encodeURIComponent(taskId)}`, {
    method: 'PATCH',
    body: { status },
  });
  return payload.task;
}

export async function createUkBackendTask(input: {
  title: string;
  description?: string;
  category?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  dueAt?: string | null;
  workflowId?: string | null;
  evidenceRequired?: string | null;
}): Promise<UkBackendTask> {
  const payload = await ukBackendRequest<{ task: UkBackendTask }>('/api/uk/tasks', {
    method: 'POST',
    body: input,
  });
  return payload.task;
}

export async function getUkBackendEmailStatus(): Promise<UkBackendEmailStatus> {
  return ukBackendRequest('/api/uk-email/status');
}

export async function prepareUkBackendEmailDrafts(): Promise<{
  created: number;
  existing: number;
  total: number;
  drafts: UkBackendEmailDraft[];
}> {
  return ukBackendRequest('/api/uk-email/drafts/prepare', { method: 'POST', body: {} });
}

export async function listUkBackendEmailDrafts(): Promise<UkBackendEmailDraft[]> {
  const payload = await ukBackendRequest<{ drafts: UkBackendEmailDraft[] }>('/api/uk-email/drafts');
  return payload.drafts;
}

export async function updateUkBackendEmailDraft(
  draftId: string,
  subject: string,
  body: string
): Promise<UkBackendEmailDraft> {
  const payload = await ukBackendRequest<{ draft: UkBackendEmailDraft }>(
    `/api/uk-email/drafts/${encodeURIComponent(draftId)}`,
    { method: 'PUT', body: { subject, body } }
  );
  return payload.draft;
}

export async function approveUkBackendEmailDraft(
  draftId: string,
  approvalText: string
): Promise<UkBackendEmailDraft> {
  const payload = await ukBackendRequest<{ draft: UkBackendEmailDraft }>(
    `/api/uk-email/drafts/${encodeURIComponent(draftId)}/approve`,
    { method: 'POST', body: { approvedByFounder: true, approvalText } }
  );
  return payload.draft;
}

export async function syncUkBackendEmailDraft(draftId: string): Promise<UkBackendEmailDraft> {
  const payload = await ukBackendRequest<{ draft: UkBackendEmailDraft }>(
    `/api/uk-email/drafts/${encodeURIComponent(draftId)}/sync`,
    { method: 'POST', body: {} }
  );
  return payload.draft;
}

export async function sendUkBackendEmailDraft(draftId: string, accountId?: string): Promise<{
  status: string;
  messageId: string;
  threadId: string | null;
  deliveryConfirmed: false;
  providerResponse: string;
  draft: UkBackendEmailDraft;
}> {
  return ukBackendRequest(`/api/uk-email/drafts/${encodeURIComponent(draftId)}/send`, {
    method: 'POST',
    body: { approvedByFounder: true, ...(accountId ? { accountId } : {}) },
  });
}

export async function getUkBackendReplies(): Promise<UkBackendEmailMessage[]> {
  const payload = await ukBackendRequest<{ messages: UkBackendEmailMessage[] }>('/api/uk-email/replies');
  return payload.messages;
}

export async function syncUkBackendReplies(): Promise<{ synced: number; newReplies: number }> {
  return ukBackendRequest('/api/uk-email/replies/sync', { method: 'POST', body: {} });
}

export async function disconnectUkBackendEmail(accountId?: string): Promise<{ disconnected: number }> {
  return ukBackendRequest('/api/uk-email/disconnect', {
    method: 'POST',
    body: accountId ? { accountId } : {},
  });
}

export function ukBackendEmailOAuthStartUrl(
  provider: 'gmail' | 'outlook',
  redirectPath = '/'
): string {
  const config = resolveUkBackendConfig();
  const safeRedirect = redirectPath.startsWith('/') && !redirectPath.startsWith('//') ? redirectPath : '/';
  return `${config.baseUrl}/api/uk-email/oauth/${provider}/start?redirect=${encodeURIComponent(safeRedirect)}`;
}

export async function getUkBackendAiHealth(): Promise<UkBackendAiHealth> {
  try {
    return await ukBackendRequest('/api/uk/ai/health');
  } catch (error) {
    if (error instanceof UkBackendError && error.status === 503) {
      // Health endpoint uses 503 for a configured server whose AI provider is BLOCKED.
      return {
        status: 'BLOCKED',
        provider: null,
        model: null,
        latencyMs: 0,
        detail: error.message,
        fallbackConfigured: false,
      };
    }
    throw error;
  }
}

export async function analyzeUkBackendAi<T = Record<string, unknown>>(
  task: string,
  options: { opportunityId?: string; instruction?: string; workflowId?: string } = {}
): Promise<{
  status: string;
  task: string;
  saved: false;
  provider: string | null;
  model: string | null;
  promptVersion?: string;
  analysis?: T;
  deterministic?: unknown;
  message?: string;
  warnings?: string[];
}> {
  return ukBackendRequest('/api/uk/ai/analyze', {
    method: 'POST',
    body: { task, ...options },
  });
}

export async function downloadUkBackendFile(path: string, fallbackFileName: string): Promise<void> {
  const config = resolveUkBackendConfig();
  if (!config.enabled) throw new UkBackendError(0, 'BACKEND_NOT_CONFIGURED', config.reason);
  const response = await fetch(endpoint(path), {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: '*/*' },
  });
  if (!response.ok) {
    const payload = await readPayload(response) as { message?: string; error?: string };
    throw new UkBackendError(response.status, payload?.error ?? `HTTP_${response.status}`, payload?.message ?? 'Download failed.');
  }
  const blob = await response.blob();
  const disposition = response.headers.get('content-disposition') ?? '';
  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  const plainMatch = disposition.match(/filename="?([^";]+)"?/i);
  const fileName = utf8Match
    ? decodeURIComponent(utf8Match[1])
    : plainMatch
      ? plainMatch[1]
      : fallbackFileName;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function describeUkBackendError(error: unknown): string {
  if (error instanceof UkBackendError) {
    if (error.status === 0) return error.message;
    return `${error.message}${error.code ? ` (${error.code})` : ''}`;
  }
  return error instanceof Error ? error.message : String(error);
}
