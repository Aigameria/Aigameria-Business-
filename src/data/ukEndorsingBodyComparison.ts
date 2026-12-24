import {
  AIGAMERIA_DOSSIER_ARTIFACTS,
  UK_OPPORTUNITIES,
  UK_VERIFICATION_DATE,
} from './ukOpportunities';
import {
  computeFounderFactProgress,
  type FounderFact,
  type FounderFactPack,
} from './founderFactPack';
import { getUkBusinessPlanSummary } from './ukBusinessPlan';
import { buildUkThreeYearModel, validateUkFinancialModel } from './ukFinancialModel';

export type EndorsingBodyId = 'ukes' | 'innovator-international' | 'envestors';

export type ComparisonCriterionId =
  | 'business_model_fit'
  | 'innovation_expectation_fit'
  | 'founder_evidence_fit'
  | 'application_cost_clarity'
  | 'monitoring_fee_clarity'
  | 'document_readiness_fit'
  | 'timeline_clarity'
  | 'support_available'
  | 'terms_and_refund_clarity';

export interface ComparisonCriterion {
  id: ComparisonCriterionId;
  label: string;
  description: string;
  defaultWeight: number;
}

export interface EndorsingBodyComparisonRow {
  id: EndorsingBodyId;
  organizationName: string;
  programName: string;
  officialWebsite: string;
  applicationPortal: string;
  officialContactEmail: string | null;
  scores: Record<ComparisonCriterionId, number>;
  rationales: Record<ComparisonCriterionId, string>;
  strengths: string[];
  weaknesses: string[];
  costsSummary: string;
  monitoringFees: string;
  refundConditions: string;
  timeline: string;
  support: string;
  requiredDocumentsSummary: string[];
  missingEvidence: string[];
  sourceUrls: string[];
  lastVerified: string;
}

export interface ComparisonResultRow {
  id: EndorsingBodyId;
  organizationName: string;
  weightedScore: number;
  maximumScore: number;
  percentage: number;
  rank: number;
  scores: Record<ComparisonCriterionId, number>;
}

export interface EndorsingBodyComparisonResult {
  weights: Record<ComparisonCriterionId, number>;
  rows: ComparisonResultRow[];
  recommendedBodyId: EndorsingBodyId;
  recommendationRationale: string;
  disclaimer: string;
}

export interface EndorsingBodyChecklistItem {
  id: string;
  requirement: string;
  status: 'AVAILABLE IN MILESTONE 3' | 'MISSING' | 'NEEDS FOUNDER CONFIRMATION' | 'REQUIRES UPDATE';
  evidenceNeeded: string;
  relatedFactId?: string;
}

export interface EndorsingBodyApplicationPack {
  bodyId: EndorsingBodyId;
  organizationName: string;
  programName: string;
  generatedAt: string;
  status: 'DRAFT — NOT SUBMITTED';
  businessPlanStatus: string;
  financialModelStatus: string;
  founderFactReadinessPct: number;
  checklist: EndorsingBodyChecklistItem[];
  sharedMilestone3Artifacts: typeof AIGAMERIA_DOSSIER_ARTIFACTS;
  missingInformationReport: string[];
  founderConfirmationQuestions: string[];
  factSummary: {
    approved: number;
    verified: number;
    documentUploaded: number;
    userProvided: number;
    unknown: number;
    total: number;
  };
  legalDisclaimer: string;
}

export const COMPARISON_CRITERIA: ComparisonCriterion[] = [
  { id: 'business_model_fit', label: 'Business-model fit', description: 'Fit between the body’s assessment approach and AIGAMERIA’s pre-launch gaming-intelligence venture.', defaultWeight: 4 },
  { id: 'innovation_expectation_fit', label: 'Innovation-expectation fit', description: 'How closely the body’s published innovation/R&D/IP expectations match evidence AIGAMERIA can produce.', defaultWeight: 5 },
  { id: 'founder_evidence_fit', label: 'Founder-evidence fit', description: 'Extra founder evidence required (CV, funds, references, capital) and current readiness.', defaultWeight: 3 },
  { id: 'application_cost_clarity', label: 'Application-cost clarity', description: 'Whether initial fees and VAT treatment are published and transparent.', defaultWeight: 4 },
  { id: 'monitoring_fee_clarity', label: 'Monitoring-fee clarity', description: 'Whether later checkpoint/settlement fees are published.', defaultWeight: 2 },
  { id: 'document_readiness_fit', label: 'Document readiness fit', description: 'How much of the required document set already exists in the approved dossier versus needs new founder evidence.', defaultWeight: 4 },
  { id: 'timeline_clarity', label: 'Timeline clarity', description: 'Whether an official assessment timeline is published.', defaultWeight: 3 },
  { id: 'support_available', label: 'Available support', description: 'Published mentoring, business, investment or community support.', defaultWeight: 2 },
  { id: 'terms_and_refund_clarity', label: 'Terms and refund clarity', description: 'Whether terms, refund/non-refund rules and commitments are published clearly.', defaultWeight: 2 },
];

