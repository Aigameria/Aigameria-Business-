import {
  EVIDENCE_REGISTER,
  KPI_FRAMEWORK,
  RISK_REGISTER,
  ROADMAP_MILESTONES,
} from './registers';
import {
  COMMERCIAL_OPPORTUNITIES,
  REVENUE_STREAM_MODELS,
  STRATEGY_DELIVERABLES,
  B2B_PIPELINE_STAGES,
  HIRING_ROADMAP,
} from './revenueArchitecture';
import {
  MARKET_EVIDENCE,
  buildMarketSizingModel,
  buildSegmentModels,
  COMPETITOR_PROFILES,
  PARTNERSHIP_TARGETS,
  MARKET_ENTRY_RECOMMENDATIONS,
} from './marketIntelligence';
import {
  PRODUCT_READINESS,
  PRODUCT_STATUS_SUMMARY,
  PRODUCT_AREA_MAP,
  TECHNOLOGY_ROADMAP,
} from './productReadiness';
import {
  COMPLIANCE_MATRIX,
  LEGAL_RISK_REGISTER,
  LICENSING_DEPENDENCIES,
  DATA_GOVERNANCE_POLICY,
} from './legalRisk';
import { SCENARIO_ASSUMPTIONS, runAllScenarios } from '../model/financialModel';
import { SCENES } from './cinematicContent';

export const BUSINESS_OS_VERSION = '1.0.0';
export const BUSINESS_OS_AS_OF = '2026-12-22';

export type EvidenceClassification =
  | 'VERIFIED FACT'
  | 'MEASURED DATA'
  | 'THIRD-PARTY EVIDENCE'
  | 'MANAGEMENT ASSUMPTION'
  | 'FORECAST'
  | 'STRATEGIC HYPOTHESIS'
  | 'PENDING VALIDATION';

export type RecordStatus =
  | 'Verified'
  | 'Measured'
  | 'Forecast'
  | 'Planned'
  | 'In Development'
  | 'Beta'
  | 'Concept'
  | 'Not Connected'
  | 'Not Started'
  | 'Completed'
  | 'Pending Validation';

export type Confidence = 'High' | 'Medium' | 'Low';

export interface UnifiedRecord {
  id: string;
  status: RecordStatus;
  owner: string;
  lastUpdated: string;
  source: string;
  evidenceClassification: EvidenceClassification;
  confidence: Confidence;
}

export interface BusinessUnit extends UnifiedRecord {
  name: string;
  description: string;
  destinationId: string;
}

