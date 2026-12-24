export type FounderFactStatus =
  | 'UNKNOWN'
  | 'USER_PROVIDED'
  | 'DOCUMENT_UPLOADED'
  | 'VERIFIED'
  | 'APPROVED';

export type FounderFactCategory =
  | 'Identity & immigration'
  | 'Education & experience'
  | 'Company & ownership'
  | 'Funding & finance'
  | 'Traction & commercial'
  | 'Innovation & technology'
  | 'Market & strategy'
  | 'Founder role';

export interface FounderFactDocument {
  id: string;
  fieldId: string;
  fileName: string;
  mediaType: string;
  size: number;
  lastModified: number;
  uploadedAt: string;
  sha256: string | null;
  note: string;
}

export interface FounderFact {
  id: string;
  category: FounderFactCategory;
  label: string;
  description: string;
  requiredFor: string[];
  status: FounderFactStatus;
  value: string;
  source: string;
  verifiedBy: string;
  verificationNote: string;
  documentIds: string[];
  lastUpdated: string | null;
  approvalStatus: 'NOT_APPROVED' | 'APPROVED';
  approvedAt: string | null;
  approvedBy: string | null;
}

export interface FounderFactPack {
  version: 1;
  updatedAt: string;
  facts: FounderFact[];
  documents: FounderFactDocument[];
}

export interface FounderFactProgress {
  total: number;
  unknown: number;
  userProvided: number;
  documentUploaded: number;
  verified: number;
  approved: number;
  documentCount: number;
  providedPct: number;
  verifiedPct: number;
  approvedPct: number;
  missingFieldIds: string[];
  needsApprovalFieldIds: string[];
}

export const FOUNDER_FACTS_STORAGE_KEY = 'aigameria.uk-founder-facts.v1';
export const FOUNDER_FACT_PACK_VERSION = 1;

