import {
  INITIATIVE_RECORDS,
  RISK_RECORDS,
  PRODUCT_RECORDS,
  FUNDING_ROUNDS,
  REVENUE_STREAM_RECORDS,
  buildBusinessOsSnapshot,
  type BusinessOsSnapshot,
  type EvidenceClassification,
  type Confidence,
} from '../data/businessOS';
import { runAllScenarios } from '../model/financialModel';
import { runStressTests } from '../model/stressTests';

export interface ExecutiveFinding {
  id: string;
  title: string;
  reasoning: string;
  supportingData: string[];
  evidenceClassification: EvidenceClassification;
  confidence: Confidence;
  limitation: string;
}

export interface ExecutiveBrief {
  generatedAt: string;
  generatedFor: 'AIGAMERIA Executive Command Center';
  headline: string;
  summary: string;
  findings: ExecutiveFinding[];
  priorities: { rank: number; initiativeId: string; title: string; why: string; owner: string }[];
  risks: { id: string; title: string; severity: string; mitigation: string }[];
  inconsistencies: string[];
  investorReadiness: { status: 'Not Ready' | 'Conditional'; gaps: string[]; evidence: string };
  operationalTasks: { id: string; title: string; owner: string; due: string; approval: boolean }[];
  confidenceLimitations: string;
}

