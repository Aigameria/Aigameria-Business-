import {
  AIGAMERIA_DOSSIER_ARTIFACTS,
  UK_MISSING_DOCUMENT_CHECKLIST,
  UK_OPPORTUNITIES,
  UK_VERIFICATION_DATE,
  assessUkOpportunity,
  buildUkOutreachDraft,
  type UkOpportunity,
} from '../data/ukOpportunities';
import { getEconomicImpactSummary } from '../data/economicImpactEvidence';
import { runAllScenarios } from '../model/financialModel';

export type UkApplicationStatus =
  | 'DISCOVERED'
  | 'REQUIREMENTS_VERIFIED'
  | 'ELIGIBILITY_ASSESSED'
  | 'QUALIFIED'
  | 'EMAIL_PREPARED'
  | 'AWAITING_EMAIL_APPROVAL'
  | 'EMAIL_SENT'
  | 'RESPONSE_RECEIVED'
  | 'DOCUMENTS_REQUIRED'
  | 'APPLICATION_PREPARED'
  | 'AWAITING_SUBMISSION_APPROVAL'
  | 'SUBMITTED'
  | 'INTERVIEW'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'FOLLOW_UP_REQUIRED';

export interface UkApplicationAnswer {
  field: string;
  value: string;
  source: string;
}

export interface UkApplicationMappedDocument {
  artifactId: string;
  label: string;
  status: string;
  note: string;
}

export interface UkApplicationAuditEvent {
  at: string;
  actor: string;
  event: string;
  note: string;
}

export interface UkApplicationRecord {
  id: string;
  opportunityId: string;
  programName: string;
  status: UkApplicationStatus;
  preparedAt: string;
  approvalRequestedAt: string | null;
  submittedAt: string | null;
  confirmationNumber: string | null;
  portalSubmissionConfirmed: boolean;
  preparedAnswers: UkApplicationAnswer[];
  mappedDocuments: UkApplicationMappedDocument[];
  missingDocuments: string[];
  missingFacts: string[];
  validationIssues: string[];
  outreachStatus: 'EMAIL_PREPARED';
  outreachSubject: string;
  auditTrail: UkApplicationAuditEvent[];
  disclaimer: string;
}

export const UK_APPLICATIONS_STORAGE_KEY = 'aigameria.uk-applications.v1';

const findOpportunity = (opportunityId: string): UkOpportunity => {
  const opportunity = UK_OPPORTUNITIES.find((item) => item.id === opportunityId);
  if (!opportunity) throw new Error(`Unknown UK opportunity: ${opportunityId}`);
  return opportunity;
};

const FOUNDER_FACTS_MISSING = [
  'Founder legal name — not supplied in Milestone 3 dossier; do not invent.',
  'Date of birth — not supplied.',
  'Nationality and country of residence — not supplied.',
  'Passport/identity and proof of address — not supplied.',
  'English language evidence — not supplied.',
  'Founder CV/education/employment evidence — not supplied.',
  'Personal bank statements and maintenance funds evidence — not supplied.',
  'Full-time founder commitment and named team/employees — not supplied.',
];

const validatePreparedAnswers = (answers: UkApplicationAnswer[]): string[] => {
  const issues: string[] = [];
  const requiredFields = [
    'ventureName',
    'ventureStage',
    'productAndInnovationSummary',
    'ukMarketPlan',
    'financialSummary',
    'fundingRequest',
    'evidenceAvailable',
    'founderFactsStatus',
    'programmeFit',
  ];
  for (const field of requiredFields) {
    const answer = answers.find((item) => item.field === field);
    if (!answer || answer.value.trim().length < 5) issues.push(`Missing prepared answer: ${field}`);
  }
  for (const answer of answers) {
    if (!answer.source.includes('Milestone 3') && !answer.source.includes('Not supplied') && !answer.source.includes('official')) {
      issues.push(`Answer ${answer.field} has no traceable source.`);
    }
  }
  return issues;
};