export const BUSINESS_UNITS: BusinessUnit[] = [
  { id: 'BU-01', name: 'Executive Command', destinationId: 'executive-command', description: 'Company state, priorities and executive briefings.', status: 'Planned', owner: 'Founder / CEO', lastUpdated: BUSINESS_OS_AS_OF, source: 'Business OS architecture', evidenceClassification: 'MANAGEMENT ASSUMPTION', confidence: 'Medium' },
  { id: 'BU-02', name: 'Financial Intelligence', destinationId: 'financial-intelligence', description: 'Financial model, scenarios, stress tests and Monte Carlo.', status: 'Forecast', owner: 'Finance lead', lastUpdated: BUSINESS_OS_AS_OF, source: 'financialModel.ts', evidenceClassification: 'FORECAST', confidence: 'Medium' },
  { id: 'BU-03', name: 'Global Market Intelligence', destinationId: 'market-intelligence', description: 'Sourced market evidence, TAM/SAM/SOM and competitors.', status: 'Planned', owner: 'Market research lead', lastUpdated: BUSINESS_OS_AS_OF, source: 'marketIntelligence.ts', evidenceClassification: 'THIRD-PARTY EVIDENCE', confidence: 'Medium' },
  { id: 'BU-04', name: 'Product & Technology', destinationId: 'product-technology', description: 'Product readiness and dependency-aware technology roadmap.', status: 'Planned', owner: 'Product / AI engineering lead', lastUpdated: BUSINESS_OS_AS_OF, source: 'productReadiness.ts', evidenceClassification: 'MANAGEMENT ASSUMPTION', confidence: 'Low' },
  { id: 'BU-05', name: 'Revenue & Growth', destinationId: 'revenue-growth', description: 'Revenue streams, pricing, flywheel and acquisition economics.', status: 'Forecast', owner: 'Growth lead', lastUpdated: BUSINESS_OS_AS_OF, source: 'revenueArchitecture.ts', evidenceClassification: 'FORECAST', confidence: 'Medium' },
  { id: 'BU-06', name: 'Partnership & Enterprise', destinationId: 'partnership-enterprise', description: 'Funding, B2B pipeline, partnerships and investor value.', status: 'Planned', owner: 'Founder / Partnerships', lastUpdated: BUSINESS_OS_AS_OF, source: 'revenueArchitecture.ts + marketIntelligence.ts', evidenceClassification: 'MANAGEMENT ASSUMPTION', confidence: 'Low' },
  { id: 'BU-07', name: 'Legal & Risk', destinationId: 'legal-risk', description: 'Compliance, licensing, privacy and legal risk.', status: 'Pending Validation', owner: 'General counsel / external counsel', lastUpdated: BUSINESS_OS_AS_OF, source: 'legalRisk.ts', evidenceClassification: 'PENDING VALIDATION', confidence: 'Low' },
  { id: 'BU-08', name: 'Operations', destinationId: 'operations', description: 'Initiatives, milestones, tasks, approvals and execution.', status: 'Planned', owner: 'Operations lead', lastUpdated: BUSINESS_OS_AS_OF, source: 'Business OS execution layer', evidenceClassification: 'MANAGEMENT ASSUMPTION', confidence: 'Medium' },
  { id: 'BU-09', name: 'Investor Relations', destinationId: 'investor-presentation', description: 'Investor presentation, funding strategy and data room.', status: 'Planned', owner: 'Founder / Finance lead', lastUpdated: BUSINESS_OS_AS_OF, source: 'Business OS investor layer', evidenceClassification: 'MANAGEMENT ASSUMPTION', confidence: 'Low' },
  { id: 'BU-10', name: 'Strategic Planning', destinationId: 'strategic-planning', description: 'Six-phase roadmap, gates and geographic expansion.', status: 'Planned', owner: 'Founder / Strategy lead', lastUpdated: BUSINESS_OS_AS_OF, source: 'ROADMAP_MILESTONES', evidenceClassification: 'MANAGEMENT ASSUMPTION', confidence: 'Medium' },
];

export interface ProductRecord extends UnifiedRecord {
  name: string;
  readinessStatus: string;
  verifiedImplemented: false;
  chapterRef: string;
  roadmapPhase: string;
  nextMilestone: string;
}

const PRODUCT_PORTFOLIO_CHAPTER: Record<string, string> = {
  A: 'Ch. 10', B: 'Ch. 11', C: 'Ch. 12', D: 'Ch. 13', E: 'Ch. 14', F: 'Ch. 15',
  G: 'Ch. 15', H: 'Ch. 16', I: 'Ch. 17', J: 'Ch. 18', K: 'Ch. 19', L: 'Ch. 20',
};

export const PRODUCT_RECORDS: ProductRecord[] = PRODUCT_READINESS.map((product) => ({
  id: product.id,
  name: product.name,
  readinessStatus: product.readinessStatus,
  verifiedImplemented: product.verifiedImplemented,
  chapterRef: PRODUCT_PORTFOLIO_CHAPTER[product.code] ?? `Ch. ${product.code}`,
  roadmapPhase: product.launchReadiness,
  nextMilestone: product.nextMilestone,
  status: product.readinessStatus === 'Planned' ? 'Planned' : 'Concept',
  owner: 'Product lead',
  lastUpdated: BUSINESS_OS_AS_OF,
  source: 'PRODUCT_PORTFOLIO / productReadiness.ts',
  evidenceClassification: product.evidenceClassification,
  confidence: product.readinessStatus === 'Planned' ? 'Medium' : 'Low',
}));

