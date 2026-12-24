import type { UkOutreachDraft } from '../data/ukOpportunities';

export type UkEmailProviderId = 'gmail' | 'outlook';

export type UkReplyClassification =
  | 'positive_interest'
  | 'request_for_documents'
  | 'eligibility_question'
  | 'fee_or_deadline_response'
  | 'not_eligible_or_decline'
  | 'auto_reply_or_out_of_office'
  | 'unsubscribe'
  | 'requires_human_review';

export interface UkEmailProviderDefinition {
  id: UkEmailProviderId;
  label: string;
  oauthAuthorizeUrl: string;
  scopes: string[];
  requiredServerEnv: string[];
  requiredRedirectUri: string;
  supportsInboundReplies: boolean;
  supportsDeliveryWebhooks: boolean;
  note: string;
}

export interface UkEmailIntegrationStatus {
  status: 'BLOCKED' | 'CONFIGURED_NOT_VERIFIED';
  baseUrl: string | null;
  providers: UkEmailProviderDefinition[];
  missingConfiguration: string[];
  emailsPrepared: number;
  emailsSent: 0;
  repliesReceived: 0;
  note: string;
}

export interface UkEmailSendRequest {
  opportunityId: string;
  to: string;
  subject: string;
  body: string;
  attachments: string[];
  idempotencyKey: string;
  approvedByFounder: true;
}

export interface UkEmailSendResult {
  status: 'DELIVERED_CONFIRMED' | 'SENT_NOT_CONFIRMED' | 'BLOCKED';
  messageId?: string;
  deliveryConfirmed: boolean;
  providerResponse: string;
}

export interface UkReplyAnalysis {
  classification: UkReplyClassification;
  confidence: 'High' | 'Medium' | 'Low';
  extractedRequests: string[];
  detectedDeadlines: string[];
  suggestedNextAction: string;
  replyIsActual: boolean;
  evidenceNote: string;
}

export const UK_EMAIL_PROVIDERS: UkEmailProviderDefinition[] = [
  {
    id: 'gmail',
    label: 'Gmail / Google Workspace',
    oauthAuthorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    scopes: [
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/gmail.compose',
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/userinfo.email',
    ],
    requiredServerEnv: [
      'GOOGLE_OAUTH_CLIENT_ID',
      'GOOGLE_OAUTH_CLIENT_SECRET',
      'GOOGLE_OAUTH_REDIRECT_URI',
      'UK_EMAIL_TOKEN_ENCRYPTION_KEY',
      'GMAIL_PUBLISHED_PUBSUB_TOPIC_OR_WEBHOOK_URL',
    ],
    requiredRedirectUri: '/api/uk-email/oauth/gmail/callback',
    supportsInboundReplies: true,
    supportsDeliveryWebhooks: true,
    note: 'Requires server-side OAuth flow; tokens must be encrypted at rest and never sent to the frontend. Gmail API push notifications or periodic read tracking are required for replies.',
  },
  {
    id: 'outlook',
    label: 'Microsoft Outlook / Microsoft 365',
    oauthAuthorizeUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    scopes: [
      'offline_access',
      'https://graph.microsoft.com/Mail.Send',
      'https://graph.microsoft.com/Mail.ReadWrite',
      'https://graph.microsoft.com/User.Read',
    ],
    requiredServerEnv: [
      'MICROSOFT_OAUTH_CLIENT_ID',
      'MICROSOFT_OAUTH_CLIENT_SECRET',
      'MICROSOFT_OAUTH_REDIRECT_URI',
      'UK_EMAIL_TOKEN_ENCRYPTION_KEY',
      'OUTLOOK_WEBHOOK_URL',
    ],
    requiredRedirectUri: '/api/uk-email/oauth/outlook/callback',
    supportsInboundReplies: true,
    supportsDeliveryWebhooks: true,
    note: 'Requires Microsoft Graph application permissions/consent and server-side token storage. Change-notification subscriptions and clientState validation are required for replies.',
  },
];

export const UK_EMAIL_REQUIRED_ENDPOINTS = [
  'GET /api/uk-email/status',
  'GET /api/uk-email/oauth/gmail/start',
  'GET /api/uk-email/oauth/gmail/callback',
  'GET /api/uk-email/oauth/outlook/start',
  'GET /api/uk-email/oauth/outlook/callback',
  'POST /api/uk-email/send',
  'GET /api/uk-email/replies',
  'POST /api/uk-email/webhooks/gmail',
  'POST /api/uk-email/webhooks/outlook',
  'POST /api/uk-email/disconnect',
];