export function prepareUkApplication(
  opportunityId: string,
  now: string = UK_VERIFICATION_DATE,
  actor = 'Local user'
): UkApplicationRecord {
  const opportunity = findOpportunity(opportunityId);
  const assessment = assessUkOpportunity(opportunity);
  const base = runAllScenarios().base;
  const y5 = base.annual[4];
  const y11 = base.annual[10];
  const economic = getEconomicImpactSummary();
  const draft = buildUkOutreachDraft(opportunity);

  const preparedAnswers: UkApplicationAnswer[] = [
    {
      field: 'ventureName',
      value: 'AIGAMERIA',
      source: 'Milestone 3 approved dossier baseline 1768bc0',
    },
    {
      field: 'ventureStage',
      value:
        'Pre-launch. Approved dossier labels 7 product pillars PLANNED and 5 CONCEPT; 0 live-verified. No actual users, revenue, employees, signed partners, funding or registered IP are verified.',
      source: 'Milestone 3 submission dossier product evidence status; Economic Impact Evidence Register',
    },
    {
      field: 'productAndInnovationSummary',
      value:
        'Cross-platform gaming intelligence layer combining Gamer Intelligence Identity, Personal AI, AI Coach, Connected Network, Arena, Console Intelligence, HTML5 Archive, Game Sub, Economy OS, Creator Economy, Developer/B2B Infrastructure and long-term Global Intelligence Infrastructure. Innovation is documented as a target architecture; no production repository, benchmark or independent technical validation is verified.',
      source: 'Milestone 3 business plan chapters 7–11 and technical evidence labels',
    },
    {
      field: 'ukMarketPlan',
      value:
        'Planned UK entry through the Innovator Founder route and/or a UK entity; no UK incorporation, UK employees, UK customers or UK revenue are verified. A UK company, registered address, UK tax/IP advice and market-validation evidence remain missing.',
      source: 'Milestone 3 UK visa profile and Missing Information Register; not supplied facts marked',
    },
    {
      field: 'financialSummary',
      value: `Base Case projections from the preserved financial model: USD ${Math.round(y5.recognizedRevenue).toLocaleString('en-US')} recognized revenue in 2031 and USD ${Math.round(y11.recognizedRevenue).toLocaleString('en-US')} in 2037. These are projections, not actual results. Recognized revenue, Exit ARR, bookings and cash receipts remain separate. Economic Impact Evidence Register: ${economic.totalItems} items across ${economic.coveredCategories} categories; actual verified contribution is ${economic.actualVerifiedContributionCount}.`,
      source: 'Milestone 3 financial model and Economic Impact Evidence Register',
    },
    {
      field: 'fundingRequest',
      value:
        'A proposed £250,000 milestone-gated investment ask; instrument, valuation, equity and repayment terms are not fixed. The amount is not committed or received. USD and GBP are kept separate; no exchange-rate conversion is assumed.',
      source: 'Milestone 3 submission chapter 20; proposal only',
    },
    {
      field: 'evidenceAvailable',
      value:
        'Approved Milestone 3 package: 22-chapter standalone offline HTML dossier; six official-source visa profiles; financial model 2027–2037; 30-item Economic Impact Evidence Register across 12 categories; 10 PDFs; evidence index; references; missing-information register; deterministic offline ZIP package with SHA-256 manifest.',
      source: 'Milestone 3 approved dossier artifacts and manifest counts',
    },
    {
      field: 'founderFactsStatus',
      value:
        'Founder legal name, date of birth, nationality, residence, passport/ID, English evidence, CV, personal maintenance funds and full-time commitment are not supplied in the dossier. Do not invent personal information; these remain to be provided by the founder.',
      source: 'Milestone 3 Missing Information Register; Not supplied',
    },
    {
      field: 'programmeFit',
      value: `${opportunity.programName} — assessed as ${assessment.eligibility}. ${assessment.rationale}`,
      source: 'Official source record and Milestone 3 eligibility assessment',
    },
  ];

  const validationIssues = [
    ...validatePreparedAnswers(preparedAnswers),
    ...assessment.missingDocuments.map((item) => `Missing opportunity requirement: ${item}`),
    ...assessment.evidenceMissing.map((item) => `Missing evidence: ${item}`),
  ];

  return {
    id: `UK-APP-${opportunity.id}`,
    opportunityId: opportunity.id,
    programName: opportunity.programName,
    status: 'APPLICATION_PREPARED',
    preparedAt: now,
    approvalRequestedAt: null,
    submittedAt: null,
    confirmationNumber: null,
    portalSubmissionConfirmed: false,
    preparedAnswers,
    mappedDocuments: AIGAMERIA_DOSSIER_ARTIFACTS.map((artifact) => ({
      artifactId: artifact.id,
      label: artifact.label,
      status: artifact.status,
      note: artifact.evidenceNote,
    })),
    missingDocuments: assessment.missingDocuments,
    missingFacts: FOUNDER_FACTS_MISSING,
    validationIssues,
    outreachStatus: 'EMAIL_PREPARED',
    outreachSubject: draft.subject,
    auditTrail: [
      {
        at: now,
        actor,
        event: 'APPLICATION_PREPARED',
        note: `Prepared for ${opportunity.programName}; nothing submitted to any official portal.`,
      },
    ],
    disclaimer:
      'Prepared only. No application has been submitted. Opening the official portal, signing declarations or submitting financial/legal representations requires explicit founder approval. Personal facts are not invented. Missing documents and facts remain listed.',
  };
}