const fmtMetric = (value: number, kind: 'usd' | 'pct' | 'num' = 'usd') => {
  const sign = value < 0 ? '−' : '';
  const abs = Math.abs(value);
  if (kind === 'pct') return `${sign}${abs.toFixed(1)}%`;
  if (kind === 'num') {
    if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(2)}M`;
    if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(1)}k`;
    return `${sign}${abs.toFixed(0)}`;
  }
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}k`;
  return `${sign}$${Math.round(abs)}`;
};

/**
 * Deterministic, evidence-aware executive briefing.
 * It reads the same business snapshot and financial model as every other
 * surface. No external model or network call is made, and every finding states
 * its data and confidence limitation.
 */
export function buildExecutiveBrief(
  snapshot: BusinessOsSnapshot = buildBusinessOsSnapshot()
): ExecutiveBrief {
  const scenarios = runAllScenarios();
  const base = scenarios.base;
  const y5 = base.annual[4];
  const y11 = base.annual[10];
  const ue = base.unitEconomics;
  const stress = runStressTests();
  const noFunding = stress.find((item) => item.id === 'STRESS-04');
  const highAi = stress.find((item) => item.id === 'STRESS-06');
  const actualUsers = snapshot.kpis.find((item) => item.id === 'KPI-ACTUAL-USERS');
  const actualRevenue = snapshot.kpis.find((item) => item.id === 'KPI-ACTUAL-REVENUE');
  const highRisks = RISK_RECORDS.filter(
    (risk) => risk.severity === 'High' || risk.severity === 'Critical'
  );
  const openInitiatives = INITIATIVE_RECORDS.filter((initiative) => !initiative.completed);

  const findings: ExecutiveFinding[] = [
    {
      id: 'EXEC-F01',
      title: 'AIGAMERIA is pre-launch; forecasts are not actuals',
      reasoning:
        'No verified user, revenue, repository or CRM data is connected. The plan must be read as a forecast and roadmap, not as operating history.',
      supportingData: [
        `Verified active users: ${actualUsers?.value ?? 'Not Connected'}`,
        `Revenue actuals: ${actualRevenue?.value ?? 'Not Connected'}`,
        `Product readiness: ${snapshot.liveVerifiedProducts} live-verified · ${snapshot.productStatus.planned} planned · ${snapshot.productStatus.concept} concept`,
        `Signed partners: ${snapshot.signedPartners}; signed investors: ${snapshot.signedInvestors}`,
      ],
      evidenceClassification: 'PENDING VALIDATION',
      confidence: 'High',
      limitation: 'Missing internal records are logged in MIR-001..MIR-009; they must be supplied before external diligence.',
    },
    {
      id: 'EXEC-F02',
      title: 'The Base Case reaches operating breakeven on model assumptions, not on measured cohorts',
      reasoning:
        'Revenue scales with modeled MAU, conversion, B2B logo acquisition and ad yield. The margin is highly dependent on AI inference cost, retention and B2B mix.',
      supportingData: [
        `2031 recognized revenue: ${fmtMetric(y5.recognizedRevenue)}; 2037 recognized revenue: ${fmtMetric(y11.recognizedRevenue)}`,
        `2031 gross margin: ${fmtMetric(y5.grossMarginPct, 'pct')}; EBITDA breakeven: ${base.ebitdaBreakevenYear ? `FY ${base.ebitdaBreakevenYear}` : 'not in horizon'}`,
        `2031 Consumer Pro LTV:CAC: ${ue.consumerProLtvCac.toFixed(1)}x; B2B LTV:CAC: ${ue.b2bLtvCac.toFixed(1)}x (model targets)`,
        `Peak cumulative negative FCF: ${fmtMetric(base.peakCumulativeNegativeFcf)}; illustrative tranches: ${fmtMetric(base.totalTargetCapitalRaisedY1toY5)}`,
      ],
      evidenceClassification: 'FORECAST',
      confidence: 'Medium',
      limitation: 'The first cohort, billing, retention and B2B renewal data have not been measured; these are planning assumptions.',
    },
    {
      id: 'EXEC-F03',
      title: 'Free-user AI cost and retention are the first operating controls',
      reasoning:
        'The free tier becomes self-funding only if inference cost falls and ethical ad/affiliate yield rises as modeled. High AI cost and low yield are more immediate risks than the macro market size.',
      supportingData: [
        `Y5 free-user cost: $${ue.freeUserAnnualAiInfraCost.toFixed(2)}/year; Y5 yield: $${ue.freeUserAnnualAdAffiliateYieldY5.toFixed(2)}/year`,
        `Stress STRESS-06 high AI cost: Y5 EBITDA ${fmtMetric(highAi?.y5Ebitda ?? 0)}`,
        `Stress STRESS-04 no funding: minimum cash ${fmtMetric(noFunding?.minCashBalance ?? 0)}; peak need ${fmtMetric(noFunding?.peakFundingNeed ?? 0)}`,
      ],
      evidenceClassification: 'FORECAST',
      confidence: 'Medium',
      limitation: 'Cost and yield are modeled; no actual inference bill, ad RPM or affiliate payout exists.',
    },
    {
      id: 'EXEC-F04',
      title: 'Product and B2B readiness must replace roadmap language with evidence',
      reasoning:
        'Seven product pillars are planned and five are concepts; none is live-verified. The B2B pipeline is not connected, so sales conversion cannot yet be managed from actual CRM evidence.',
      supportingData: [
        `Products: ${PRODUCT_RECORDS.length} total, ${snapshot.productStatus.liveVerified} live-verified`,
        `B2B pipeline: Not Connected; signed partners: ${snapshot.signedPartners}`,
        `Legal and compliance: ${snapshot.complianceRows} matrix rows; ${snapshot.highRisks} high/critical legal risks`,
        `Strategy deliverables: ${snapshot.evidenceRecords} evidence records (register + market sources)`,
      ],
      evidenceClassification: 'MANAGEMENT ASSUMPTION',
      confidence: 'Medium',
      limitation: 'No repository, test suite, CRM export or signed contract was available in the audit workspace.',
    },
  ];

  const risks = highRisks.slice(0, 4).map((risk) => ({
    id: risk.id,
    title: risk.description,
    severity: `${risk.severity} · ${risk.probability} probability`,
    mitigation: risk.mitigation,
  }));

  return {
    generatedAt: snapshot.asOf,
    generatedFor: 'AIGAMERIA Executive Command Center',
    headline: 'The plan is coherent; the evidence is not yet connected.',
    summary:
      `AIGAMERIA is pre-launch. The Base Case projects ${fmtMetric(y5.recognizedRevenue)} recognized revenue in 2031 and ${fmtMetric(y11.recognizedRevenue)} in 2037, with EBITDA breakeven in ${base.ebitdaBreakevenYear ? `FY ${base.ebitdaBreakevenYear}` : 'the planning horizon'}. These are projections from explicit assumptions. Verified users, revenue actuals, repositories and signed pipeline remain Not Connected.`,
    findings,
    priorities: openInitiatives.slice(0, 5).map((initiative, index) => ({
      rank: index + 1,
      initiativeId: initiative.id,
      title: initiative.title,
      why: initiative.riskAlert ?? initiative.description,
      owner: initiative.owner,
    })),
    risks,
    inconsistencies: [
      'Any pitch that calls $216.9B total game software spend “AIGAMERIA TAM” conflates macro context with a $15.50B contestable intelligence pool.',
      'Recognized accrual revenue and Exit ARR are different metrics: 2031 Base recognized revenue is $20.96M; Exit ARR is $19.35M.',
      'Illustrative funding tranches are not committed capital, a valuation or a term sheet; the plan has zero signed investors.',
      'A roadmap item is not a live product: 0 of 12 product pillars are production-verified in the source audit.',
      'A compliance matrix is not legal compliance: qualified local counsel must sign off before launch, payments, ads or paid-entry Arena.',
    ],
    investorReadiness: {
      status: 'Conditional',
      gaps: snapshot.dataGaps,
      evidence: `${snapshot.evidenceRecords} evidence records exist; internal actuals, codebase, cap table and signed commercial evidence are still required for institutional diligence.`,
    },
    operationalTasks: openInitiatives.slice(0, 5).map((initiative) => ({
      id: initiative.id,
      title: initiative.title,
      owner: initiative.owner,
      due: initiative.dueHorizon,
      approval: initiative.approvalRequired,
    })),
    confidenceLimitations:
      'This is a deterministic, evidence-aware briefing from the local structured data. It does not forecast from external news, does not execute financial or legal actions and does not replace qualified counsel, a CFO or real operating data.',
  };
}

const questionResponses: {
  match: RegExp;
  build: (brief: ExecutiveBrief, snapshot: BusinessOsSnapshot) => { answer: string; evidence: string; limitation: string };
}[] = [
  {
    match: /revenue|\bmrr\b|\barr\b|forecast|financial|margin|ebitda|cash|burn|runway/i,
    build: (brief) => ({
      answer: brief.findings.find((finding) => finding.id === 'EXEC-F02')?.reasoning ?? brief.summary,
      evidence: brief.findings.find((finding) => finding.id === 'EXEC-F02')?.supportingData.join(' · ') ?? '',
      limitation: 'All financial outputs are projections from explicit model assumptions, not historical actuals. Exit ARR is not recognized revenue.',
    }),
  },
  {
    match: /risk|legal|privacy|minor|gdpr|coppa|compliance|licen[cs]e/i,
    build: (brief, snapshot) => ({
      answer: brief.findings.find((finding) => finding.id === 'EXEC-F04')?.reasoning ?? 'Product and B2B readiness require evidence before execution.',
      evidence: `High/critical legal risks: ${snapshot.highRisks}. Compliance rows: ${snapshot.complianceRows}. No legal compliance certification is claimed.`,
      limitation: 'The matrix is a planning register; qualified local counsel must confirm every launch, payment, ad and content-licensing decision.',
    }),
  },
  {
    match: /product|readiness|roadmap|technology|engineering|test/i,
    build: (brief, snapshot) => ({
      answer: `There are ${snapshot.productStatus.totalPillars} product pillars, with ${snapshot.productStatus.planned} planned, ${snapshot.productStatus.concept} concept and ${snapshot.productStatus.liveVerified} production-verified. No repository or test telemetry is connected.`,
      evidence: `Product status: ${snapshot.productStatus.note}`,
      limitation: 'No codebase, repository or live telemetry was available; every product remains PLANNED or CONCEPT.',
    }),
  },
  {
    match: /market|\btam\b|\bsam\b|\bsom\b|competitor|partner/i,
    build: (_brief, snapshot) => ({
      answer: `The contestable 2027 SAM is $6.40B and 2031 SAM is $15.10B; Base 2031 SOM is ${fmtMetric(snapshot.market.baseSom2031)} (${snapshot.market.baseSomShareOfSam2031Pct.toFixed(2)}% of 2031 SAM). Macro $216.9B is context, not AIGAMERIA TAM.`,
      evidence: `Market method: ${snapshot.market.method} · ${snapshot.market.limitation}`,
      limitation: 'Market sizing is projected from bottom-up hypotheses; competitor scale is from public disclosures; no signed partnership is claimed.',
    }),
  },
  {
    match: /next|priority|action|task|initiative|owner|approval/i,
    build: (brief) => ({
      answer: brief.priorities.map((item) => `${item.rank}. ${item.title}`).join(' · '),
      evidence: brief.priorities.map((item) => `${item.initiativeId}: ${item.owner}`).join(' · '),
      limitation: 'Execution tasks are planning recommendations; approvals, budgets and owners remain pending.',
    }),
  },
];

export function answerExecutiveQuestion(
  question: string,
  brief: ExecutiveBrief = buildExecutiveBrief(),
  snapshot: BusinessOsSnapshot = buildBusinessOsSnapshot()
): { question: string; answer: string; evidence: string; limitation: string; confidence: Confidence } {
  const trimmed = question.trim();
  if (!trimmed) {
    return {
      question: trimmed,
      answer: brief.summary,
      evidence: brief.headline,
      limitation: brief.confidenceLimitations,
      confidence: 'Medium',
    };
  }
  const match = questionResponses.find((response) => response.match.test(trimmed));
  if (!match) {
    return {
      question: trimmed,
      answer: brief.summary,
      evidence: brief.inconsistencies.slice(0, 2).join(' · '),
      limitation: 'The local executive assistant answers from the structured Business OS only; no external browsing or autonomous action is performed.',
      confidence: 'Low',
    };
  }
  return {
    question: trimmed,
    ...match.build(brief, snapshot),
    confidence: 'Medium',
  };
}