export interface RevenueStreamRecord extends UnifiedRecord {
  name: string;
  financialBucket: string | null;
  modeledIndependently: boolean;
  treatment: string;
}

export const REVENUE_STREAM_RECORDS: RevenueStreamRecord[] = REVENUE_STREAM_MODELS.map((stream) => ({
  id: `REV-${stream.id.toUpperCase()}`,
  name: stream.name,
  financialBucket: stream.financialBucket,
  modeledIndependently: stream.modeledIndependently,
  treatment: stream.treatment,
  status: stream.modeledIndependently ? 'Forecast' : stream.evidenceClassification === 'PENDING VALIDATION' ? 'Pending Validation' : 'Planned',
  owner: 'Growth / Finance lead',
  lastUpdated: BUSINESS_OS_AS_OF,
  source: 'revenueArchitecture.ts',
  evidenceClassification: stream.evidenceClassification === 'MANAGEMENT ASSUMPTION' ? 'MANAGEMENT ASSUMPTION' : 'FORECAST',
  confidence: stream.modeledIndependently ? 'Medium' : 'Low',
}));

export interface AssumptionRecord extends UnifiedRecord {
  key: string;
  label: string;
  baseValue: number;
  conservativeValue: number;
  aggressiveValue: number;
  unit: string;
}

const scenarioAssumptions = SCENARIO_ASSUMPTIONS;
const assumptionRows: { key: keyof typeof scenarioAssumptions.base; label: string; unit: string }[] = [
  { key: 'initialMauM1', label: 'Initial MAU · Month 1', unit: 'users' },
  { key: 'proConversionRateY1', label: 'Consumer Pro conversion · Year 1', unit: 'rate' },
  { key: 'proConversionRateY5', label: 'Consumer Pro conversion · Year 5', unit: 'rate' },
  { key: 'proArpuMonthly', label: 'Consumer Pro ARPU', unit: 'USD/month' },
  { key: 'proMonthlyChurn', label: 'Consumer Pro monthly churn', unit: 'rate' },
  { key: 'b2bArpaMonthlyY1', label: 'B2B ARPA · Year 1', unit: 'USD/month' },
  { key: 'b2bMonthlyLogoChurn', label: 'B2B monthly logo churn', unit: 'rate' },
  { key: 'aiInferenceCostPerFreeMauY1', label: 'Free-user AI inference cost · Year 1', unit: 'USD/MAU/month' },
  { key: 'aiInferenceCostPerFreeMauY5', label: 'Free-user AI inference cost · Year 5', unit: 'USD/MAU/month' },
  { key: 'adAffiliateRpmPerMauY5', label: 'Ethical ads/affiliate RPM · Year 5', unit: 'USD/MAU/month' },
  { key: 'blendedAnnualCompUsdY1', label: 'Blended annual compensation · Year 1', unit: 'USD/FTE' },
  { key: 'taxRateIfProfitable', label: 'Tax rate if profitable', unit: 'rate' },
];

export const FINANCIAL_ASSUMPTIONS: AssumptionRecord[] = assumptionRows.map((row) => ({
  id: `ASSUMP-${String(row.key)}`,
  key: row.key,
  label: row.label,
  baseValue: scenarioAssumptions.base[row.key] as number,
  conservativeValue: scenarioAssumptions.conservative[row.key] as number,
  aggressiveValue: scenarioAssumptions.aggressive[row.key] as number,
  unit: row.unit,
  status: 'Forecast',
  owner: 'Finance lead',
  lastUpdated: BUSINESS_OS_AS_OF,
  source: 'SCENARIO_ASSUMPTIONS · financialModel.ts',
  evidenceClassification: 'MANAGEMENT ASSUMPTION',
  confidence: 'Medium',
}));

export interface FundingRoundRecord extends UnifiedRecord {
  label: string;
  month: number;
  amount: number;
  committed: false;
}

