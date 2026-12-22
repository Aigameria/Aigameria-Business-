import {
  EVIDENCE_REGISTER,
  MISSING_INFORMATION_REGISTER,
  REFERENCES,
} from './registers';
import { isValidVisaDate } from './startupVisaProfiles';
import { runAllScenarios } from '../model/financialModel';

export type EconomicEvidenceType =
  | 'Verified fact'
  | 'Documentary evidence'
  | 'Founder declaration'
  | 'Forecast / assumption'
  | 'Unverified claim'
  | 'Missing evidence';

export type EconomicVerificationStatus =
  | 'Verified'
  | 'Documented'
  | 'Founder-declared'
  | 'Forecast'
  | 'Unverified'
  | 'Missing';

export type EconomicValueBasis = 'Actual' | 'Projected' | 'Estimated';
export type EconomicCurrency = 'USD' | 'GBP' | 'EUR' | 'CAD' | 'AUD';
export type EconomicConfidence = 'High' | 'Medium' | 'Low' | 'None';

export type EconomicImpactCategory =
  | 'Startup economic contribution'
  | 'Direct and indirect job creation'
  | 'Founder and team employment'
  | 'Revenue projections and assumptions'
  | 'Foreign investment and capital inflows'
  | 'Tax contributions'
  | 'Export potential'
  | 'International market expansion'
  | 'Innovation and technology transfer'
  | 'Local supplier and business partnerships'
  | 'Economic multipliers and indirect benefits'
  | 'Long-term sustainability and scalability';

export interface EconomicFinancialValue {
  amount: number;
  currency: EconomicCurrency;
  basis: EconomicValueBasis;
}

export interface EconomicImpactEvidenceItem {
  id: string;
  category: EconomicImpactCategory;
  claim: string;
  source: string;
  sourceUrl: string;
  evidenceType: EconomicEvidenceType;
  verificationStatus: EconomicVerificationStatus;
  evidenceDate: string;
  reportingPeriod: string;
  confidence: EconomicConfidence;
  financialValue: EconomicFinancialValue | null;
  supportingDocumentReference: string;
  missingEvidence: string[];
  traceIds: string[];
  dossierReferences: string[];
  reviewerNotes: string;
  claimGroup?: string;
}

export interface EconomicCategorySummary {
  category: EconomicImpactCategory;
  itemCount: number;
  verifiedFacts: number;
  documentaryEvidence: number;
  founderDeclarations: number;
  forecasts: number;
  unverifiedClaims: number;
  missingEvidenceItems: number;
  missingRequirementCount: number;
  financialValueCount: number;
  completenessPct: number;
  warnings: string[];
}

export interface EconomicImpactSummary {
  totalItems: number;
  categoryCount: number;
  coveredCategories: number;
  actualVerifiedContributionCount: number;
  missingEvidenceItemCount: number;
  missingRequirementCount: number;
  financialValueCount: number;
  financialValuesByBasis: Record<EconomicValueBasis, number>;
  financialValuesByCurrency: Record<string, number>;
  completenessPct: number;
  countsByType: Record<EconomicEvidenceType, number>;
  categorySummaries: EconomicCategorySummary[];
  warnings: EconomicMissingWarning[];
  validationIssues: string[];
}

export interface EconomicMissingWarning {
  id: string;
  category: EconomicImpactCategory;
  claim: string;
  missingEvidence: string[];
  reviewerNotes: string;
}

export const ECONOMIC_EVIDENCE_AS_OF = '2026-12-22';
export const ECONOMIC_EVIDENCE_BASE_CURRENCY: EconomicCurrency = 'USD';

export const ECONOMIC_IMPACT_CATEGORIES: EconomicImpactCategory[] = [
  'Startup economic contribution',
  'Direct and indirect job creation',
  'Founder and team employment',
  'Revenue projections and assumptions',
  'Foreign investment and capital inflows',
  'Tax contributions',
  'Export potential',
  'International market expansion',
  'Innovation and technology transfer',
  'Local supplier and business partnerships',
  'Economic multipliers and indirect benefits',
  'Long-term sustainability and scalability',
];

export const ECONOMIC_EVIDENCE_TYPES: EconomicEvidenceType[] = [
  'Verified fact',
  'Documentary evidence',
  'Founder declaration',
  'Forecast / assumption',
  'Unverified claim',
  'Missing evidence',
];

export const ECONOMIC_EVIDENCE_CURRENCIES: EconomicCurrency[] = [
  'USD',
  'GBP',
  'EUR',
  'CAD',
  'AUD',
];

const INTERNAL_REPO_URL = 'https://github.com/Aigameria/Aigameria-Business-';
const NEWZOO_URL = 'https://newzoo.com/resources/blog';
const GRAND_VIEW_AI_GAMING_URL =
  'https://www.grandviewresearch.com/industry-analysis/ai-in-gaming-market';

const APPROVED_ECONOMIC_SOURCE_URLS = [
  INTERNAL_REPO_URL,
  NEWZOO_URL,
  GRAND_VIEW_AI_GAMING_URL,
];

const INTERNAL_TRACE_IDS = [
  'SRC-FINANCIAL-MODEL',
  'SRC-SUBMISSION-CH11',
  'SRC-SUBMISSION-CH20',
  'SRC-SUBMISSION-CH22',
];

const KNOWN_TRACE_IDS = new Set([
  ...EVIDENCE_REGISTER.map((item) => item.id),
  ...REFERENCES.map((item) => item.id),
  ...MISSING_INFORMATION_REGISTER.map((item) => item.id),
  ...INTERNAL_TRACE_IDS,
]);

const STATUS_BY_TYPE: Record<EconomicEvidenceType, EconomicVerificationStatus> = {
  'Verified fact': 'Verified',
  'Documentary evidence': 'Documented',
  'Founder declaration': 'Founder-declared',
  'Forecast / assumption': 'Forecast',
  'Unverified claim': 'Unverified',
  'Missing evidence': 'Missing',
};

const VALUE_REQUIRED_CATEGORIES: EconomicImpactCategory[] = [
  'Revenue projections and assumptions',
  'Foreign investment and capital inflows',
  'Tax contributions',
  'Export potential',
  'Long-term sustainability and scalability',
];

const PERIOD_PATTERN = /^(FY\d{4})(–FY\d{4})?$|^\d{4}$|^\d{4}-\d{2}-\d{2}$/;
const CHAPTER_PATTERN = /^Chapter (\d{1,2})$/;