export function validateUkApplicationRecord(record: UkApplicationRecord): string[] {
  const issues: string[] = [];
  if (!record.opportunityId) issues.push('Application opportunityId is missing');
  if (!record.programName) issues.push('Application programme name is missing');
  if (!record.preparedAt) issues.push('Application preparedAt is missing');
  if (record.preparedAnswers.length === 0) issues.push('Application prepared answers are empty');
  issues.push(...validatePreparedAnswers(record.preparedAnswers));
  if (record.mappedDocuments.length === 0) issues.push('No Milestone 3 documents are mapped');
  if (record.missingDocuments.length === 0) issues.push('Missing documents must be explicitly listed');
  if (record.missingFacts.length === 0) issues.push('Missing founder facts must be explicitly listed');
  if (record.status === 'APPLICATION_PREPARED') {
    if (record.submittedAt !== null || record.confirmationNumber !== null) {
      issues.push('APPLICATION_PREPARED cannot have submission confirmation');
    }
  }
  if (record.status === 'AWAITING_SUBMISSION_APPROVAL' && !record.approvalRequestedAt) {
    issues.push('AWAITING_SUBMISSION_APPROVAL requires approvalRequestedAt');
  }
  if (record.status === 'SUBMITTED') {
    if (!record.submittedAt) issues.push('SUBMITTED requires submittedAt');
    if (!record.confirmationNumber) issues.push('SUBMITTED requires an official portal confirmation number');
    if (!record.portalSubmissionConfirmed) issues.push('SUBMITTED requires portalSubmissionConfirmed=true');
    if (!record.approvalRequestedAt) issues.push('SUBMITTED requires prior approval request');
  }
  if (record.portalSubmissionConfirmed && record.status !== 'SUBMITTED' && record.status !== 'INTERVIEW' && record.status !== 'ACCEPTED' && record.status !== 'REJECTED') {
    issues.push('Portal confirmation is only valid after SUBMITTED status');
  }
  if (!record.auditTrail.some((event) => event.event === record.status)) {
    issues.push(`Audit trail does not record current status ${record.status}`);
  }
  return issues;
}

export function requestUkSubmissionApproval(
  record: UkApplicationRecord,
  now: string = new Date().toISOString(),
  actor = 'Founder'
): UkApplicationRecord {
  if (record.status !== 'APPLICATION_PREPARED') {
    throw new Error(`Cannot request approval from status ${record.status}`);
  }
  return {
    ...record,
    status: 'AWAITING_SUBMISSION_APPROVAL',
    approvalRequestedAt: now,
    auditTrail: [
      ...record.auditTrail,
      {
        at: now,
        actor,
        event: 'AWAITING_SUBMISSION_APPROVAL',
        note: 'Application prepared and awaiting explicit founder approval before any portal submission.',
      },
    ],
  };
}

export function recordUkPortalSubmission(
  record: UkApplicationRecord,
  confirmationNumber: string,
  approved: boolean,
  now: string = new Date().toISOString(),
  actor = 'Founder'
): UkApplicationRecord {
  if (record.status !== 'AWAITING_SUBMISSION_APPROVAL') {
    throw new Error(`Submission requires AWAITING_SUBMISSION_APPROVAL status; current status is ${record.status}`);
  }
  if (!approved) throw new Error('Explicit founder approval is required before recording a submission');
  const trimmed = confirmationNumber.trim();
  if (trimmed.length < 3) {
    throw new Error('An official portal confirmation number is required to record SUBMITTED status');
  }
  return {
    ...record,
    status: 'SUBMITTED',
    submittedAt: now,
    confirmationNumber: trimmed,
    portalSubmissionConfirmed: true,
    auditTrail: [
      ...record.auditTrail,
      {
        at: now,
        actor,
        event: 'SUBMITTED',
        note: `Official portal confirmation recorded by founder: ${trimmed}. No automation submitted the application.`,
      },
    ],
  };
}

export function loadUkApplicationRecords(): UkApplicationRecord[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(UK_APPLICATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UkApplicationRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveUkApplicationRecords(records: UkApplicationRecord[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(UK_APPLICATIONS_STORAGE_KEY, JSON.stringify(records));
}

export function upsertUkApplicationRecord(record: UkApplicationRecord): UkApplicationRecord[] {
  const existing = loadUkApplicationRecords();
  const next = [record, ...existing.filter((item) => item.opportunityId !== record.opportunityId)];
  saveUkApplicationRecords(next);
  return next;
}

export function getUkApplicationPipelineCounts(records: UkApplicationRecord[]) {
  return {
    prepared: records.filter((record) => record.status !== 'SUBMITTED').length,
    awaitingApproval: records.filter((record) => record.status === 'AWAITING_SUBMISSION_APPROVAL').length,
    submitted: records.filter((record) => record.status === 'SUBMITTED').length,
    accepted: records.filter((record) => record.status === 'ACCEPTED').length,
  };
}

export const UK_APPLICATION_PIPELINE_STATUSES: UkApplicationStatus[] = [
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

export const UK_MISSING_CHECKLIST_COUNT = UK_MISSING_DOCUMENT_CHECKLIST.length;