export const DEFAULT_COMPARISON_WEIGHTS: Record<ComparisonCriterionId, number> = COMPARISON_CRITERIA.reduce(
  (acc, criterion) => {
    acc[criterion.id] = criterion.defaultWeight;
    return acc;
  },
  {} as Record<ComparisonCriterionId, number>
);

const opportunityByBody = (id: EndorsingBodyId) => {
  const opportunity = UK_OPPORTUNITIES.find((item) => item.id === id);
  if (!opportunity) throw new Error(`Missing endorsing body opportunity ${id}`);
  return opportunity;
};

export const UK_ENDORSING_BODY_COMPARISONS: EndorsingBodyComparisonRow[] = [
  {
    id: 'ukes',
    organizationName: 'UK Endorsing Services (UKES)',
    programName: 'UKES Innovator Founder endorsement',
    officialWebsite: opportunityByBody('ukes').officialWebsite,
    applicationPortal: opportunityByBody('ukes').applicationPortal,
    officialContactEmail: opportunityByBody('ukes').officialContactEmail,
    scores: {
      business_model_fit: 4,
      innovation_expectation_fit: 3,
      founder_evidence_fit: 3,
      application_cost_clarity: 2,
      monitoring_fee_clarity: 4,
      document_readiness_fit: 2,
      timeline_clarity: 2,
      support_available: 3,
      terms_and_refund_clarity: 2,
    },
    rationales: {
      business_model_fit: 'Home Office-approved endorsing body assessing innovation, viability and scalability; relevant to a new gaming-intelligence business.',
      innovation_expectation_fit: 'Published criteria are demanding: internally driven innovation, IP-protection strategy, TRL, R&D core and evidence of market demand. AIGAMERIA has the narrative but not yet the TRL/IP/repository/customer evidence.',
      founder_evidence_fit: 'Requires CV, identity documents and a convincing founder capability case; AIGAMERIA founder facts/CV/identity are missing.',
      application_cost_clarity: 'Home Office £1,000 fee is known, but the UKES assessment fee amount is not published on the captured How to Apply page; must verify.',
      monitoring_fee_clarity: 'Home Office contact-point fee £500 per meeting with at least two meetings is published; UKES-specific monitoring costs need confirmation.',
      document_readiness_fit: 'Requires business plan ≤100 pages with index, CV, 3-year P&L/balance sheet/cash flow and identity documents. Milestone 3 provides a long dossier and projections, not the condensed endorsement pack or founder CV/ID.',
      timeline_clarity: 'Assessment stages are described, but expected response time is not published on captured pages.',
      support_available: 'Assessment process and panel described; no dedicated accelerator funding committed on captured page.',
      terms_and_refund_clarity: 'Refund/assessment-fee terms are not published on captured UKES pages; verify before paying.',
    },
    strengths: [
      'Official GOV.UK Business Endorsing Body.',
      'Publishes detailed innovation, viability and scalability assessment criteria.',
      'Publishes document checklist and online portal.',
      'Clear contact email and office address.',
    ],
    weaknesses: [
      'Assessment fee amount not published on captured page.',
      'Assessment response time not published.',
      'Demanding TRL/R&D/IP/market-validation criteria that AIGAMERIA cannot yet evidence.',
      'Business plan capped at 100 pages with index.',
    ],
    costsSummary: 'Home Office £1,000 endorsement fee; UKES assessment fee amount to verify.',
    monitoringFees: 'Home Office £500 per mandatory contact-point meeting, at least two meetings.',
    refundConditions: 'Not published on captured UKES pages; verify before payment.',
    timeline: 'Not published on captured pages; portal includes assessment, shadow review and interview.',
    support: 'Assessment process described; no guaranteed funding/mentoring package published.',
    requiredDocumentsSummary: [
      'Business Plan (maximum 100 pages, index and page numbers).',
      'Current CV.',
      '3-year P&L, balance sheet and cash flow.',
      'Passport, second ID, selfie with passport, proof of address (≤3 months).',
      'TRL, R&D and IP-protection strategy evidence.',
    ],
    missingEvidence: [
      'Founder CV and identity documents.',
      'Condensed ≤100-page plan with index.',
      '3-year P&L, balance sheet and cash flow.',
      'TRL assessment, R&D evidence, IP strategy and market validation.',
      'UKES assessment fee and response-time confirmation.',
    ],
    sourceUrls: opportunityByBody('ukes').officialSourceUrls,
    lastVerified: UK_VERIFICATION_DATE,
  },
  {
    id: 'innovator-international',
    organizationName: 'Innovator International',
    programName: 'Innovator International Innovator Founder endorsement and UK Growth Accelerator',
    officialWebsite: opportunityByBody('innovator-international').officialWebsite,
    applicationPortal: opportunityByBody('innovator-international').applicationPortal,
    officialContactEmail: opportunityByBody('innovator-international').officialContactEmail,
    scores: {
      business_model_fit: 5,
      innovation_expectation_fit: 4,
      founder_evidence_fit: 3,
      application_cost_clarity: 5,
      monitoring_fee_clarity: 4,
      document_readiness_fit: 3,
      timeline_clarity: 5,
      support_available: 4,
      terms_and_refund_clarity: 2,
    },
    rationales: {
      business_model_fit: 'Published assessment uses a Maturity Matrix across innovation, viability, scalability, market, product fit, marketing, people, operations, financial planning and settlement targets; directly relevant to AIGAMERIA.',
      innovation_expectation_fit: 'Requires clear USP, barriers to entry, internally delivered innovation and credible national/international growth; AIGAMERIA has a documented hypothesis but lacks prototype/benchmark/market validation.',
      founder_evidence_fit: 'Requires founder skills, experience and sufficient financial resources; founder CV and funding evidence are missing.',
      application_cost_clarity: 'Official page publishes assessment fee £1,000 + VAT where applicable and other fees.',
      monitoring_fee_clarity: 'Official page publishes £1,000 + VAT monitoring after 12 months and £1,000 + VAT final assessment for ILR/extension.',
      document_readiness_fit: 'Requires application form, business plan, financial plan and supporting evidence from the downloadable Application Pack; Milestone 3 plan/model can be adapted but full pack and founder evidence are missing.',
      timeline_clarity: 'Official Application Process page states average about 4 weeks from first contact to endorsement.',
      support_available: 'Successful applicants join UK Growth Accelerator community; business, investment, personal and academic support services are described.',
      terms_and_refund_clarity: 'Fee stages are published, but full refund terms were not captured on the reviewed pages; verify before paying.',
    },
    strengths: [
      'Official GOV.UK Business Endorsing Body.',
      'Clear published fee structure and ~4-week average timeline.',
      'No published requirement for IP registration, TRL or a 100-page cap.',
      'UK Growth Accelerator community and support services.',
      'Published contact email and phone.',
    ],
    weaknesses: [
      'Does not give pre-application advice on project suitability.',
      'Requires sufficient financial resources; AIGAMERIA lacks verified funding.',
      'Application Pack full requirements must be downloaded and verified.',
      'Refund terms not captured.',
    ],
    costsSummary: '£1,000 + VAT assessment; £1,000 + VAT monitoring after 12 months; £1,000 + VAT final assessment for ILR/extension.',
    monitoringFees: '£1,000 + VAT after 12 months; final £1,000 + VAT for ILR/extension.',
    refundConditions: 'Full refund terms not captured on reviewed pages; verify before payment.',
    timeline: 'Average about 4 weeks from first contact to endorsement (official Application Process page).',
    support: 'UK Growth Accelerator community plus business, investment, personal and academic support services.',
    requiredDocumentsSummary: [
      'Official online application form.',
      'Business plan and financial plan.',
      'Evidence supporting innovation, viability and scalability.',
      'Payment of the assessment fee.',
      'Application Pack documents (download and verify).',
    ],
    missingEvidence: [
      'Founder CV and identity evidence.',
      'Verified funding resources and financial evidence.',
      'Prototype/technical validation and market validation.',
      'Application Pack completion and fee payment.',
    ],
    sourceUrls: opportunityByBody('innovator-international').officialSourceUrls,
    lastVerified: UK_VERIFICATION_DATE,
  },
  {
    id: 'envestors',
    organizationName: 'Envestors Limited',
    programName: 'Envestors Innovator Founder visa endorsement',
    officialWebsite: opportunityByBody('envestors').officialWebsite,
    applicationPortal: opportunityByBody('envestors').applicationPortal,
    officialContactEmail: opportunityByBody('envestors').officialContactEmail,
    scores: {
      business_model_fit: 4,
      innovation_expectation_fit: 4,
      founder_evidence_fit: 2,
      application_cost_clarity: 5,
      monitoring_fee_clarity: 5,
      document_readiness_fit: 2,
      timeline_clarity: 4,
      support_available: 5,
      terms_and_refund_clarity: 5,
    },
    rationales: {
      business_model_fit: 'Home Office-approved endorsing body evaluating innovative, viable and scalable businesses, with a metric-based scorecard and 36-month roadmap.',
      innovation_expectation_fit: 'Requires a new, proprietary idea with USP and sufficient 3-year capital; AIGAMERIA has the narrative but lacks funding/prototype validation.',
      founder_evidence_fit: 'Requires 3-year capital plan, source of first 12 months’ funding, evidence funds held 3 months, AML/KYC and two professional/academic references; current evidence missing.',
      application_cost_clarity: 'Official FAQ/Terms publish £1,000 initial, £500 + £500 checkpoints and £1,000 settlement/extension = £3,000 + VAT, non-refundable.',
      monitoring_fee_clarity: 'Official pages fully publish 12-, 24- and 36-month review fees.',
      document_readiness_fit: 'Milestone 3 provides plan/projections, but Envestors requires its online business-plan tool, 3-year capital evidence, 12-month funding-source evidence, funds held 3 months and references.',
      timeline_clarity: 'Official FAQ/How We Help states typical process 4–6 weeks.',
      support_available: 'Optional support packages, mentoring, accountancy, legal, funding network and settlement roadmap described.',
      terms_and_refund_clarity: 'Terms published: fees non-refundable regardless of outcome; clear obligations and cancellation terms.',
    },
    strengths: [
      'Official GOV.UK Business Endorsing Body.',
      'Transparent £3,000 (+VAT) total fee schedule and non-refundable terms.',
      '4–6 week typical process stated.',
      'Extensive optional support packages and investor network.',
      'Clear 36-month roadmap and reporting process.',
    ],
    weaknesses: [
      'Requires evidence of 3-year capital, first 12 months funding source and funds held for 3 months — currently missing.',
      'Fees are non-refundable regardless of outcome.',
      'Does not write business plans or provide pre-application advice.',
      'Requires two professional/academic references and AML/KYC.',
      'Contact email is from official regulated-entity page and postcode differs between pages; verify.',
    ],
    costsSummary: '£1,000 initial + £500 at 12 months + £500 at 24 months + £1,000 at 36 months = £3,000 + VAT where applicable; non-refundable.',
    monitoringFees: '£500 at 12 months, £500 at 24 months, £1,000 at 36-month settlement/extension.',
    refundConditions: 'Official terms state all fees are non-refundable regardless of outcome.',
    timeline: 'Typically 4–6 weeks for endorsement evaluation (official FAQ and How We Help pages).',
    support: 'Optional paid support packages: landing, business formation, accountancy, immigration compliance, settlement roadmap, advisors and fundraising.',
    requiredDocumentsSummary: [
      'Online registration and signed terms.',
      '£1,000 initial consideration fee.',
      'AML/KYC: passport, proof of address, education degrees if applicable, two professional/academic references.',
      'Online business plan and 30-minute presentation/Q&A.',
      '3-year capital evidence, source of first 12 months funding, funds held 3 months.',
    ],
    missingEvidence: [
      'Verified 3-year capital requirement and source of funds.',
      'Evidence funds held for 3 months.',
      'Two professional/academic references.',
      'Founder CV/identity/education evidence and UK entity.',
      'Confirmation of endorsement-team email and postal address.',
    ],
    sourceUrls: opportunityByBody('envestors').officialSourceUrls,
    lastVerified: UK_VERIFICATION_DATE,
  },
];