export const FUNDING_ROUNDS: FundingRoundRecord[] = SCENARIO_ASSUMPTIONS.base.fundingSchedule.map((tranche, index) => ({
  id: `FUND-${String(index + 1).padStart(2, '0')}`,
  label: tranche.label,
  month: tranche.month,
  amount: tranche.amount,
  committed: false,
  status: 'Planned',
  owner: 'Founder / Finance lead',
  lastUpdated: BUSINESS_OS_AS_OF,
  source: 'SCENARIO_ASSUMPTIONS.base.fundingSchedule',
  evidenceClassification: 'MANAGEMENT ASSUMPTION',
  confidence: 'Low',
}));

export interface MilestoneRecord extends UnifiedRecord {
  phase: string;
  horizon: string;
  commitmentType: string;
  deliverable: string;
  successMetric: string;
  acceptanceCriteria: string;
  dependencies: string;
}

export const MILESTONE_RECORDS: MilestoneRecord[] = ROADMAP_MILESTONES.map((milestone, index) => ({
  id: `MS-${String(index + 1).padStart(2, '0')}`,
  phase: milestone.phase,
  horizon: milestone.horizon,
  commitmentType: milestone.commitmentType,
  deliverable: milestone.deliverable,
  successMetric: milestone.successMetric,
  acceptanceCriteria: milestone.acceptanceCriteria,
  dependencies: milestone.dependencies,
  status: 'Planned',
  owner: milestone.responsibleFunction,
  lastUpdated: BUSINESS_OS_AS_OF,
  source: 'ROADMAP_MILESTONES',
  evidenceClassification: 'MANAGEMENT ASSUMPTION',
  confidence: 'Medium',
}));

export interface InitiativeRecord extends UnifiedRecord {
  title: string;
  description: string;
  owner: string;
  dueHorizon: string;
  dependencies: string;
  budgetEnvelope: string;
  approvalRequired: boolean;
  completed: boolean;
  milestoneId: string | null;
  riskAlert: string | null;
}