export const FOUNDER_FACT_DEFINITIONS: {
  id: string;
  category: FounderFactCategory;
  label: string;
  description: string;
  requiredFor: string[];
}[] = [
  {
    id: 'founder-identity-nationality',
    category: 'Identity & immigration',
    label: 'Founder identity and nationality',
    description: 'Full legal name, date of birth, nationality and country of residence. Not supplied in the Milestone 3 dossier.',
    requiredFor: ['Innovator Founder visa', 'Endorsing-body application', 'Spreadsheet and eligibility checks'],
  },
  {
    id: 'residence-immigration-status',
    category: 'Identity & immigration',
    label: 'Current country of residence and immigration status',
    description: 'Where the founder currently lives and any current visa, residence permit or immigration status.',
    requiredFor: ['Innovator Founder visa', 'Remote application eligibility', 'Skilled Worker alternative'],
  },
  {
    id: 'passport-identity-documents',
    category: 'Identity & immigration',
    label: 'Passport and identity document status',
    description: 'Passport validity, travel document details and second identity document / proof of address status. Do not paste full passport numbers into public reports.',
    requiredFor: ['Innovator Founder visa', 'UKES document checklist', 'Envestors AML/KYC'],
  },
  {
    id: 'english-language-evidence',
    category: 'Identity & immigration',
    label: 'English-language qualification and evidence',
    description: 'Approved B2 SELT result, accepted UK degree/qualification, Ecctis assessment or nationality exemption evidence.',
    requiredFor: ['Innovator Founder visa', 'Skilled Worker alternative'],
  },
  {
    id: 'educational-background',
    category: 'Education & experience',
    label: 'Educational background',
    description: 'Degrees, institutions, dates and any Ecctis/equivalence evidence.',
    requiredFor: ['High Potential Individual visa', 'Founder CV', 'Endorsing-body credibility assessment'],
  },
  {
    id: 'professional-experience-cv',
    category: 'Education & experience',
    label: 'Professional experience and founder CV',
    description: 'Current CV, employment history, relevant skills and evidence the founder can deliver the plan.',
    requiredFor: ['UKES', 'Innovator International', 'Envestors', 'Accelerator applications'],
  },
  {
    id: 'company-ownership-incorporation',
    category: 'Company & ownership',
    label: 'Company ownership and incorporation status',
    description: 'Whether AIGAMERIA is incorporated, jurisdiction, registration number and ownership structure. No incorporation is verified in Milestone 3.',
    requiredFor: ['Innovator Founder visa', 'UK business establishment', 'UK Games Fund'],
  },
  {
    id: 'shareholders-company-structure',
    category: 'Company & ownership',
    label: 'Existing shareholders and company structure',
    description: 'Shareholders, cap table, directors, share classes and founder/co-founder split. Do not invent any ownership percentages.',
    requiredFor: ['Innovator Founder visa', 'Endorsing-body due diligence', 'Funding evidence'],
  },
  {
    id: 'funding-sources-available-capital',
    category: 'Funding & finance',
    label: 'Funding sources and available capital',
    description: 'Actual available capital, committed sources and funding gaps. The £250,000 proposal is not committed or received.',
    requiredFor: ['Innovator Founder visa', 'Envestors 3-year capital evidence', 'Business plan'],
  },
  {
    id: 'maintenance-funds-evidence',
    category: 'Funding & finance',
    label: 'Personal maintenance-fund evidence',
    description: 'Bank evidence of at least £1,270 held for 28 consecutive days where required, with source and date.',
    requiredFor: ['Innovator Founder visa', 'High Potential Individual visa'],
  },
  {
    id: 'existing-business-revenue',
    category: 'Funding & finance',
    label: 'Existing business revenue',
    description: 'Actual revenue received to date. If none, state zero/unknown explicitly; do not use model projections as actual revenue.',
    requiredFor: ['GEP criteria', 'Financial model discipline', 'Business plan'],
  },
  {
    id: 'users-verified-traction',
    category: 'Traction & commercial',
    label: 'Existing users and verified traction',
    description: 'Actual users, waitlist, pilots, retention or engagement evidence. Milestone 3 labels 7 pillars PLANNED, 5 CONCEPT and 0 live-verified.',
    requiredFor: ['Innovator Founder viability', 'Accelerator applications', 'GEP growth evidence'],
  },
  {
    id: 'partnerships-contracts-lois',
    category: 'Traction & commercial',
    label: 'Partnerships, contracts and letters of intent',
    description: 'Signed partnerships, LOIs, pilot agreements or none. Do not claim signed partners without documents.',
    requiredFor: ['Innovator Founder viability', 'Market validation', 'UK Games Fund'],
  },
  {
    id: 'intellectual-property-ownership',
    category: 'Innovation & technology',
    label: 'Intellectual property ownership',
    description: 'IP assignments, patents, trademarks, copyright ownership and strategy. No registered IP is verified in Milestone 3.',
    requiredFor: ['Innovator Founder innovation', 'UKES IP criteria', 'GEP registered IP criterion'],
  },
  {
    id: 'research-development-evidence',
    category: 'Innovation & technology',
    label: 'Research and development evidence',
    description: 'R&D activities, spend, technical experiments, benchmarks and documentation.',
    requiredFor: ['Innovator Founder innovation', 'UKES R&D criteria', 'Technical due diligence'],
  },
  {
    id: 'technology-readiness-level',
    category: 'Innovation & technology',
    label: 'Technology readiness level',
    description: 'TRL assessment with evidence. Explain what exists versus what is planned; do not claim a TRL without evidence.',
    requiredFor: ['UKES TRL criteria', 'Innovator Founder innovation', 'Accelerator applications'],
  },
  {
    id: 'product-development-stage',
    category: 'Innovation & technology',
    label: 'Product development stage',
    description: 'Actual product state: prototype, MVP, beta, live or concept. Milestone 3 states 0 live-verified; confirm current reality.',
    requiredFor: ['Innovator Founder viability', 'Accelerator applications', 'UK Games Fund prototype'],
  },
  {
    id: 'market-validation',
    category: 'Market & strategy',
    label: 'Market validation',
    description: 'Customer interviews, feedback, waitlists, pre-orders or pilot results supporting demand.',
    requiredFor: ['Innovator Founder viability', 'UKES viability criteria', 'Business plan'],
  },
  {
    id: 'competitor-analysis',
    category: 'Market & strategy',
    label: 'Competitor analysis',
    description: 'Verified competitor landscape and USP/differentiation evidence; no unsupported market-leadership claims.',
    requiredFor: ['Innovator Founder innovation', 'Business plan', 'Endorsing-body assessment'],
  },
  {
    id: 'uk-market-entry-strategy',
    category: 'Market & strategy',
    label: 'UK market entry strategy',
    description: 'UK incorporation, location, customers, hiring, partnerships, regulatory and go-to-market plan.',
    requiredFor: ['Innovator Founder scalability', 'UK business plan', 'Endorsing-body application'],
  },
  {
    id: 'three-year-financial-forecasts',
    category: 'Funding & finance',
    label: 'Three-year financial forecasts',
    description: 'Editable three-year P&L, cash flow, balance sheet and funding plan. The model is a projection, not actual accounts.',
    requiredFor: ['Endorsing-body assessment', 'Innovator Founder viability', 'Business plan'],
  },
  {
    id: 'founder-role-responsibilities',
    category: 'Founder role',
    label: 'Founder role and operational responsibilities',
    description: 'Full-time commitment, role, decision rights and day-to-day responsibilities.',
    requiredFor: ['Innovator Founder viability', 'Endorsing-body assessment', 'UK expansion plan'],
  },
];