export function validateEndorsingBodyComparison(): string[] {
  const issues: string[] = [];
  if (UK_ENDORSING_BODY_COMPARISONS.length !== 3) issues.push('Comparison must cover UKES, Innovator International and Envestors');
  const ids = new Set(UK_ENDORSING_BODY_COMPARISONS.map((row) => row.id));
  for (const id of ['ukes', 'innovator-international', 'envestors']) {
    if (!ids.has(id as EndorsingBodyId)) issues.push(`Missing endorsing body comparison row: ${id}`);
  }
  for (const row of UK_ENDORSING_BODY_COMPARISONS) {
    for (const criterion of COMPARISON_CRITERIA) {
      const score = row.scores[criterion.id];
      if (score < 1 || score > 5) issues.push(`${row.id}: ${criterion.id} score out of range`);
      if (!row.rationales[criterion.id] || row.rationales[criterion.id].length < 15) {
        issues.push(`${row.id}: ${criterion.id} rationale missing`);
      }
    }
    if (row.sourceUrls.length === 0 || row.sourceUrls.some((url) => !url.startsWith('https://'))) {
      issues.push(`${row.id}: official sources missing or not https`);
    }
    if (!row.lastVerified || row.lastVerified !== UK_VERIFICATION_DATE) {
      issues.push(`${row.id}: last verified date mismatch`);
    }
  }
  return issues;
}