const baseScenario = runAllScenarios().base;
const baseAssumptions = baseScenario.assumptions;
const y5 = baseScenario.annual[4];
const y11 = baseScenario.annual[10];
const y5Taxes = baseScenario.monthly
  .filter((row) => row.year === 2031)
  .reduce((total, row) => total + row.taxes, 0);
const fundingSchedule = baseAssumptions.fundingSchedule;
const totalIllustrativeFunding = fundingSchedule.reduce(
  (total, tranche) => total + tranche.amount,
  0
);

export function formatEconomicMoney(value: EconomicFinancialValue): string {
  return `${value.currency} ${value.amount.toLocaleString('en-US', {
    maximumFractionDigits: 0,
  })}`;
}

export function formatCompactEconomicMoney(
  value: EconomicFinancialValue
): string {
  const absolute = Math.abs(value.amount);
  if (absolute >= 1_000_000_000) {
    return `${value.currency} ${(value.amount / 1_000_000_000).toFixed(2)}B`;
  }
  if (absolute >= 1_000_000) {
    return `${value.currency} ${(value.amount / 1_000_000).toFixed(2)}M`;
  }
  if (absolute >= 1_000) {
    return `${value.currency} ${(value.amount / 1_000).toFixed(1)}K`;
  }
  return `${value.currency} ${value.amount.toFixed(0)}`;
}

const compactUsd = (amount: number, basis: EconomicValueBasis = 'Projected') =>
  formatCompactEconomicMoney({ amount, currency: 'USD', basis });

export function normalizeFinancialValue(
  value: EconomicFinancialValue
): EconomicFinancialValue {
  return {
    ...value,
    amount: Math.round(value.amount * 100) / 100,
  };
}