export function createEmptyFounderFactPack(
  now: string = new Date().toISOString()
): FounderFactPack {
  return {
    version: FOUNDER_FACT_PACK_VERSION,
    updatedAt: now,
    documents: [],
    facts: FOUNDER_FACT_DEFINITIONS.map((definition) => ({
      ...definition,
      status: 'UNKNOWN',
      value: '',
      source: '',
      verifiedBy: '',
      verificationNote: '',
      documentIds: [],
      lastUpdated: null,
      approvalStatus: 'NOT_APPROVED',
      approvedAt: null,
      approvedBy: null,
    })),
  };
}

const withUpdatedFact = (
  pack: FounderFactPack,
  factId: string,
  updater: (fact: FounderFact) => FounderFact,
  now: string
): FounderFactPack => {
  const exists = pack.facts.some((fact) => fact.id === factId);
  if (!exists) throw new Error(`Unknown founder fact: ${factId}`);
  return {
    ...pack,
    updatedAt: now,
    facts: pack.facts.map((fact) => (fact.id === factId ? updater(fact) : fact)),
  };
};

export function updateFounderFact(
  pack: FounderFactPack,
  factId: string,
  input: { value: string; source: string },
  now: string = new Date().toISOString()
): FounderFactPack {
  const value = input.value.trim();
  const source = input.source.trim();
  if (value.length < 1) throw new Error('Founder fact value is required');
  if (source.length < 2) {
    throw new Error('A source is required for every founder fact; do not invent facts');
  }
  return withUpdatedFact(
    pack,
    factId,
    (fact) => ({
      ...fact,
      value,
      source,
      status: 'USER_PROVIDED',
      verificationNote: '',
      verifiedBy: '',
      approvalStatus: 'NOT_APPROVED',
      approvedAt: null,
      approvedBy: null,
      lastUpdated: now,
    }),
    now
  );
}