export function compareEndorsingBodies(
  weights: Record<ComparisonCriterionId, number> = DEFAULT_COMPARISON_WEIGHTS
): EndorsingBodyComparisonResult {
  const normalizedWeights = COMPARISON_CRITERIA.reduce((acc, criterion) => {
    const value = Number.isFinite(weights[criterion.id]) ? weights[criterion.id] : criterion.defaultWeight;
    acc[criterion.id] = Math.max(0, Math.min(5, value));
    return acc;
  }, {} as Record<ComparisonCriterionId, number>);
  const maxWeighted = COMPARISON_CRITERIA.reduce(
    (total, criterion) => total + normalizedWeights[criterion.id] * 5,
    0
  );
  const rows = UK_ENDORSING_BODY_COMPARISONS.map((row) => {
    const weightedScore = COMPARISON_CRITERIA.reduce(
      (total, criterion) => total + row.scores[criterion.id] * normalizedWeights[criterion.id],
      0
    );
    return {
      id: row.id,
      organizationName: row.organizationName,
      weightedScore,
      maximumScore: maxWeighted,
      percentage: maxWeighted > 0 ? Math.round((weightedScore / maxWeighted) * 1000) / 10 : 0,
      rank: 0,
      scores: row.scores,
    };
  });
  const sorted = [...rows].sort((a, b) => b.weightedScore - a.weightedScore);
  sorted.forEach((row, index) => {
    row.rank = index + 1;
  });
  const recommended = sorted[0];
  const recommendationRow = UK_ENDORSING_BODY_COMPARISONS.find((row) => row.id === recommended.id)!;
  const recommendationDetail =
    recommendationRow.id === 'innovator-international'
      ? 'Innovator International has the clearest published fee structure and ~4-week average timeline, with no published IP-registration/TRL threshold like UKES and lower upfront capital-evidence burden than Envestors; AIGAMERIA still lacks founder CV, funding evidence, prototype and market validation, so this is a next-target recommendation, not an eligibility claim.'
      : recommendationRow.organizationName +
        ' scored highest under the current weights; verify all missing evidence before paying any non-refundable fee. This is a next-target recommendation, not an eligibility claim.';
  return {
    weights: normalizedWeights,
    rows: sorted,
    recommendedBodyId: recommended.id,
    recommendationRationale:
      'Highest weighted score (' +
      recommended.percentage +
      '%) under the current weights. ' +
      recommendationDetail,
    disclaimer: 'Weighted scores are management decision support based only on verified official data and AIGAMERIA evidence gaps. They are not endorsement, not legal advice, not an eligibility claim and not a guarantee of success. All weights and scores are editable/reviewable.',
  };
}