export function isApprovedEconomicSourceUrl(url: string): boolean {
  if (!APPROVED_ECONOMIC_SOURCE_URLS.includes(url)) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isKnownTraceId(id: string): boolean {
  return KNOWN_TRACE_IDS.has(id);
}

export function isValidEconomicPeriod(period: string): boolean {
  return PERIOD_PATTERN.test(period);
}

const ECONOMIC_IMPACT_EVIDENCE_ITEMS: EconomicImpactEvidenceItem[] = [
  {
    id: 'EI-01',
    category: 'Startup economic contribution',
    claim:
      'Submission chapter 22 labels all host-country benefits as projected future benefits and states that actual AIGAMERIA contribution is currently none verified.',
    source:
      'AIGAMERIA Submission Dossier — Chapter 22 host-country economic and innovation impact',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Documentary evidence',
    verificationStatus: 'Documented',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'Medium',
    financialValue: null,
    supportingDocumentReference:
      'src/data/submissionDossier.ts — closingExtras(); Submission chapters 21–22',
    missingEvidence: [
      'Actual revenue, employment, tax, partner and host-country economic-impact records.',
    ],
    traceIds: ['SRC-SUBMISSION-CH22', 'MIR-005'],
    dossierReferences: ['Chapter 22'],
    reviewerNotes:
      'Documentary evidence of the dossier framework only; it is not proof that any economic contribution has occurred.',
  },
  {
    id: 'EI-02',
    category: 'Startup economic contribution',
    claim:
      'Founder/mission audit states no historical financial actuals, codebase, incorporation filings, employee roster or signed commercial contracts were provided.',
    source:
      'Founder mandate and pre-mission audit briefs — EVIDENCE_REGISTER EV-009, EV-010; Missing Information Register MIR-001 to MIR-006',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Founder declaration',
    verificationStatus: 'Founder-declared',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'Medium',
    financialValue: null,
    supportingDocumentReference:
      'src/data/registers.ts — EV-009, EV-010, MIR-001–MIR-006',
    missingEvidence: [
      'Independent verification of historical records, financial statements, incorporation and operating activity.',
    ],
    traceIds: ['EV-009', 'EV-010', 'MIR-001'],
    dossierReferences: ['Chapter 2', 'Chapter 18'],
    reviewerNotes:
      'Founder-origin declaration only; absence of records is classified as missing evidence rather than zero actuals.',
  },
  {
    id: 'EI-03',
    category: 'Startup economic contribution',
    claim:
      'No actual AIGAMERIA economic contribution is verified: no actual revenue, wages, taxes, local supplier spend, foreign investment or host-country output evidence exists in the source record.',
    source:
      'Submission Dossier source audit and Economic Impact Evidence Register',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Missing evidence',
    verificationStatus: 'Missing',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'None',
    financialValue: null,
    supportingDocumentReference:
      'src/data/submissionDossier.ts — Chapter 22; src/data/startupVisaProfiles.ts — AIGAMERIA evidence',
    missingEvidence: [
      'Bank statements, invoices, payroll records, tax filings, incorporation records, signed partner agreements and an independent impact assessment.',
    ],
    traceIds: ['SRC-SUBMISSION-CH22', 'MIR-003'],
    dossierReferences: ['Chapter 2', 'Chapter 21', 'Chapter 22'],
    reviewerNotes:
      'Actual verified contribution count is zero; no projected benefit is reclassified as achieved.',
  },
  {
    id: 'EI-04',
    category: 'Direct and indirect job creation',
    claim: `Base Case assumes direct headcount grows from ${baseAssumptions.startingHeadcount} starting team members in FY2027 to ${y5.endingHeadcount} ending FTEs in FY2031 and ${y11.endingHeadcount} ending FTEs in FY2037; this is a forecast, not actual jobs created.`,
    source:
      'AIGAMERIA Financial Model 2027–2037 — SCENARIO_ASSUMPTIONS.base.headcountByYearEnd',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Forecast / assumption',
    verificationStatus: 'Forecast',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'Low',
    financialValue: null,
    supportingDocumentReference:
      'src/model/financialModel.ts — headcountByYearEnd; EVIDENCE_REGISTER EV-012',
    missingEvidence: [
      'Employment contracts, payroll registers, local job-creation records and independent job counts.',
    ],
    traceIds: ['EV-012', 'SRC-FINANCIAL-MODEL'],
    dossierReferences: ['Chapter 17', 'Chapter 18', 'Chapter 22'],
    claimGroup: 'direct-headcount',
    reviewerNotes:
      'Headcount is not a currency-denominated financial value; no indirect or induced job multiplier is modeled.',
  },
  {
    id: 'EI-05',
    category: 'Direct and indirect job creation',
    claim:
      'No actual direct employees or indirect job-creation multiplier is verified; the model counts direct headcount only and does not estimate supplier, induced or multiplier jobs.',
    source:
      'AIGAMERIA Financial Model 2027–2037 and Missing Information Register MIR-006',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Missing evidence',
    verificationStatus: 'Missing',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'None',
    financialValue: null,
    supportingDocumentReference:
      'src/model/financialModel.ts; src/data/registers.ts — MIR-006',
    missingEvidence: [
      'Payroll records, employment contracts, local hiring evidence, supplier-job estimates and an independent economic multiplier study.',
    ],
    traceIds: ['SRC-FINANCIAL-MODEL', 'MIR-006'],
    dossierReferences: ['Chapter 17', 'Chapter 22'],
    claimGroup: 'direct-headcount',
    reviewerNotes:
      'Indirect job creation is explicitly unquantified rather than inferred from direct headcount.',
  },
  {
    id: 'EI-06',
    category: 'Founder and team employment',
    claim: `Base Case starts with ${baseAssumptions.startingHeadcount} team members in FY2027; no named founders, employee contracts or full-time employment evidence are verified.`,
    source:
      'AIGAMERIA Financial Model 2027–2037 — startingHeadcount; Missing Information Register MIR-006',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Forecast / assumption',
    verificationStatus: 'Forecast',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027',
    confidence: 'Low',
    financialValue: null,
    supportingDocumentReference:
      'src/model/financialModel.ts — startingHeadcount; src/data/registers.ts — MIR-006',
    missingEvidence: [
      'Named founder/team list, employment contracts, payroll records, full-time commitment evidence and biographies.',
    ],
    traceIds: ['EV-012', 'MIR-006'],
    dossierReferences: ['Chapter 2', 'Chapter 17'],
    reviewerNotes:
      'Starting headcount is a planning assumption; no founder or employee is verified as currently employed.',
  },
  {
    id: 'EI-07',
    category: 'Founder and team employment',
    claim:
      'No verified founder or employee is employed by AIGAMERIA today; no payroll, contracts, biographies, equity or vesting records were supplied.',
    source:
      'Founder audit and Missing Information Register MIR-001, MIR-006',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Missing evidence',
    verificationStatus: 'Missing',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027',
    confidence: 'None',
    financialValue: null,
    supportingDocumentReference:
      'src/data/registers.ts — MIR-001, MIR-006; Submission chapter 2',
    missingEvidence: [
      'Employment contracts, payroll/tax records, founder CVs, IP assignments, cap table and equity/vesting documents.',
    ],
    traceIds: ['MIR-001', 'MIR-006'],
    dossierReferences: ['Chapter 2', 'Chapter 17'],
    reviewerNotes:
      'No founders or employees are claimed as current AIGAMERIA staff.',
  },
  {
    id: 'EI-08',
    category: 'Revenue projections and assumptions',
    claim: `Base Case projects ${compactUsd(y5.recognizedRevenue)} recognized revenue in FY2031 and EBITDA breakeven in ${baseScenario.ebitdaBreakevenYear ?? 'not in horizon'}; this is a projection, not achieved revenue.`,
    source:
      'AIGAMERIA Financial Model 2027–2037 — Base Case annual projection FY2031',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Forecast / assumption',
    verificationStatus: 'Forecast',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2031',
    confidence: 'Low',
    financialValue: {
      amount: y5.recognizedRevenue,
      currency: 'USD',
      basis: 'Projected',
    },
    supportingDocumentReference:
      'src/model/financialModel.ts — annual[4]; EVIDENCE_REGISTER EV-012',
    missingEvidence: [
      'Actual subscriber/revenue invoices, bank receipts, audited financial statements and evidence that recognized revenue is accrual-based and separate from Exit ARR.',
    ],
    traceIds: ['EV-012', 'SRC-FINANCIAL-MODEL'],
    dossierReferences: ['Chapter 18', 'Chapter 19'],
    claimGroup: 'base-recognized-revenue-2031',
    reviewerNotes:
      'Recognized accrual revenue is kept separate from Exit ARR, bookings and cash receipts; Base Case values come from the model.',
  },
  {
    id: 'EI-09',
    category: 'Revenue projections and assumptions',
    claim: `Base Case projects ${compactUsd(y11.recognizedRevenue)} recognized revenue in FY2037 with ${y11.ebitdaMarginPct.toFixed(1)}% EBITDA margin; this is a projection, not achieved revenue.`,
    source:
      'AIGAMERIA Financial Model 2027–2037 — Base Case annual projection FY2037',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Forecast / assumption',
    verificationStatus: 'Forecast',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2037',
    confidence: 'Low',
    financialValue: {
      amount: y11.recognizedRevenue,
      currency: 'USD',
      basis: 'Projected',
    },
    supportingDocumentReference:
      'src/model/financialModel.ts — annual[10]; EVIDENCE_REGISTER EV-012',
    missingEvidence: [
      'Actual multi-year revenue history, audited accounts, invoices, bank receipts and customer records.',
    ],
    traceIds: ['EV-012', 'SRC-FINANCIAL-MODEL'],
    dossierReferences: ['Chapter 18', 'Chapter 19'],
    claimGroup: 'base-recognized-revenue-2037',
    reviewerNotes:
      'FY2037 is an extension of the Year-5 baseline; no actual long-term revenue exists.',
  },
  {
    id: 'EI-10',
    category: 'Revenue projections and assumptions',
    claim: `Base Case FY2031 recognized revenue is modeled across five separate streams: consumer Pro ${compactUsd(y5.revConsumerPro)}, B2B SaaS ${compactUsd(y5.revB2bSaas)}, API infrastructure ${compactUsd(y5.revApiInfra)}, creator marketplace ${compactUsd(y5.revCreatorMarketplace)} and advertising/sponsorships/affiliate ${compactUsd(y5.revAdsSponsorsAffiliate)}; none is actual revenue.`,
    source:
      'AIGAMERIA Financial Model 2027–2037 — FY2031 revenue-stream breakdown',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Forecast / assumption',
    verificationStatus: 'Forecast',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2031',
    confidence: 'Low',
    financialValue: {
      amount: y5.recognizedRevenue,
      currency: 'USD',
      basis: 'Projected',
    },
    supportingDocumentReference:
      'src/model/financialModel.ts — annual[4] revenue streams; EVIDENCE_REGISTER EV-012',
    missingEvidence: [
      'Actual invoices, subscription billing records, signed B2B/API contracts, ad/sponsorship contracts and bank receipts for each stream.',
    ],
    traceIds: ['EV-012', 'SRC-FINANCIAL-MODEL'],
    dossierReferences: ['Chapter 13', 'Chapter 18', 'Chapter 19'],
    claimGroup: 'base-recognized-revenue-2031',
    reviewerNotes:
      'The five streams sum to recognized revenue in the model; they are not bookings, cash receipts or Exit ARR.',
  },
  {
    id: 'EI-11',
    category: 'Revenue projections and assumptions',
    claim:
      'No actual revenue, paid subscriber count, B2B contract, invoice, bank receipt or audited financial statement is verified; all revenue figures are model projections.',
    source:
      'Missing Information Register MIR-005 and EVIDENCE_REGISTER EV-010',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Missing evidence',
    verificationStatus: 'Missing',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'None',
    financialValue: null,
    supportingDocumentReference:
      'src/data/registers.ts — MIR-005, EV-010; Submission chapter 18',
    missingEvidence: [
      'Audited accounts, bank statements, invoices, subscription billing records, signed B2B/API contracts and customer receipts.',
    ],
    traceIds: ['MIR-005', 'EV-010'],
    dossierReferences: ['Chapter 13', 'Chapter 18'],
    reviewerNotes:
      'No actual revenue is verified; projected revenue remains classified as FORECAST.',
  },
  {
    id: 'EI-12',
    category: 'Foreign investment and capital inflows',
    claim: `Base Case illustrative funding schedule totals ${compactUsd(totalIllustrativeFunding)} across ${fundingSchedule.length} uncommitted tranches (${fundingSchedule
      .map((tranche) => `${tranche.label} ${compactUsd(tranche.amount)} at month ${tranche.month}`)
      .join('; ')}); none is committed or received.`,
    source:
      'AIGAMERIA Financial Model 2027–2037 — Base Case illustrative fundingSchedule',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Forecast / assumption',
    verificationStatus: 'Forecast',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2031',
    confidence: 'Low',
    financialValue: {
      amount: totalIllustrativeFunding,
      currency: 'USD',
      basis: 'Projected',
    },
    supportingDocumentReference:
      'src/model/financialModel.ts — assumptions.fundingSchedule; EVIDENCE_REGISTER EV-012',
    missingEvidence: [
      'Signed term sheets, investor commitments, bank/wire receipts, cap table and actual capital inflows.',
    ],
    traceIds: ['EV-012', 'SRC-FINANCIAL-MODEL'],
    dossierReferences: ['Chapter 20'],
    claimGroup: 'base-capital-inflows',
    reviewerNotes:
      'Tranches are illustrative and uncommitted; total is USD and not actual funding raised.',
  },
  {
    id: 'EI-13',
    category: 'Foreign investment and capital inflows',
    claim:
      'AIGAMERIA proposes a £250,000 milestone-gated investment request; instrument, valuation, equity, repayment terms and investor rights are not fixed, and the amount is not committed or received.',
    source:
      'AIGAMERIA Submission Dossier — Chapter 20 £250,000 Investment Proposition',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Founder declaration',
    verificationStatus: 'Founder-declared',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2028',
    confidence: 'Low',
    financialValue: {
      amount: 250_000,
      currency: 'GBP',
      basis: 'Estimated',
    },
    supportingDocumentReference:
      'src/data/submissionDossier.ts — investmentExtras(); Submission chapter 20',
    missingEvidence: [
      'Investor commitment, signed term sheet, instrument/valuation/equity terms and receipt of funds.',
    ],
    traceIds: ['SRC-SUBMISSION-CH20'],
    dossierReferences: ['Chapter 20'],
    claimGroup: 'investment-proposition-250k',
    reviewerNotes:
      'Management proposal, not committed spend or received capital; GBP is retained and not converted because no exchange rate is assumed.',
  },
  {
    id: 'EI-14',
    category: 'Foreign investment and capital inflows',
    claim:
      'No actual foreign investment or capital inflow is verified; no bank statement, wire receipt, investor subscription or foreign-direct-investment filing is present.',
    source:
      'Missing Information Register MIR-001, MIR-003 and EVIDENCE_REGISTER EV-010',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Missing evidence',
    verificationStatus: 'Missing',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'None',
    financialValue: null,
    supportingDocumentReference:
      'src/data/registers.ts — MIR-001, MIR-003, EV-010; Submission chapter 20',
    missingEvidence: [
      'Bank/wire receipts, investor subscription documents, cap table, foreign-investment/company filings and audited opening cash.',
    ],
    traceIds: ['MIR-001', 'EV-010'],
    dossierReferences: ['Chapter 2', 'Chapter 20'],
    reviewerNotes:
      'No capital inflow is classified as actual; both the £250,000 proposal and model funding schedule remain uncommitted.',
  },
  {
    id: 'EI-15',
    category: 'Tax contributions',
    claim: `Base Case applies a ${(baseAssumptions.taxRateIfProfitable * 100).toFixed(0)}% tax rate only when EBITDA is positive; projected FY2031 corporate tax provision is ${compactUsd(y5Taxes)} (modeled, not paid).`,
    source:
      'AIGAMERIA Financial Model 2027–2037 — monthly taxes, FY2031',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Forecast / assumption',
    verificationStatus: 'Forecast',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2031',
    confidence: 'Low',
    financialValue: {
      amount: y5Taxes,
      currency: 'USD',
      basis: 'Projected',
    },
    supportingDocumentReference:
      'src/model/financialModel.ts — taxes; EVIDENCE_REGISTER EV-012',
    missingEvidence: [
      'Actual tax returns, VAT/sales-tax filings, payroll-tax records, tax receipts and jurisdiction-specific tax advice.',
    ],
    traceIds: ['EV-012', 'SRC-FINANCIAL-MODEL'],
    dossierReferences: ['Chapter 17', 'Chapter 18'],
    claimGroup: 'base-tax-2031',
    reviewerNotes:
      'Corporate tax provision only; indirect taxes such as VAT, sales tax and payroll tax are not modeled.',
  },
  {
    id: 'EI-16',
    category: 'Tax contributions',
    claim:
      'No actual tax contribution (corporate income tax, VAT/sales tax, payroll tax or local business tax) is verified in any host country.',
    source:
      'Missing Information Register MIR-003 and source audit; AIGAMERIA Financial Model tax assumption',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Missing evidence',
    verificationStatus: 'Missing',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'None',
    financialValue: null,
    supportingDocumentReference:
      'src/data/registers.ts — MIR-003; src/model/financialModel.ts',
    missingEvidence: [
      'Tax registrations, filed returns, payment receipts, payroll-tax records and local tax advice.',
    ],
    traceIds: ['MIR-003', 'SRC-FINANCIAL-MODEL'],
    dossierReferences: ['Chapter 17', 'Chapter 22'],
    reviewerNotes:
      'Model assumes 21% tax on positive EBITDA only; no actual jurisdiction or tax paid is verified.',
  },
  {
    id: 'EI-17',
    category: 'Export potential',
    claim: `Base Case FY2037 global recognized revenue is projected at ${compactUsd(y11.recognizedRevenue)}, but the model does not separate export revenue by country or region; export potential is not quantified as an achieved figure.`,
    source:
      'AIGAMERIA Financial Model 2027–2037 — FY2037 recognized revenue; no geographic split',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Forecast / assumption',
    verificationStatus: 'Forecast',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2037',
    confidence: 'Low',
    financialValue: {
      amount: y11.recognizedRevenue,
      currency: 'USD',
      basis: 'Projected',
    },
    supportingDocumentReference:
      'src/model/financialModel.ts — annual[10]; Submission chapter 22',
    missingEvidence: [
      'Country/region revenue split, export invoices, customs/export records, transfer-pricing review and local customer contracts.',
    ],
    traceIds: ['EV-012', 'SRC-FINANCIAL-MODEL', 'SRC-SUBMISSION-CH22'],
    dossierReferences: ['Chapter 15', 'Chapter 19', 'Chapter 22'],
    claimGroup: 'base-recognized-revenue-2037',
    reviewerNotes:
      'Global revenue is not the same as export revenue; no geography-level model exists.',
  },
  {
    id: 'EI-18',
    category: 'Export potential',
    claim:
      'No export revenue, cross-border customer contract, export invoice or country-level market-entry evidence is verified.',
    source:
      'Missing Information Register MIR-005 and MIR-007; source audit',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Missing evidence',
    verificationStatus: 'Missing',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'None',
    financialValue: null,
    supportingDocumentReference:
      'src/data/registers.ts — MIR-005, MIR-007; Submission chapter 15',
    missingEvidence: [
      'Export invoices, customs/export documentation, customer contracts, local market studies and foreign revenue records.',
    ],
    traceIds: ['MIR-005', 'MIR-007'],
    dossierReferences: ['Chapter 15', 'Chapter 22'],
    reviewerNotes:
      'No export potential is claimed as achieved; country-level expansion remains a planning assumption.',
  },
  {
    id: 'EI-19',
    category: 'International market expansion',
    claim:
      'Global consumer game software market generated approximately USD 201.60B in 2025 and is estimated at USD 213.9B–USD 216.9B in 2026 across 3.70 billion players; this is a third-party Newzoo estimate used as macro context, not AIGAMERIA revenue.',
    source:
      'Newzoo Global Games Market Report — REFERENCES REF-01; EVIDENCE_REGISTER EV-002',
    sourceUrl: NEWZOO_URL,
    evidenceType: 'Verified fact',
    verificationStatus: 'Verified',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: '2025',
    confidence: 'High',
    financialValue: {
      amount: 201_600_000_000,
      currency: 'USD',
      basis: 'Estimated',
    },
    supportingDocumentReference:
      'src/data/registers.ts — REF-01, EV-002',
    missingEvidence: [
      'AIGAMERIA country-level revenue, local entities, local customers and market-share evidence remain missing.',
    ],
    traceIds: ['EV-002', 'REF-01'],
    dossierReferences: ['Chapter 4', 'Chapter 6', 'Chapter 15'],
    claimGroup: 'macro-global-games-market',
    reviewerNotes:
      'Third-party market estimate used as macro context; it is not AIGAMERIA TAM, revenue or a verified AIGAMERIA market position.',
  },
  {
    id: 'EI-20',
    category: 'International market expansion',
    claim: `Base Case assumes international market expansion and models ${compactUsd(y11.recognizedRevenue)} FY2037 global recognized revenue, but does not identify target countries, local entities, local hiring or a geography-level revenue split.`,
    source:
      'AIGAMERIA Financial Model 2027–2037 — FY2037 recognized revenue; no geographic breakdown',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Forecast / assumption',
    verificationStatus: 'Forecast',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2037',
    confidence: 'Low',
    financialValue: {
      amount: y11.recognizedRevenue,
      currency: 'USD',
      basis: 'Projected',
    },
    supportingDocumentReference:
      'src/model/financialModel.ts — annual[10]; Submission chapter 15',
    missingEvidence: [
      'Country/region revenue split, local entity registrations, market-entry agreements, local hiring and local regulatory/tax advice.',
    ],
    traceIds: ['EV-012', 'SRC-FINANCIAL-MODEL', 'SRC-SUBMISSION-CH22'],
    dossierReferences: ['Chapter 15', 'Chapter 22'],
    claimGroup: 'base-recognized-revenue-2037',
    reviewerNotes:
      'International expansion is an assumption only; no local entity, customer or revenue is verified.',
  },
  {
    id: 'EI-21',
    category: 'International market expansion',
    claim:
      'No local entity, local employee, local customer, market-entry agreement or country-level revenue is verified in any host market.',
    source:
      'Missing Information Register MIR-001, MIR-006, MIR-007; source audit',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Missing evidence',
    verificationStatus: 'Missing',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'None',
    financialValue: null,
    supportingDocumentReference:
      'src/data/registers.ts — MIR-001, MIR-006, MIR-007; Submission chapter 15',
    missingEvidence: [
      'Local incorporation, local employment/payroll, local customer contracts, market-entry legal/tax advice and country revenue reports.',
    ],
    traceIds: ['MIR-001', 'MIR-006', 'MIR-007'],
    dossierReferences: ['Chapter 15', 'Chapter 21'],
    reviewerNotes:
      'No host-market entity or revenue is verified; international expansion remains a forecast.',
  },
  {
    id: 'EI-22',
    category: 'Innovation and technology transfer',
    claim:
      'Global AI in Gaming market is estimated at USD 4.40B in 2025 and USD 5.80B in 2026, projected to reach USD 51.30B by 2033 at 36.1% CAGR; this is a third-party Grand View Research estimate, not AIGAMERIA revenue.',
    source:
      'Grand View Research — AI in Gaming Market Report; REFERENCES REF-02; EVIDENCE_REGISTER EV-004',
    sourceUrl: GRAND_VIEW_AI_GAMING_URL,
    evidenceType: 'Verified fact',
    verificationStatus: 'Verified',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: '2025',
    confidence: 'High',
    financialValue: {
      amount: 4_400_000_000,
      currency: 'USD',
      basis: 'Estimated',
    },
    supportingDocumentReference:
      'src/data/registers.ts — REF-02, EV-004',
    missingEvidence: [
      'AIGAMERIA technology-transfer agreement, patent/licence, research publication and independent technical review remain missing.',
    ],
    traceIds: ['EV-004', 'REF-02'],
    dossierReferences: ['Chapter 6', 'Chapter 11'],
    claimGroup: 'macro-ai-gaming-market',
    reviewerNotes:
      'Third-party market estimate used as macro context; it is not evidence that AIGAMERIA owns transferable technology or revenue.',
  },
  {
    id: 'EI-23',
    category: 'Innovation and technology transfer',
    claim:
      'AIGAMERIA technical strategy documents a four-layer intelligence architecture, multi-model routing and RAG/patch ingestion; no production repository, commit history, benchmark or technology-transfer agreement is verified.',
    source:
      'AIGAMERIA Technology and AI Architecture — Submission chapters 7 and 11; EVIDENCE_REGISTER EV-013 (CONCEPT)',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Documentary evidence',
    verificationStatus: 'Documented',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'Low',
    financialValue: null,
    supportingDocumentReference:
      'src/data/chapters/part2_products_tech.ts; src/data/cinematicContent.ts; Submission chapter 11',
    missingEvidence: [
      'GitHub repository, commit history, architecture tests, benchmark results, patents, IP assignments and technology-transfer agreements.',
    ],
    traceIds: ['EV-013', 'SRC-SUBMISSION-CH11'],
    dossierReferences: ['Chapter 7', 'Chapter 11'],
    reviewerNotes:
      'Target architecture, not implemented code; EV-013 is CONCEPT and no technology transfer is claimed.',
  },
  {
    id: 'EI-24',
    category: 'Innovation and technology transfer',
    claim:
      'No technology-transfer agreement, IP assignment, patent, licence revenue, published research or independent technical validation is verified.',
    source:
      'Missing Information Register MIR-001, MIR-002 and MIR-008; source audit',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Missing evidence',
    verificationStatus: 'Missing',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'None',
    financialValue: null,
    supportingDocumentReference:
      'src/data/registers.ts — MIR-001, MIR-002, MIR-008; Submission chapter 11',
    missingEvidence: [
      'IP assignments, patent filings, transfer/licensing agreements, repository evidence, test reports and independent technical review.',
    ],
    traceIds: ['MIR-001', 'MIR-002', 'MIR-008'],
    dossierReferences: ['Chapter 2', 'Chapter 11', 'Chapter 22'],
    reviewerNotes:
      'No technology-transfer activity or value is verified; no IP value is invented.',
  },
  {
    id: 'EI-25',
    category: 'Local supplier and business partnerships',
    claim:
      'Source audit records zero signed partnerships, publisher API agreements, HTML5 content licences or local supplier contracts; B2B pilots and HTML5 licensing remain assumptions.',
    source:
      'Missing Information Register MIR-007 and EVIDENCE_REGISTER EV-010',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Documentary evidence',
    verificationStatus: 'Documented',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'Medium',
    financialValue: null,
    supportingDocumentReference:
      'src/data/registers.ts — MIR-007, EV-010; Submission chapter 16',
    missingEvidence: [
      'Executed supplier/partner agreements, LOIs, invoices, procurement records and local supplier spend.',
    ],
    traceIds: ['MIR-007', 'EV-010'],
    dossierReferences: ['Chapter 16', 'Chapter 22'],
    reviewerNotes:
      'Documentary evidence of absence only; no signed partner, supplier or local procurement relationship is claimed.',
  },
  {
    id: 'EI-26',
    category: 'Local supplier and business partnerships',
    claim:
      'No local supplier spend, partner revenue, procurement contract or signed business partnership is verified.',
    source:
      'Missing Information Register MIR-007 and AIGAMERIA Financial Model supplier assumptions',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Missing evidence',
    verificationStatus: 'Missing',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'None',
    financialValue: null,
    supportingDocumentReference:
      'src/data/registers.ts — MIR-007; src/model/financialModel.ts',
    missingEvidence: [
      'Supplier contracts, invoices, local procurement spend, partner agreements and payment records.',
    ],
    traceIds: ['MIR-007', 'SRC-FINANCIAL-MODEL'],
    dossierReferences: ['Chapter 16', 'Chapter 22'],
    reviewerNotes:
      'No local supplier or partner spend is verified; B2B pilots remain assumptions.',
  },
  {
    id: 'EI-27',
    category: 'Economic multipliers and indirect benefits',
    claim:
      'AIGAMERIA’s planned 12-pillar ecosystem is expected to create network effects and indirect local economic benefits; no quantified multiplier, supplier/induced job estimate or local-budget study exists.',
    source:
      'AIGAMERIA strategic plan narrative — internal, no external validation',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Unverified claim',
    verificationStatus: 'Unverified',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'Low',
    financialValue: null,
    supportingDocumentReference:
      'Submission chapters 7 and 22; EVIDENCE_REGISTER EV-011',
    missingEvidence: [
      'Independent economic multiplier study, local supplier/job data, input-output assumptions and measured local spend.',
    ],
    traceIds: ['EV-011', 'SRC-SUBMISSION-CH22'],
    dossierReferences: ['Chapter 7', 'Chapter 22'],
    reviewerNotes:
      'No multiplier is invented; the model does not estimate indirect jobs or induced effects.',
  },
  {
    id: 'EI-28',
    category: 'Economic multipliers and indirect benefits',
    claim:
      'No economic multiplier, indirect/induced job estimate or independent local economic impact assessment is verified.',
    source:
      'Missing Information Register MIR-005 and AIGAMERIA Financial Model; source audit',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Missing evidence',
    verificationStatus: 'Missing',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'None',
    financialValue: null,
    supportingDocumentReference:
      'src/data/registers.ts — MIR-005; src/model/financialModel.ts; Submission chapter 22',
    missingEvidence: [
      'Independent multiplier/impact study, supplier and payroll data, local tax/spend records and local partner evidence.',
    ],
    traceIds: ['MIR-005', 'SRC-FINANCIAL-MODEL'],
    dossierReferences: ['Chapter 22'],
    reviewerNotes:
      'No indirect or induced benefit is quantified; all multiplier claims remain missing evidence.',
  },
  {
    id: 'EI-29',
    category: 'Long-term sustainability and scalability',
    claim: `Base Case models EBITDA breakeven in ${baseScenario.ebitdaBreakevenYear ?? 'not in horizon'} and FY2037 EBITDA margin of ${y11.ebitdaMarginPct.toFixed(1)}% with projected ending cash of ${compactUsd(y11.endingCash)}; this is a projection, not audited sustainability.`,
    source:
      'AIGAMERIA Financial Model 2027–2037 — Base Case annual projection FY2037',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Forecast / assumption',
    verificationStatus: 'Forecast',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2037',
    confidence: 'Low',
    financialValue: {
      amount: y11.endingCash,
      currency: 'USD',
      basis: 'Projected',
    },
    supportingDocumentReference:
      'src/model/financialModel.ts — annual[10], ebitdaBreakevenYear; EVIDENCE_REGISTER EV-012',
    missingEvidence: [
      'Audited financial statements, going-concern review, actual operating history, cash receipts, tax filings and independent model audit.',
    ],
    traceIds: ['EV-012', 'SRC-FINANCIAL-MODEL'],
    dossierReferences: ['Chapter 18', 'Chapter 19', 'Chapter 22'],
    claimGroup: 'base-sustainability-2037',
    reviewerNotes:
      'Ending cash is a model projection; it is not cash in bank or audited going-concern evidence.',
  },
  {
    id: 'EI-30',
    category: 'Long-term sustainability and scalability',
    claim:
      'No operating history, audited financial statements, tax filings, cash-runway actuals or independent scalability review are verified; all long-term figures are projections.',
    source:
      'Missing Information Register MIR-001 to MIR-003 and EVIDENCE_REGISTER EV-009',
    sourceUrl: INTERNAL_REPO_URL,
    evidenceType: 'Missing evidence',
    verificationStatus: 'Missing',
    evidenceDate: ECONOMIC_EVIDENCE_AS_OF,
    reportingPeriod: 'FY2027–FY2037',
    confidence: 'None',
    financialValue: null,
    supportingDocumentReference:
      'src/data/registers.ts — MIR-001, MIR-002, MIR-003, EV-009; Submission chapter 18',
    missingEvidence: [
      'Audited accounts, bank statements, actual profit-and-loss and cash-flow records, tax returns, independent review and real operating history.',
    ],
    traceIds: ['MIR-001', 'MIR-003', 'EV-009'],
    dossierReferences: ['Chapter 18', 'Chapter 19'],
    reviewerNotes:
      'No long-term sustainability or scalability claim is verified; projections remain conditional.',
  },
];

export const ECONOMIC_IMPACT_EVIDENCE: EconomicImpactEvidenceItem[] =
  ECONOMIC_IMPACT_EVIDENCE_ITEMS.map((item) => ({
    ...item,
    financialValue: item.financialValue
      ? normalizeFinancialValue(item.financialValue)
      : null,
  }));

export function getCategorySummaries(
  items: EconomicImpactEvidenceItem[] = ECONOMIC_IMPACT_EVIDENCE
): EconomicCategorySummary[] {
  return ECONOMIC_IMPACT_CATEGORIES.map((category) => {
    const matching = items.filter((item) => item.category === category);
    const countType = (type: EconomicEvidenceType) =>
      matching.filter((item) => item.evidenceType === type).length;
    const missingEvidenceItems = countType('Missing evidence');
    const warnings = matching
      .filter((item) => item.missingEvidence.length > 0)
      .map((item) => `${item.id}: ${item.missingEvidence[0]}`);
    return {
      category,
      itemCount: matching.length,
      verifiedFacts: countType('Verified fact'),
      documentaryEvidence: countType('Documentary evidence'),
      founderDeclarations: countType('Founder declaration'),
      forecasts: countType('Forecast / assumption'),
      unverifiedClaims: countType('Unverified claim'),
      missingEvidenceItems,
      missingRequirementCount: matching.reduce(
        (total, item) => total + item.missingEvidence.length,
        0
      ),
      financialValueCount: matching.filter((item) => item.financialValue).length,
      completenessPct:
        matching.length > 0
          ? Math.round(
              ((matching.length - missingEvidenceItems) / matching.length) * 100
            )
          : 0,
      warnings,
    };
  });
}

export function getMissingWarnings(
  items: EconomicImpactEvidenceItem[] = ECONOMIC_IMPACT_EVIDENCE
): EconomicMissingWarning[] {
  return items
    .filter((item) => item.evidenceType === 'Missing evidence')
    .map((item) => ({
      id: item.id,
      category: item.category,
      claim: item.claim,
      missingEvidence: item.missingEvidence,
      reviewerNotes: item.reviewerNotes,
    }));
}

export function detectEconomicValueConflicts(
  items: EconomicImpactEvidenceItem[] = ECONOMIC_IMPACT_EVIDENCE
): string[] {
  const groups = new Map<string, EconomicImpactEvidenceItem[]>();
  for (const item of items) {
    if (!item.claimGroup || !item.financialValue) continue;
    const key = `${item.claimGroup}|${item.reportingPeriod}|${item.financialValue.currency}`;
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }
  const issues: string[] = [];
  for (const [key, group] of groups) {
    if (group.length < 2) continue;
    const first = group[0].financialValue;
    if (!first) continue;
    for (const item of group.slice(1)) {
      const value = item.financialValue;
      if (!value) continue;
      if (value.basis !== first.basis) {
        issues.push(
          `Conflicting value basis for ${key}: ${group[0].id} ${first.basis} vs ${item.id} ${value.basis}`
        );
      }
      if (Math.abs(value.amount - first.amount) > 0.01) {
        issues.push(
          `Conflicting financial value for ${key}: ${group[0].id} ${first.amount} vs ${item.id} ${value.amount}`
        );
      }
    }
  }
  return issues;
}

export function validateEconomicImpactRegister(
  items: EconomicImpactEvidenceItem[] = ECONOMIC_IMPACT_EVIDENCE
): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  const categoriesPresent = new Set(items.map((item) => item.category));

  for (const category of ECONOMIC_IMPACT_CATEGORIES) {
    if (!categoriesPresent.has(category)) {
      issues.push(`Missing evidence category: ${category}`);
    }
    if (
      !items.some(
        (item) =>
          item.category === category && item.evidenceType === 'Missing evidence'
      )
    ) {
      issues.push(
        `Category ${category} must explicitly identify missing evidence`
      );
    }
  }

  for (const item of items) {
    if (ids.has(item.id)) issues.push(`Duplicate evidence ID: ${item.id}`);
    ids.add(item.id);
    if (!/^EI-\d{2}$/.test(item.id)) {
      issues.push(`${item.id}: evidence ID must match EI-00 format`);
    }
    if (!ECONOMIC_IMPACT_CATEGORIES.includes(item.category)) {
      issues.push(`${item.id}: unknown economic impact category`);
    }
    if (!ECONOMIC_EVIDENCE_TYPES.includes(item.evidenceType)) {
      issues.push(`${item.id}: unknown evidence type`);
    }
    if (
      STATUS_BY_TYPE[item.evidenceType] !== item.verificationStatus
    ) {
      issues.push(
        `${item.id}: verificationStatus must be ${STATUS_BY_TYPE[item.evidenceType]} for ${item.evidenceType}`
      );
    }
    if (item.claim.trim().length < 20) {
      issues.push(`${item.id}: claim is missing or too short`);
    }
    if (item.source.trim().length < 3) {
      issues.push(`${item.id}: source is missing`);
    }
    if (!isApprovedEconomicSourceUrl(item.sourceUrl)) {
      issues.push(`${item.id}: invalid source URL (${item.sourceUrl})`);
    }
    if (!isValidVisaDate(item.evidenceDate)) {
      issues.push(`${item.id}: evidenceDate must be an ISO date`);
    } else if (item.evidenceDate > ECONOMIC_EVIDENCE_AS_OF) {
      issues.push(
        `${item.id}: evidenceDate cannot be after ${ECONOMIC_EVIDENCE_AS_OF}`
      );
    }
    if (!isValidEconomicPeriod(item.reportingPeriod)) {
      issues.push(
        `${item.id}: inconsistent reporting period (${item.reportingPeriod})`
      );
    }
    if (!['High', 'Medium', 'Low', 'None'].includes(item.confidence)) {
      issues.push(`${item.id}: invalid confidence level`);
    }
    if (item.supportingDocumentReference.trim().length < 3) {
      issues.push(`${item.id}: supporting document reference is missing`);
    }
    if (!Array.isArray(item.missingEvidence) || item.missingEvidence.length === 0) {
      issues.push(`${item.id}: missing evidence requirements are missing`);
    }
    if (!Array.isArray(item.traceIds) || item.traceIds.length === 0) {
      issues.push(`${item.id}: unsupported financial claim has no source trace`);
    } else {
      for (const traceId of item.traceIds) {
        if (!isKnownTraceId(traceId)) {
          issues.push(`${item.id}: unsupported financial claim trace ${traceId}`);
        }
      }
    }
    if (
      !Array.isArray(item.dossierReferences) ||
      item.dossierReferences.length === 0
    ) {
      issues.push(`${item.id}: broken dossier reference is missing`);
    } else {
      for (const reference of item.dossierReferences) {
        const match = CHAPTER_PATTERN.exec(reference);
        if (!match || Number(match[1]) < 1 || Number(match[1]) > 22) {
          issues.push(`${item.id}: broken dossier reference ${reference}`);
        }
      }
    }
    if (item.reviewerNotes.trim().length < 10) {
      issues.push(`${item.id}: reviewer notes are missing`);
    }
    if (item.evidenceType === 'Missing evidence') {
      if (item.confidence !== 'None') {
        issues.push(`${item.id}: missing evidence must have confidence None`);
      }
      if (item.financialValue !== null) {
        issues.push(`${item.id}: missing evidence cannot have a financial value`);
      }
    }
    if (item.financialValue) {
      const value = item.financialValue;
      if (
        !Number.isFinite(value.amount) ||
        value.amount < 0
      ) {
        issues.push(`${item.id}: financial value must be non-negative`);
      }
      if (!ECONOMIC_EVIDENCE_CURRENCIES.includes(value.currency)) {
        issues.push(`${item.id}: invalid currency (${value.currency})`);
      }
      if (!['Actual', 'Projected', 'Estimated'].includes(value.basis)) {
        issues.push(`${item.id}: invalid financial value basis`);
      }
      if (item.evidenceType === 'Forecast / assumption' && value.basis !== 'Projected') {
        issues.push(`${item.id}: forecast must be classified Projected, not ${value.basis}`);
      }
      if (
        value.basis === 'Actual' &&
        !['Verified fact', 'Documentary evidence'].includes(item.evidenceType)
      ) {
        issues.push(
          `${item.id}: ${item.evidenceType} cannot be classified as Actual`
        );
      }
      if (
        item.traceIds.includes('SRC-FINANCIAL-MODEL') &&
        value.currency !== 'USD'
      ) {
        issues.push(
          `${item.id}: financial model values must be normalized to USD`
        );
      }
      if (
        item.traceIds.includes('SRC-SUBMISSION-CH20') &&
        !item.traceIds.includes('SRC-FINANCIAL-MODEL') &&
        value.currency !== 'GBP'
      ) {
        issues.push(`${item.id}: £250,000 proposition must remain GBP`);
      }
    }
    if (
      VALUE_REQUIRED_CATEGORIES.includes(item.category) &&
      item.evidenceType !== 'Missing evidence' &&
      item.financialValue === null
    ) {
      issues.push(
        `${item.id}: ${item.category} requires a financial value or Missing evidence classification`
      );
    }
  }
  issues.push(...detectEconomicValueConflicts(items));
  return issues;
}