export const INITIATIVE_RECORDS: InitiativeRecord[] = [
  {
    id: 'INIT-01',
    title: 'Close corporate, IP and founder-agreement evidence',
    description: 'Furnish incorporation record, PIIA/IP assignments, cap table and contractor agreements to the investor data room.',
    owner: 'Founder / corporate counsel',
    dueHorizon: 'Before Seed close · 2027 Q1',
    dependencies: 'MIR-001, MIR-004; qualified corporate counsel',
    budgetEnvelope: 'Seed legal/admin envelope',
    approvalRequired: true,
    completed: false,
    milestoneId: 'MS-01',
    riskAlert: 'Funding diligence blocker until evidence is complete.',
    status: 'Not Started',
    lastUpdated: BUSINESS_OS_AS_OF,
    source: 'Missing Information Register / Chapter 39',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    confidence: 'Medium',
  },
  {
    id: 'INIT-02',
    title: 'Complete DPIA, DPA pack and minor-safety flow',
    description: 'Review consent, data residency, age-gate, high-privacy defaults and subprocessor DPAs before public launch.',
    owner: 'Privacy counsel / Trust & Safety',
    dueHorizon: '2027 Q1 pre-launch',
    dependencies: 'MIR-007; legal counsel; data map',
    budgetEnvelope: 'Y1 legal/governance budget',
    approvalRequired: true,
    completed: false,
    milestoneId: 'MS-01',
    riskAlert: 'Legal risk LGL-01/LGL-02: launch blocker.',
    status: 'Not Started',
    lastUpdated: BUSINESS_OS_AS_OF,
    source: 'COMPLIANCE_MATRIX / LEGAL_RISK_REGISTER',
    evidenceClassification: 'PENDING VALIDATION',
    confidence: 'Low',
  },
  {
    id: 'INIT-03',
    title: 'Prove RAG baseline and patch-ingestion eval gate',
    description: 'Build versioned patch index, citation checks and golden-set accuracy evaluation; prove cost ceiling.',
    owner: 'AI engineering lead',
    dueHorizon: '2027 Q1–Q2',
    dependencies: 'Official data feeds; model provider DPA; observability',
    budgetEnvelope: 'Seed R&D/AI infrastructure',
    approvalRequired: false,
    completed: false,
    milestoneId: 'MS-01',
    riskAlert: 'Product readiness and unit-cost gates depend on this evidence.',
    status: 'Not Started',
    lastUpdated: BUSINESS_OS_AS_OF,
    source: 'Chapter 20 / productReadiness.ts',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    confidence: 'Medium',
  },
  {
    id: 'INIT-04',
    title: 'Secure written licences for HTML5 pilot catalogue',
    description: 'Obtain non-exclusive written title licences, provenance records, rev-share terms and takedown workflow before listing any game.',
    owner: 'Archive content lead / counsel',
    dueHorizon: '2027 Q3 pilot',
    dependencies: 'Publisher/developer terms; legal template',
    budgetEnvelope: 'Partnership/content pilot envelope',
    approvalRequired: true,
    completed: false,
    milestoneId: 'MS-02',
    riskAlert: 'LGL-03: unlicensed content is a launch blocker for the Archive.',
    status: 'Not Started',
    lastUpdated: BUSINESS_OS_AS_OF,
    source: 'Chapter 15 / CMP-04',
    evidenceClassification: 'PENDING VALIDATION',
    confidence: 'Medium',
  },
  {
    id: 'INIT-05',
    title: 'Recruit first B2B pilot cohort and secure CRM evidence',
    description: 'Connect a CRM or pipeline record, run 30-day pilots with named success metrics and replace modeled conversion assumptions with measured data.',
    owner: 'Founder / B2B sales',
    dueHorizon: '2027 Q3–Q4',
    dependencies: 'Community Sentiment Card; privacy review; pilot agreement',
    budgetEnvelope: 'Seed sales/partnerships',
    approvalRequired: false,
    completed: false,
    milestoneId: 'MS-02',
    riskAlert: 'Pipeline is Not Connected; no signed B2B logo exists.',
    status: 'Not Started',
    lastUpdated: BUSINESS_OS_AS_OF,
    source: 'B2B_PIPELINE_STAGES / Chapter 30',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    confidence: 'Low',
  },
  {
    id: 'INIT-06',
    title: 'Calibrate financial model with cohort and actual data',
    description: 'Replace hypothesis drivers with cohort retention, channel CAC, AI cost per query and B2B renewal data once telemetry is connected.',
    owner: 'Finance lead',
    dueHorizon: 'After first cohort · 2027 Q4–2028 Q1',
    dependencies: 'Analytics event schema; actual billing and usage data',
    budgetEnvelope: 'Finance/analytics tooling envelope',
    approvalRequired: false,
    completed: false,
    milestoneId: 'MS-03',
    riskAlert: 'Forecast confidence remains Medium/Low until actuals replace assumptions.',
    status: 'Not Started',
    lastUpdated: BUSINESS_OS_AS_OF,
    source: 'Financial Model / businessFinance.test.ts',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    confidence: 'Medium',
  },
  {
    id: 'INIT-07',
    title: 'Pass external penetration test and SOC 2 Type I readiness',
    description: 'Complete security controls, dependency scans, external penetration test and SOC 2 Type I evidence pack before Series A.',
    owner: 'Security lead / finance lead',
    dueHorizon: '2027 Q4–2028 Q3',
    dependencies: 'Cloud IAM/KMS, DPA pack, pen-test vendor',
    budgetEnvelope: 'Y1–Y2 security/governance budget',
    approvalRequired: true,
    completed: false,
    milestoneId: 'MS-03',
    riskAlert: 'No SOC 2 certification is claimed; enterprise B2B buyers require evidence.',
    status: 'Not Started',
    lastUpdated: BUSINESS_OS_AS_OF,
    source: 'GOVERNANCE_MILESTONES / Chapter 35',
    evidenceClassification: 'PENDING VALIDATION',
    confidence: 'Low',
  },
  {
    id: 'INIT-08',
    title: 'Publish investor data room and evidence-controlled brief',
    description: 'Assemble financial model, market evidence, product status, legal register and missing-information checklist with version control.',
    owner: 'Founder / Finance lead',
    dueHorizon: 'Before external investor meetings',
    dependencies: 'MIR-001..MIR-009 closure; counsel review',
    budgetEnvelope: 'Seed finance/legal envelope',
    approvalRequired: true,
    completed: false,
    milestoneId: 'MS-01',
    riskAlert: 'Do not present illustrative funding as committed or unvalidated claims as facts.',
    status: 'Not Started',
    lastUpdated: BUSINESS_OS_AS_OF,
    source: 'DELIVERABLES / Evidence Register',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    confidence: 'Medium',
  },
];