export function updateComparisonWeights(
  weights: Record<ComparisonCriterionId, number>,
  criterion: ComparisonCriterionId,
  value: number
): Record<ComparisonCriterionId, number> {
  return {
    ...weights,
    [criterion]: Math.max(0, Math.min(5, Number.isFinite(value) ? value : 0)),
  };
}

const checklistStatusForFact = (fact: FounderFact | undefined): EndorsingBodyChecklistItem['status'] => {
  if (!fact || fact.status === 'UNKNOWN') return 'MISSING';
  if (fact.status === 'APPROVED' || fact.status === 'VERIFIED' || fact.status === 'DOCUMENT_UPLOADED') {
    return 'AVAILABLE IN MILESTONE 3';
  }
  return 'NEEDS FOUNDER CONFIRMATION';
};

const factChecklist = (
  id: string,
  requirement: string,
  evidenceNeeded: string,
  fact: FounderFact | undefined
): EndorsingBodyChecklistItem => ({
  id,
  requirement,
  status: checklistStatusForFact(fact),
  evidenceNeeded,
  relatedFactId: fact?.id,
});

const buildChecklist = (
  bodyId: EndorsingBodyId,
  factPack: FounderFactPack
): EndorsingBodyChecklistItem[] => {
  const fact = (id: string) => factPack.facts.find((item) => item.id === id);
  const base: EndorsingBodyChecklistItem[] = [
    {
      id: `${bodyId}-01`,
      requirement: 'Approved Milestone 3 business plan evidence adapted to the endorsing-body format',
      status: 'REQUIRES UPDATE',
      evidenceNeeded: 'Condense/reformat the 22-chapter dossier for the selected endorsing body; do not invent traction.',
    },
    {
      id: `${bodyId}-02`,
      requirement: 'Executive summary and innovation statement',
      status: 'AVAILABLE IN MILESTONE 3',
      evidenceNeeded: 'Use the approved executive summary and innovation section; label missing technical/IP evidence.',
    },
    {
      id: `${bodyId}-03`,
      requirement: 'Three-year financial forecasts / P&L, cash flow and simplified balance sheet',
      status: 'REQUIRES UPDATE',
      evidenceNeeded: 'Export/check the UK three-year financial model; forecasts remain projections, not audited accounts.',
    },
    factChecklist(`${bodyId}-04`, 'Founder CV and professional experience evidence', 'Current CV, education and employment evidence.', fact('professional-experience-cv')),
    factChecklist(`${bodyId}-05`, 'Founder identity/passport and proof of address', 'Passport/ID, proof of address and related documents.', fact('passport-identity-documents')),
    factChecklist(`${bodyId}-06`, 'English-language evidence', 'B2 test, accepted qualification or exemption evidence.', fact('english-language-evidence')),
    factChecklist(`${bodyId}-07`, 'Funding sources and available capital evidence', 'Bank statements and verifiable source of funds.', fact('funding-sources-available-capital')),
    factChecklist(`${bodyId}-08`, 'Market validation and customer evidence', 'Customer interviews, feedback, pilots or LOIs.', fact('market-validation')),
    factChecklist(`${bodyId}-09`, 'Intellectual property ownership / strategy', 'IP assignment, patent/trademark strategy or explicit none statement.', fact('intellectual-property-ownership')),
    factChecklist(`${bodyId}-10`, 'Research and development evidence', 'R&D plan, spend and technical documentation.', fact('research-development-evidence')),
    factChecklist(`${bodyId}-11`, 'Technology readiness level evidence', 'TRL assessment and supporting demo/repository.', fact('technology-readiness-level')),
    factChecklist(`${bodyId}-12`, 'Founder role, responsibilities and full-time commitment', 'Written role description and commitment confirmation.', fact('founder-role-responsibilities')),
    factChecklist(`${bodyId}-13`, 'UK incorporation and market-entry plan', 'UK entity, location and market-entry plan.', fact('uk-market-entry-strategy')),
  ];

  if (bodyId === 'ukes') {
    base.push(
      {
        id: 'ukes-14',
        requirement: 'Business plan maximum 100 pages with index and page numbers',
        status: 'REQUIRES UPDATE',
        evidenceNeeded: 'Create a ≤100-page indexed business plan with R&D, TRL, IP strategy and viability evidence.',
      },
      {
        id: 'ukes-15',
        requirement: '3-year P&L, balance sheet and cash flow',
        status: 'REQUIRES UPDATE',
        evidenceNeeded: 'Generate from UK three-year model; verify founder assumptions and state projections.',
      },
      {
        id: 'ukes-16',
        requirement: 'UKES assessment fee and response-time verification',
        status: 'NEEDS FOUNDER CONFIRMATION',
        evidenceNeeded: 'Confirm current UKES assessment fee and expected response time before payment.',
      }
    );
  }
  if (bodyId === 'innovator-international') {
    base.push(
      {
        id: 'ii-14',
        requirement: 'Innovator International Application Pack completion',
        status: 'REQUIRES UPDATE',
        evidenceNeeded: 'Download current Application Pack and complete every required field/document.',
      },
      {
        id: 'ii-15',
        requirement: 'Assessment fee budget £1,000 + VAT (plus later monitoring/final fees)',
        status: 'NEEDS FOUNDER CONFIRMATION',
        evidenceNeeded: 'Founder approval and payment budget before submitting; no payment made.',
      }
    );
  }
  if (bodyId === 'envestors') {
    base.push(
      {
        id: 'envestors-14',
        requirement: '3-year start-up capital requirement evidence',
        status: 'MISSING',
        evidenceNeeded: 'Evidence of sufficient capital for at least three years; amount to be determined with Envestors.',
      },
      {
        id: 'envestors-15',
        requirement: 'Source of at least first 12 months’ capital',
        status: 'MISSING',
        evidenceNeeded: 'Verifiable source/funding evidence for first 12 months.',
      },
      {
        id: 'envestors-16',
        requirement: 'Proof funds held for 3 months',
        status: 'MISSING',
        evidenceNeeded: 'Bank statements showing funds held for 3 months.',
      },
      {
        id: 'envestors-17',
        requirement: 'Two professional/academic character references',
        status: 'MISSING',
        evidenceNeeded: 'References from professional or academic organisations, not personal accounts.',
      },
      {
        id: 'envestors-18',
        requirement: 'AML/KYC and education degree documents',
        status: 'MISSING',
        evidenceNeeded: 'Passport, proof of address, education degrees if applicable.',
      },
      {
        id: 'envestors-19',
        requirement: 'Online business plan and 30-minute presentation/Q&A',
        status: 'NEEDS FOUNDER CONFIRMATION',
        evidenceNeeded: 'Complete Envestors online business-plan tool and presentation after approval.',
      }
    );
  }
  return base;
};