export function getEconomicImpactSummary(
  items: EconomicImpactEvidenceItem[] = ECONOMIC_IMPACT_EVIDENCE
): EconomicImpactSummary {
  const countsByType = ECONOMIC_EVIDENCE_TYPES.reduce(
    (counts, type) => {
      counts[type] = items.filter((item) => item.evidenceType === type).length;
      return counts;
    },
    {} as Record<EconomicEvidenceType, number>
  );
  const financialValuesByBasis: Record<EconomicValueBasis, number> = {
    Actual: 0,
    Projected: 0,
    Estimated: 0,
  };
  const financialValuesByCurrency: Record<string, number> = {};
  let financialValueCount = 0;
  for (const item of items) {
    if (!item.financialValue) continue;
    financialValueCount += 1;
    financialValuesByBasis[item.financialValue.basis] += 1;
    financialValuesByCurrency[item.financialValue.currency] =
      (financialValuesByCurrency[item.financialValue.currency] ?? 0) + 1;
  }
  const categorySummaries = getCategorySummaries(items);
  const missingEvidenceItemCount = countsByType['Missing evidence'];
  const missingRequirementCount = items.reduce(
    (total, item) => total + item.missingEvidence.length,
    0
  );
  return {
    totalItems: items.length,
    categoryCount: ECONOMIC_IMPACT_CATEGORIES.length,
    coveredCategories: new Set(items.map((item) => item.category)).size,
    actualVerifiedContributionCount: items.filter(
      (item) =>
        item.evidenceType === 'Verified fact' &&
        item.financialValue?.basis === 'Actual'
    ).length,
    missingEvidenceItemCount,
    missingRequirementCount,
    financialValueCount,
    financialValuesByBasis,
    financialValuesByCurrency,
    completenessPct:
      items.length > 0
        ? Math.round(
            ((items.length - missingEvidenceItemCount) / items.length) * 100
          )
        : 0,
    countsByType,
    categorySummaries,
    warnings: getMissingWarnings(items),
    validationIssues: validateEconomicImpactRegister(items),
  };
}