export interface RiskRecord extends UnifiedRecord {
  category: string;
  description: string;
  probability: string;
  financialImpact: string;
  operationalImpact: string;
  severity: string;
  mitigation: string;
  monitoringFrequency: string;
  launchBlocker: string;
  requiresQualifiedCounsel: boolean;
  sourceRiskId: string | null;
}

export const RISK_RECORDS: RiskRecord[] = LEGAL_RISK_REGISTER.map((risk) => ({
  id: risk.id,
  category: risk.category,
  description: risk.description,
  probability: risk.probability,
  financialImpact: risk.financialImpact,
  operationalImpact: risk.operationalImpact,
  severity: risk.severity,
  mitigation: risk.mitigation,
  monitoringFrequency: risk.monitoringFrequency,
  launchBlocker: risk.launchBlocker,
  requiresQualifiedCounsel: risk.requiresQualifiedCounsel,
  sourceRiskId: risk.relatedComplianceId,
  status: 'Pending Validation',
  owner: risk.owner,
  lastUpdated: BUSINESS_OS_AS_OF,
  source: 'legalRisk.ts / LEGAL_RISK_REGISTER',
  evidenceClassification: 'PENDING VALIDATION',
  confidence: 'Medium',
}));

export interface EvidenceRecord extends UnifiedRecord {
  domain: string;
  claim: string;
  publicationDate: string;
  sourceRecord: string;
}

const toEvidenceClass = (status: string): EvidenceClassification => {
  if (status === 'VERIFIED') return 'VERIFIED FACT';
  if (status === 'PROJECTED') return 'FORECAST';
  if (status === 'CONCEPT') return 'STRATEGIC HYPOTHESIS';
  if (status === 'ACTUAL') return 'MEASURED DATA';
  if (status === 'IMPLEMENTED, NOT FULLY VALIDATED') return 'PENDING VALIDATION';
  return 'MANAGEMENT ASSUMPTION';
};

export const EVIDENCE_RECORDS: EvidenceRecord[] = EVIDENCE_REGISTER.map((item) => ({
  id: item.id,
  domain: item.domain,
  claim: item.claim,
  publicationDate: item.publicationDate,
  sourceRecord: item.source,
  status: item.status === 'VERIFIED' ? 'Verified' : item.status === 'PROJECTED' ? 'Forecast' : item.status === 'CONCEPT' ? 'Concept' : 'Planned',
  owner: 'Research / audit lead',
  lastUpdated: BUSINESS_OS_AS_OF,
  source: item.source,
  evidenceClassification: toEvidenceClass(item.status),
  confidence: item.status === 'VERIFIED' ? 'High' : item.status === 'PROJECTED' ? 'Medium' : 'Low',
}));

export interface ExecutiveKpi {
  id: string;
  label: string;
  value: string | null;
  status: 'Not Connected' | 'Forecast' | 'Measured' | 'Planned' | 'Pending Validation';
  detail: string;
  evidenceClassification: EvidenceClassification;
  confidence: Confidence;
  source: string;
}