export function buildEndorsingBodyApplicationPack(
  bodyId: EndorsingBodyId,
  factPack: FounderFactPack,
  generatedAt: string = new Date().toISOString()
): EndorsingBodyApplicationPack {
  const row = UK_ENDORSING_BODY_COMPARISONS.find((item) => item.id === bodyId);
  if (!row) throw new Error(`Unknown endorsing body ${bodyId}`);
  const factProgress = computeFounderFactProgress(factPack);
  const businessPlan = getUkBusinessPlanSummary();
  const financialModel = buildUkThreeYearModel('base', {}, generatedAt);
  const financialIssues = validateUkFinancialModel(financialModel);
  const checklist = buildChecklist(bodyId, factPack);
  const missingInformationReport = [
    ...checklist
      .filter((item) => item.status !== 'AVAILABLE IN MILESTONE 3')
      .map((item) => `${item.id}: ${item.requirement} — ${item.evidenceNeeded}`),
    ...factPack.facts
      .filter((fact) => fact.status === 'UNKNOWN')
      .map((fact) => `Founder fact UNKNOWN: ${fact.label} — ${fact.description}`),
    ...(financialIssues.length ? financialIssues : []),
  ];
  const founderConfirmationQuestions = [
    'Confirm your legal identity, nationality, residence and immigration status and upload supporting documents.',
    'Confirm whether AIGAMERIA is incorporated anywhere, and whether shareholders/cap table exist.',
    'Confirm actual revenue, users, contracts, partners, funding and IP status; state “none” where applicable.',
    `Confirm your full-time founder role and availability to relocate to the UK for ${row.programName}.`,
    'Confirm the current product stage and provide repository/demo/benchmark evidence if it exists.',
    `Confirm you approve preparing the ${row.programName} pack and understand no application has been submitted and no fee paid.`,
  ];
  return {
    bodyId,
    organizationName: row.organizationName,
    programName: row.programName,
    generatedAt,
    status: 'DRAFT — NOT SUBMITTED',
    businessPlanStatus: `${businessPlan.status}; ${businessPlan.sectionCount} sections; ${businessPlan.missingEvidenceCount} missing-evidence notes.`,
    financialModelStatus: `Three-year forecast generated from the preserved model (${financialIssues.length} validation issues); projections only, £250,000 not secured.`,
    founderFactReadinessPct: factProgress.approvedPct,
    checklist,
    sharedMilestone3Artifacts: AIGAMERIA_DOSSIER_ARTIFACTS,
    missingInformationReport,
    founderConfirmationQuestions,
    factSummary: {
      approved: factProgress.approved,
      verified: factProgress.verified,
      documentUploaded: factProgress.documentUploaded,
      userProvided: factProgress.userProvided,
      unknown: factProgress.unknown,
      total: factProgress.total,
    },
    legalDisclaimer:
      'Draft preparation pack only. Not an application, endorsement, legal advice or immigration advice. No fees paid, no declarations signed and nothing submitted. Founder must approve every fact and submission step.',
  };
}

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export function buildEndorsingBodyApplicationPackHtml(
  bodyId: EndorsingBodyId,
  factPack: FounderFactPack,
  generatedAt: string = new Date().toISOString()
): string {
  const pack = buildEndorsingBodyApplicationPack(bodyId, factPack, generatedAt);
  const checklistHtml = pack.checklist
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.id)}</td><td>${escapeHtml(item.requirement)}</td><td>${escapeHtml(item.status)}</td><td>${escapeHtml(item.evidenceNeeded)}</td></tr>`
    )
    .join('');
  return `<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AIGAMERIA ${escapeHtml(pack.programName)} Application Pack</title>