export function readUkEmailIntegrationStatus(
  env: Record<string, string | undefined> = (import.meta.env ?? {}) as Record<string, string | undefined>
): UkEmailIntegrationStatus {
  const baseUrl = env.VITE_UK_EMAIL_API_BASE?.trim() || null;
  const missingConfiguration = [
    ...(baseUrl ? [] : ['VITE_UK_EMAIL_API_BASE (server API base URL)']),
    'GOOGLE_OAUTH_CLIENT_ID',
    'GOOGLE_OAUTH_CLIENT_SECRET',
    'GOOGLE_OAUTH_REDIRECT_URI',
    'MICROSOFT_OAUTH_CLIENT_ID',
    'MICROSOFT_OAUTH_CLIENT_SECRET',
    'MICROSOFT_OAUTH_REDIRECT_URI',
    'UK_EMAIL_TOKEN_ENCRYPTION_KEY',
    'verified sender mailbox/domain (SPF/DKIM/DMARC)',
    'webhook/public callback URLs',
  ];
  return {
    status: baseUrl ? 'CONFIGURED_NOT_VERIFIED' : 'BLOCKED',
    baseUrl,
    providers: UK_EMAIL_PROVIDERS,
    missingConfiguration,
    emailsPrepared: 0,
    emailsSent: 0,
    repliesReceived: 0,
    note: baseUrl
      ? 'Server endpoint configured in public configuration, but OAuth connection and sender ownership are not verified until /api/uk-email/status confirms them. No email is reported sent until the provider confirms.'
      : 'BLOCKED — no server-side email API base URL, OAuth credentials, encrypted token store or monitored mailbox are configured. No email has been sent.',
  };
}

export function validateUkEmailSendApproval(input: {
  draft: UkOutreachDraft;
  approvedByFounder: boolean;
  integration: UkEmailIntegrationStatus;
}): string[] {
  const issues: string[] = [];
  if (!input.approvedByFounder) issues.push('Explicit founder approval is required before sending.');
  if (input.draft.status !== 'EMAIL_PREPARED') issues.push('Only prepared drafts can be sent.');
  if (!input.draft.recipientVerified) {
    issues.push('Recipient email is not verified; confirm official contact or use contact form.');
  }
  if (input.integration.status === 'BLOCKED' || !input.integration.baseUrl) {
    issues.push('Email provider integration is blocked: connect Gmail/Outlook OAuth and server endpoint first.');
  }
  if (input.draft.sentAt !== null) issues.push('Draft already has a sent timestamp; prevent duplicate send.');
  if (!input.draft.body.includes('AIGAMERIA') || !input.draft.subject.includes('AIGAMERIA')) {
    issues.push('Draft is missing AIGAMERIA personalization.');
  }
  return issues;
}

export function buildUkEmailSendRequest(draft: UkOutreachDraft): UkEmailSendRequest {
  return {
    opportunityId: draft.opportunityId,
    to: draft.to,
    subject: draft.subject,
    body: draft.body,
    attachments: draft.attachments,
    idempotencyKey: `${draft.opportunityId}:${draft.preparedAt}:${draft.subject}`,
    approvedByFounder: true,
  };
}