export function buildExecutiveKpis(): ExecutiveKpi[] {
  const scenarios = runAllScenarios();
  const base = scenarios.base;
  const y1 = base.annual[0];
  const y5 = base.annual[4];
  const y11 = base.annual[10];
  const highLegalRisks = LEGAL_RISK_REGISTER.filter(
    (risk) => risk.severity === 'High' || risk.severity === 'Critical'
  ).length;

  return [
    { id: 'KPI-ACTUAL-USERS', label: 'Verified active users', value: null, status: 'Not Connected', detail: 'No analytics or telemetry is connected; forecast is not an actual.', evidenceClassification: 'PENDING VALIDATION', confidence: 'Low', source: 'MIR-003/MIR-005' },
    { id: 'KPI-ACTUAL-REVENUE', label: 'Revenue actuals', value: null, status: 'Not Connected', detail: 'No bank ledger, billing or accounting actual is available.', evidenceClassification: 'PENDING VALIDATION', confidence: 'Low', source: 'MIR-003' },
    { id: 'KPI-REV-2031', label: '2031 recognized revenue', value: `$${(y5.recognizedRevenue / 1_000_000).toFixed(2)}M`, status: 'Forecast', detail: 'Base Case first-principles model, not an actual.', evidenceClassification: 'FORECAST', confidence: 'Medium', source: 'financialModel.ts' },
    { id: 'KPI-ARR-2031', label: '2031 Exit ARR', value: `$${(y5.exitArr / 1_000_000).toFixed(2)}M`, status: 'Forecast', detail: 'December MRR × 12; separate from recognized revenue.', evidenceClassification: 'FORECAST', confidence: 'Medium', source: 'financialModel.ts' },
    { id: 'KPI-REV-2037', label: '2037 recognized revenue', value: `$${(y11.recognizedRevenue / 1_000_000).toFixed(2)}M`, status: 'Forecast', detail: `${y11.ebitdaMarginPct.toFixed(1)}% EBITDA margin in Base Case.`, evidenceClassification: 'FORECAST', confidence: 'Medium', source: 'financialModel.ts' },
    { id: 'KPI-EBITDA-BE', label: 'EBITDA breakeven', value: base.ebitdaBreakevenYear ? `FY ${base.ebitdaBreakevenYear}` : 'Not in horizon', status: 'Forecast', detail: 'Base Case projection, not a guarantee.', evidenceClassification: 'FORECAST', confidence: 'Medium', source: 'financialModel.ts' },
    { id: 'KPI-FUNDING', label: 'Peak cumulative negative FCF', value: `$${(base.peakCumulativeNegativeFcf / 1_000_000).toFixed(2)}M`, status: 'Forecast', detail: 'Illustrative tranches are uncommitted; no signed investor exists.', evidenceClassification: 'FORECAST', confidence: 'Medium', source: 'financialModel.ts' },
    { id: 'KPI-MARGIN-2031', label: '2031 gross margin', value: `${y5.grossMarginPct.toFixed(1)}%`, status: 'Forecast', detail: 'Base Case model gross margin.', evidenceClassification: 'FORECAST', confidence: 'Medium', source: 'financialModel.ts' },
    { id: 'KPI-PRODUCTS', label: 'Product readiness', value: '0 live verified · 7 planned · 5 concept', status: 'Planned', detail: 'No repository or live telemetry was available to verify implementation.', evidenceClassification: 'MANAGEMENT ASSUMPTION', confidence: 'Low', source: 'productReadiness.ts' },
    { id: 'KPI-PIPELINE', label: 'Partnership / B2B pipeline', value: null, status: 'Not Connected', detail: 'Zero signed partners or CRM pipeline are claimed.', evidenceClassification: 'PENDING VALIDATION', confidence: 'Low', source: 'B2B_PIPELINE_STAGES' },
    { id: 'KPI-RISK', label: 'High/critical legal risks', value: `${highLegalRisks} open`, status: 'Pending Validation', detail: 'Risk register is a planning tool, not a legal compliance certification.', evidenceClassification: 'PENDING VALIDATION', confidence: 'Medium', source: 'LEGAL_RISK_REGISTER' },
    { id: 'KPI-EVIDENCE', label: 'Evidence records', value: `${EVIDENCE_RECORDS.length} + ${MARKET_EVIDENCE.length} market sources`, status: 'Pending Validation', detail: 'Audit trail exists; several internal historical actuals remain missing.', evidenceClassification: 'THIRD-PARTY EVIDENCE', confidence: 'Medium', source: 'EVIDENCE_REGISTER + marketIntelligence.ts' },
  ];
}