<style>:root{--bg:#050914;--panel:#0d162b;--text:#f0f5ff;--muted:#9aa9c4;--line:rgba(148,180,255,.2);--orange:#ffb15c;--red:#ff9d9d;--green:#5fe0a0;--font:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;--mono:ui-monospace,SFMono-Regular,Menlo,monospace}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font-family:var(--font);line-height:1.55}.wrap{max-width:1100px;margin:0 auto;padding:28px}.cover,.panel{padding:22px;border:1px solid var(--line);border-radius:18px;background:var(--panel)}.cover{margin-bottom:16px}.eyebrow{font-family:var(--mono);font-size:.6rem;letter-spacing:.1em;text-transform:uppercase;color:var(--orange)}h1{font-size:clamp(1.8rem,4vw,2.8rem);line-height:1.08;margin:0 0 10px}p,li,td{color:var(--muted);font-size:.78rem}.panel{margin-top:14px}.scroll{overflow-x:auto;border:1px solid var(--line);border-radius:10px}table{width:100%;border-collapse:collapse;font-size:.7rem}th,td{padding:8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}th{font-family:var(--mono);font-size:.55rem;text-transform:uppercase;color:var(--orange)}.notice{padding:12px;border:1px solid rgba(255,177,92,.35);border-radius:10px;background:rgba(255,177,92,.06);color:var(--text);font-size:.78rem}@page{size:A4;margin:14mm}@media print{body{background:#fff;color:#111}.cover,.panel{background:#fff;border-color:#bbb;color:#111}p,li,td{color:#333}.scroll{overflow:visible}}</style></head><body><div class="wrap">
<header class="cover"><p class="eyebrow">UK endorsing body application pack · draft</p><h1>${escapeHtml(pack.programName)}</h1><p><strong>${escapeHtml(pack.organizationName)}</strong> · Generated ${escapeHtml(pack.generatedAt)} · Status: ${escapeHtml(pack.status)}</p><p class="notice">${escapeHtml(pack.legalDisclaimer)}</p>
<ul><li>Founder fact readiness: ${pack.founderFactReadinessPct}% approved (${pack.factSummary.approved}/${pack.factSummary.total}; ${pack.factSummary.unknown} unknown).</li><li>Business plan: ${escapeHtml(pack.businessPlanStatus)}</li><li>Financial model: ${escapeHtml(pack.financialModelStatus)}</li></ul></header>
<section class="panel"><h2>Endorsing-body-specific checklist</h2><div class="scroll"><table><thead><tr><th>ID</th><th>Requirement</th><th>Status</th><th>Evidence needed</th></tr></thead><tbody>${checklistHtml}</tbody></table></div></section>
<section class="panel"><h2>Approved Milestone 3 artifacts available</h2><ul>${pack.sharedMilestone3Artifacts.map((item) => `<li><strong>${escapeHtml(item.label)}</strong> — ${escapeHtml(item.status)}: ${escapeHtml(item.evidenceNote)}</li>`).join('')}</ul></section>
<section class="panel"><h2>Missing information report</h2><ul>${pack.missingInformationReport.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section>
<section class="panel"><h2>Questions requiring founder confirmation</h2><ul>${pack.founderConfirmationQuestions.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section>
</div></body></html>`;
}