export function attachFounderDocument(
  pack: FounderFactPack,
  factId: string,
  input: {
    fileName: string;
    mediaType: string;
    size: number;
    lastModified: number;
    sha256?: string | null;
    note?: string;
  },
  now: string = new Date().toISOString()
): FounderFactPack {
  if (!input.fileName.trim()) throw new Error('Document file name is required');
  if (input.size <= 0) throw new Error('Document size must be greater than zero');
  if (input.size > 20_000_000) throw new Error('Document exceeds the 20 MB upload limit');
  const document: FounderFactDocument = {
    id: `FDOC-${factId}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    fieldId: factId,
    fileName: input.fileName.trim(),
    mediaType: input.mediaType || 'application/octet-stream',
    size: input.size,
    lastModified: input.lastModified,
    uploadedAt: now,
    sha256: input.sha256 ?? null,
    note: input.note?.trim() || 'Document metadata stored locally; file content remains on the founder device and is not committed to Git.',
  };
  const exists = pack.facts.some((fact) => fact.id === factId);
  if (!exists) throw new Error(`Unknown founder fact: ${factId}`);
  return {
    ...pack,
    updatedAt: now,
    documents: [...pack.documents, document],
    facts: pack.facts.map((fact) =>
      fact.id === factId
        ? {
            ...fact,
            documentIds: [...fact.documentIds, document.id],
            status: fact.status === 'VERIFIED' || fact.status === 'APPROVED' ? fact.status : 'DOCUMENT_UPLOADED',
            approvalStatus: fact.status === 'APPROVED' ? 'APPROVED' : 'NOT_APPROVED',
            approvedAt: fact.status === 'APPROVED' ? fact.approvedAt : null,
            approvedBy: fact.status === 'APPROVED' ? fact.approvedBy : null,
            lastUpdated: now,
          }
        : fact
    ),
  };
}

export function verifyFounderFact(
  pack: FounderFactPack,
  factId: string,
  reviewerNote: string,
  now: string = new Date().toISOString()
): FounderFactPack {
  const fact = pack.facts.find((item) => item.id === factId);
  if (!fact) throw new Error(`Unknown founder fact: ${factId}`);
  if (!fact.value || !fact.source) throw new Error('Fact needs a value and source before verification');
  if (fact.documentIds.length === 0) {
    throw new Error('Verification requires at least one supporting document');
  }
  if (reviewerNote.trim().length < 3) {
    throw new Error('Verification requires a reviewer note explaining what the document supports');
  }
  return withUpdatedFact(
    pack,
    factId,
    (item) => ({
      ...item,
      status: 'VERIFIED',
      verifiedBy: 'Founder / reviewer',
      verificationNote: reviewerNote.trim(),
      approvalStatus: 'NOT_APPROVED',
      approvedAt: null,
      approvedBy: null,
      lastUpdated: now,
    }),
    now
  );
}

export function approveFounderFact(
  pack: FounderFactPack,
  factId: string,
  actor = 'Founder',
  now: string = new Date().toISOString()
): FounderFactPack {
  const fact = pack.facts.find((item) => item.id === factId);
  if (!fact) throw new Error(`Unknown founder fact: ${factId}`);
  if (fact.status !== 'VERIFIED') {
    throw new Error('Only verified facts can be approved; user-provided claims are not verified evidence');
  }
  return withUpdatedFact(
    pack,
    factId,
    (item) => ({
      ...item,
      status: 'APPROVED',
      approvalStatus: 'APPROVED',
      approvedAt: now,
      approvedBy: actor,
      lastUpdated: now,
    }),
    now
  );
}

export function validateFounderFactPack(pack: FounderFactPack): string[] {
  const issues: string[] = [];
  if (pack.version !== FOUNDER_FACT_PACK_VERSION) issues.push('Founder fact pack version mismatch');
  const ids = new Set<string>();
  for (const fact of pack.facts) {
    if (ids.has(fact.id)) issues.push(`Duplicate founder fact id: ${fact.id}`);
    ids.add(fact.id);
    if (fact.status !== 'UNKNOWN') {
      if (!fact.value) issues.push(`${fact.id}: value is required for status ${fact.status}`);
      if (!fact.source) issues.push(`${fact.id}: source is required for status ${fact.status}`);
    } else if (fact.value || fact.source) {
      issues.push(`${fact.id}: UNKNOWN facts must not carry invented values or sources`);
    }
    if (
      ['DOCUMENT_UPLOADED', 'VERIFIED', 'APPROVED'].includes(fact.status) &&
      fact.documentIds.length === 0
    ) {
      issues.push(`${fact.id}: ${fact.status} requires a supporting document`);
    }
    if (fact.status === 'VERIFIED' && fact.status !== 'APPROVED' && fact.approvalStatus === 'APPROVED') {
      issues.push(`${fact.id}: APPROVED approvalStatus requires APPROVED status`);
    }
    if (fact.status === 'APPROVED') {
      if (fact.approvalStatus !== 'APPROVED') issues.push(`${fact.id}: approved fact must have approvalStatus APPROVED`);
      if (!fact.approvedAt || !fact.approvedBy) issues.push(`${fact.id}: approved fact requires approvedAt and approvedBy`);
    } else if (fact.approvalStatus === 'APPROVED') {
      issues.push(`${fact.id}: approvalStatus APPROVED requires APPROVED status`);
    }
    if (fact.lastUpdated && Number.isNaN(new Date(fact.lastUpdated).getTime())) {
      issues.push(`${fact.id}: lastUpdated is not a valid date`);
    }
  }
  for (const definition of FOUNDER_FACT_DEFINITIONS) {
    if (!ids.has(definition.id)) issues.push(`Missing founder fact: ${definition.id}`);
  }
  for (const document of pack.documents) {
    if (!ids.has(document.fieldId)) issues.push(`Document ${document.id} references unknown fact`);
    if (!document.fileName || document.size <= 0) issues.push(`Document ${document.id} metadata invalid`);
  }
  return issues;
}

export function computeFounderFactProgress(pack: FounderFactPack): FounderFactProgress {
  const total = pack.facts.length;
  const byStatus = (status: FounderFactStatus) =>
    pack.facts.filter((fact) => fact.status === status).length;
  const unknown = byStatus('UNKNOWN');
  const userProvided = byStatus('USER_PROVIDED');
  const documentUploaded = byStatus('DOCUMENT_UPLOADED');
  const verified = byStatus('VERIFIED');
  const approved = byStatus('APPROVED');
  const pct = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0);
  return {
    total,
    unknown,
    userProvided,
    documentUploaded,
    verified,
    approved,
    documentCount: pack.documents.length,
    providedPct: pct(total - unknown),
    verifiedPct: pct(verified + approved),
    approvedPct: pct(approved),
    missingFieldIds: pack.facts.filter((fact) => fact.status === 'UNKNOWN').map((fact) => fact.id),
    needsApprovalFieldIds: pack.facts
      .filter((fact) => fact.status !== 'UNKNOWN' && fact.status !== 'APPROVED')
      .map((fact) => fact.id),
  };
}

export function loadFounderFactPack(): FounderFactPack {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createEmptyFounderFactPack();
  }
  try {
    const raw = window.localStorage.getItem(FOUNDER_FACTS_STORAGE_KEY);
    if (!raw) return createEmptyFounderFactPack();
    const parsed = JSON.parse(raw) as FounderFactPack;
    if (!parsed || parsed.version !== FOUNDER_FACT_PACK_VERSION || !Array.isArray(parsed.facts)) {
      return createEmptyFounderFactPack();
    }
    return parsed;
  } catch {
    return createEmptyFounderFactPack();
  }
}

export function saveFounderFactPack(pack: FounderFactPack): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(FOUNDER_FACTS_STORAGE_KEY, JSON.stringify(pack));
}

export function markFounderFactUpdated(pack: FounderFactPack, now: string): FounderFactPack {
  return { ...pack, updatedAt: now };
}

export function getFounderFactById(pack: FounderFactPack, id: string): FounderFact | undefined {
  return pack.facts.find((fact) => fact.id === id);
}

export function getFounderFactDocument(
  pack: FounderFactPack,
  documentId: string
): FounderFactDocument | undefined {
  return pack.documents.find((document) => document.id === documentId);
}

export function founderFactPackHasSensitiveValues(pack: FounderFactPack): boolean {
  return pack.facts.some((fact) => /passport|date of birth|nationality/i.test(fact.label) && fact.value.length > 0);
}

export function redactFounderFactPackForPublicReport(pack: FounderFactPack): FounderFactPack {
  return {
    ...pack,
    facts: pack.facts.map((fact) => ({
      ...fact,
      value: fact.category === 'Identity & immigration' ? '[REDACTED IN PUBLIC REPORT]' : fact.value,
    })),
    documents: pack.documents.map((document) => ({
      ...document,
      fileName: '[PRIVATE DOCUMENT]',
      sha256: null,
    })),
  };
}