export interface BusinessOsSnapshot {
  version: string;
  asOf: string;
  kpis: ExecutiveKpi[];
  productStatus: typeof PRODUCT_STATUS_SUMMARY;
  market: ReturnType<typeof buildMarketSizingModel>;
  segments: ReturnType<typeof buildSegmentModels>;
  roadmapPhases: number;
  signedPartners: 0;
  signedInvestors: 0;
  liveVerifiedProducts: 0;
  evidenceRecords: number;
  highRisks: number;
  complianceRows: number;
  licensingDependencies: number;
  technologyTracks: number;
  dataGaps: string[];
  note: string;
}

export function buildBusinessOsSnapshot(): BusinessOsSnapshot {
  return {
    version: BUSINESS_OS_VERSION,
    asOf: BUSINESS_OS_AS_OF,
    kpis: buildExecutiveKpis(),
    productStatus: PRODUCT_STATUS_SUMMARY,
    market: buildMarketSizingModel(),
    segments: buildSegmentModels(),
    roadmapPhases: ROADMAP_MILESTONES.length,
    signedPartners: 0,
    signedInvestors: 0,
    liveVerifiedProducts: 0,
    evidenceRecords: EVIDENCE_RECORDS.length + MARKET_EVIDENCE.length,
    highRisks: LEGAL_RISK_REGISTER.filter((risk) => risk.severity === 'High' || risk.severity === 'Critical').length,
    complianceRows: COMPLIANCE_MATRIX.length,
    licensingDependencies: LICENSING_DEPENDENCIES.length,
    technologyTracks: TECHNOLOGY_ROADMAP.length,
    dataGaps: [
      'Verified active users: Not Connected',
      'Revenue actuals: Not Connected',
      'Product repositories and test evidence: Not Connected',
      'B2B CRM and partner pipeline: Not Connected',
      'Incorporation, IP chain and cap table: Pending legal evidence',
    ],
    note:
      'Every important record carries a source, evidence classification and confidence. Missing actuals remain explicitly Not Connected rather than being replaced by forecasts.',
  };
}

export const BUSINESS_OS_COUNTS = {
  businessUnits: BUSINESS_UNITS.length,
  products: PRODUCT_RECORDS.length,
  revenueStreams: REVENUE_STREAM_RECORDS.length,
  financialAssumptions: FINANCIAL_ASSUMPTIONS.length,
  fundingRounds: FUNDING_ROUNDS.length,
  milestones: MILESTONE_RECORDS.length,
  initiatives: INITIATIVE_RECORDS.length,
  risks: RISK_RECORDS.length,
  marketEvidence: MARKET_EVIDENCE.length,
  competitors: COMPETITOR_PROFILES.length,
  partnerships: PARTNERSHIP_TARGETS.length,
  complianceRows: COMPLIANCE_MATRIX.length,
  legalRisks: LEGAL_RISK_REGISTER.length,
  licensingDependencies: LICENSING_DEPENDENCIES.length,
  technologyTracks: TECHNOLOGY_ROADMAP.length,
  productAreas: PRODUCT_AREA_MAP.length,
  strategyDeliverables: STRATEGY_DELIVERABLES.length,
  commercialOpportunities: COMMERCIAL_OPPORTUNITIES.length,
  b2bPipelineStages: B2B_PIPELINE_STAGES.length,
  hiringYears: HIRING_ROADMAP.length,
  kpiFramework: KPI_FRAMEWORK.length,
  riskRegister: RISK_REGISTER.length,
  hqScenes: SCENES.length,
  governancePrinciples: DATA_GOVERNANCE_POLICY.principles.length,
  marketEntryRecommendations: MARKET_ENTRY_RECOMMENDATIONS.length,
} as const;