export async function sendApprovedUkEmail(
  draft: UkOutreachDraft,
  options: {
    approvedByFounder: boolean;
    integration: UkEmailIntegrationStatus;
    fetchImpl?: typeof fetch;
  }
): Promise<UkEmailSendResult> {
  const issues = validateUkEmailSendApproval({
    draft,
    approvedByFounder: options.approvedByFounder,
    integration: options.integration,
  });
  if (issues.length > 0 || !options.integration.baseUrl) {
    return {
      status: 'BLOCKED',
      deliveryConfirmed: false,
      providerResponse: issues.join(' '),
    };
  }
  const fetchImpl = options.fetchImpl ?? fetch;
  const response = await fetchImpl(`${options.integration.baseUrl}/api/uk-email/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildUkEmailSendRequest(draft)),
  });
  if (!response.ok) {
    return {
      status: 'BLOCKED',
      deliveryConfirmed: false,
      providerResponse: `Provider HTTP ${response.status}`,
    };
  }
  const payload = (await response.json()) as {
    messageId?: string;
    deliveryConfirmed?: boolean;
    providerResponse?: string;
  };
  return {
    status: payload.deliveryConfirmed ? 'DELIVERED_CONFIRMED' : 'SENT_NOT_CONFIRMED',
    messageId: payload.messageId,
    deliveryConfirmed: Boolean(payload.deliveryConfirmed),
    providerResponse: payload.providerResponse ?? 'Provider accepted request; delivery not confirmed.',
  };
}

export function scheduleUkFollowUp(sentAt: string, followUpAfterDays = 7): string {
  const date = new Date(sentAt);
  if (Number.isNaN(date.getTime())) throw new Error('A valid sent timestamp is required for follow-up scheduling');
  date.setUTCDate(date.getUTCDate() + Math.max(1, followUpAfterDays));
  return date.toISOString();
}

export function classifyUkReply(subject: string, body: string): UkReplyAnalysis {
  const text = `${subject}\n${body}`.toLowerCase();
  const isAuto =
    /automatic reply|auto-reply|out of office|out-of-office|vacation|on leave/.test(text) ||
    /do not reply|noreply|no-reply/.test(text);
  const isUnsubscribe = /unsubscribe|opt out|remove me/.test(text);
  const isDecline =
    /not eligible|unfortunately|not able to|unable to support|cannot accept|not a fit|decline|declined|not currently eligible/.test(
      text
    );
  const asksDocuments =
    /send (us |your )?(the )?(business plan|financial|documents|passport|cv)|upload|provide .*documents|document checklist|submit .*documents|application pack/.test(
      text
    );
  const asksFeeDeadline = /fee|cost|deadline|timeline|timeline|when|closing date|application window|invoice|vat/.test(text);
  const asksEligibility = /eligib|eligible|can we accept|can i apply|remote|internationally|founder|criteria|innovation|viability|scalabil/.test(text);
  const positive = /interested|happy to|welcome|eligible to apply|please apply|schedule|call|meeting|consider/.test(text);

  let classification: UkReplyClassification = 'requires_human_review';
  let confidence: UkReplyAnalysis['confidence'] = 'Low';
  if (isAuto) {
    classification = 'auto_reply_or_out_of_office';
    confidence = 'High';
  } else if (isUnsubscribe) {
    classification = 'unsubscribe';
    confidence = 'High';
  } else if (isDecline) {
    classification = 'not_eligible_or_decline';
    confidence = 'Medium';
  } else if (asksDocuments) {
    classification = 'request_for_documents';
    confidence = 'High';
  } else if (asksFeeDeadline) {
    classification = 'fee_or_deadline_response';
    confidence = 'Medium';
  } else if (asksEligibility) {
    classification = 'eligibility_question';
    confidence = 'Medium';
  } else if (positive) {
    classification = 'positive_interest';
    confidence = 'Medium';
  }

  const extractedRequests = [
    ...(asksDocuments ? ['Request for documents/application pack'] : []),
    ...(asksEligibility ? ['Eligibility/remote-application question'] : []),
    ...(asksFeeDeadline ? ['Fee/deadline/timeline information provided'] : []),
    ...(positive ? ['Positive interest / next step suggested'] : []),
  ];
  const deadlineMatches = [...body.matchAll(/\b(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|\d{4}-\d{2}-\d{2})\b/gi)]
    .map((match) => match[0]);
  return {
    classification,
    confidence,
    extractedRequests: extractedRequests.length ? extractedRequests : ['No concrete request detected; review manually.'],
    detectedDeadlines: deadlineMatches.slice(0, 8),
    suggestedNextAction:
      classification === 'request_for_documents'
        ? 'Prepare requested documents and founder-review reply before sending.'
        : classification === 'not_eligible_or_decline'
          ? 'Record decline evidence and review alternative opportunity or remediation path.'
          : classification === 'auto_reply_or_out_of_office'
            ? 'Keep original follow-up schedule; do not count as a human reply.'
            : 'Review reply manually and prepare a founder-approved response.',
    replyIsActual: !isAuto,
    evidenceNote: 'Local rule-based classification only; no mailbox connection exists, so this is not evidence of a received reply.',
  };
}

export function loadUkEmailDraftHistory(): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem('aigameria.uk-email-history.v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function saveUkEmailDraftHistory(events: string[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem('aigameria.uk-email-history.v1', JSON.stringify(events));
}

export function appendUkEmailHistory(event: string): string[] {
  const events = [...loadUkEmailDraftHistory(), event];
  saveUkEmailDraftHistory(events);
  return events;
}
