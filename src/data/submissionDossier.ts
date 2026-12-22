import { getAllBusinessPlanChapters } from './businessPlanChapters';
import type { BusinessPlanChapter, ChapterBlock } from './chapters/types';
import { fmtExactUsd, fmtNum, fmtUsd } from './chapters/types';
import { runAllScenarios } from '../model/financialModel';
import { AI_ROUTING_TIERS, TECH_LAYERS } from './cinematicContent';
import {
  STARTUP_VISA_PROFILES,
  VISA_COUNTRY_COVERAGE,
  VISA_VERIFICATION_DATE,
} from './startupVisaProfiles';
import { getEconomicImpactSummary } from './economicImpactEvidence';

export interface SubmissionChapter extends BusinessPlanChapter {
  sourceChapters: number[];
}

interface SubmissionGroup {
  number: number;
  title: string;
  part: string;
  summary: string;
  sourceChapters: number[];
  evidenceClassification: BusinessPlanChapter['evidenceClassification'];
  extraBlocks?: ChapterBlock[];
}

function techExtras(): ChapterBlock[] {
  return [
    {
      type: 'subheading',
      title: 'Compiled technology architecture and FinOps routing',
    },
    {
      type: 'table',
      caption: 'Table 11.1 — AIGAMERIA four-layer technology architecture',
      headers: ['Layer', 'Pillars', 'Components', 'Detail'],
      rows: TECH_LAYERS.map((layer) => [layer.layer, layer.pillars, layer.components, layer.detail]),
    },
    {
      type: 'table',
      caption: 'Table 11.2 — Model routing tiers and target unit-cost budget',
      headers: ['Tier', 'Query share', 'Execution engine', 'Latency SLO', 'Cost / query'],
      rows: AI_ROUTING_TIERS.map((tier) => [tier.tier, tier.share, tier.engine, tier.latency, tier.cost]),
    },
    {
      type: 'callout',
      title: 'Implementation evidence notice',
      text: 'The technology stack is a documented target architecture. No production repository, live telemetry or completed SOC 2 audit was available in the source audit; all product pillars remain PLANNED or CONCEPT.',
    },
  ];
}

function investmentExtras(): ChapterBlock[] {
  const base = runAllScenarios().base;
  return [
    {
      type: 'subheading',
      title: 'The £250,000 investment proposition',
    },
    {
      type: 'callout',
      title: 'Investment structure — terms not invented',
      text: 'AIGAMERIA proposes a £250,000 milestone-gated investment to fund the next evidence and product-validation phase. The final instrument (equity, convertible or other lawful structure), valuation, equity percentage, repayment terms and investor rights are not fixed here and must be negotiated with qualified legal and financial advice. No valuation or return is promised.',
    },
    {
      type: 'table',
      caption: 'Table 20.1 — Illustrative use of £250,000 (management proposal, not committed spend)',
      headers: ['Use of funds', 'Amount', 'Share', 'Milestone unlocked', 'Evidence produced'],
      rows: [
        ['AI product, RAG, multi-model routing and engineering', '£112,500', '45%', 'Identity, Personal AI and Coach pilot build', 'Working prototype, evaluation set, RAG/patch pipeline and test report'],
        ['Legal, privacy, IP and corporate evidence', '£50,000', '20%', 'Diligence and launch legal foundation', 'Incorporation/IP chain, DPIA, DPA pack, privacy/minor-safety review'],
        ['Creator, publisher and B2B pilot acquisition', '£37,500', '15%', 'First real demand and partner evidence', 'Signed pilot scopes, CRM records, observed conversion and feedback'],
        ['Cloud, security and observability', '£25,000', '10%', 'Secure pilot operation and cost telemetry', 'Cloud environment, KMS/backup, monitoring and AI cost per query'],
        ['Working capital and contingency reserve', '£25,000', '10%', '12-month operating buffer', 'Runway report, variance review and controlled spend log'],
      ],
    },
    {
      type: 'table',
      caption: 'Table 20.2 — Milestones unlocked by the £250,000 phase',
      headers: ['Milestone', 'Target window', 'Acceptance evidence', 'What it proves'],
      rows: [
        ['M1 — Identity and consent pilot', '0–90 days', 'Working identity/consent flow, DPIA draft, test report', 'The core data spine can be built lawfully and reliably'],
        ['M2 — RAG and AI Coach pilot', '60–150 days', 'Versioned patch index, evaluation golden set, cost report', 'Grounded gaming intelligence is accurate enough for user testing'],
        ['M3 — First B2B/creator evidence', '90–180 days', 'Signed pilot scopes, actual usage feedback, renewal interest', 'Commercial demand can be validated without fabricated logos'],
        ['M4 — Investor and visa evidence pack', 'By month 9–12', 'Verified company records, cohort evidence, metric review', 'AIGAMERIA can move from plan to measurable operating evidence'],
      ],
    },
    {
      type: 'paragraph',
      text: `The existing Base Case remains ${fmtUsd(base.annual[4].recognizedRevenue)} recognized revenue in 2031 and ${fmtUsd(base.annual[10].recognizedRevenue)} in 2037. The £250,000 phase is a bridge to evidence; it does not replace the existing long-term financial model or assert actual revenue, committed funding or a valuation.`,
    },
  ];
}

function visaExtras(): ChapterBlock[] {
  return [
    {
      type: 'subheading',
      title: 'Startup visa and innovative-entrepreneur country intelligence',
    },
    {
      type: 'callout',
      title: 'Country-specific, maintainable and not universal eligibility',
      text: `Desktop research and official-source verification date: ${VISA_VERIFICATION_DATE}. Immigration rules, fees, funds thresholds and program status change frequently. AIGAMERIA has not obtained legal advice or any endorsement/visa. No country eligibility or approval probability is claimed.`,
    },
    {
      type: 'table',
      caption: 'Table 21.1 — Country coverage, availability, official source and AIGAMERIA readiness',
      headers: ['Country', 'Program', 'Route type', 'Availability', 'Official source', 'Last verified', 'AIGAMERIA readiness'],
      rows: VISA_COUNTRY_COVERAGE.map((row) => [row.country, row.program, row.routeType, row.availability, row.officialSource, row.lastVerified, row.readiness]),
    },
    {
      type: 'table',
      caption: 'Table 21.2 — Missing application evidence by country',
      headers: ['Country', 'Missing AIGAMERIA evidence'],
      rows: STARTUP_VISA_PROFILES.map((profile) => [profile.country, profile.missingRequirements.join('; ')]),
    },
    {
      type: 'callout',
      title: 'Current founder and company information gaps',
      text: 'Founder name, nationality, residence, education, English-test evidence, full-time commitment, company incorporation, cap table, IP assignments, funding sources, 28-day maintenance/funds evidence and country-specific legal/tax advice are missing from the source material. They must be supplied before any visa application.',
    },
  ];
}

function closingExtras(): ChapterBlock[] {
  const base = runAllScenarios().base;
  const economic = getEconomicImpactSummary();
  return [
    {
      type: 'subheading',
      title: 'Country-host economic and innovation impact',
    },
    {
      type: 'table',
      caption: 'Table 22.1 — Host-country benefit framework (actual contributions are currently none)',
      headers: ['Impact area', 'Projected future benefit if milestones are met', 'Actual contribution evidenced today', 'Measurement / evidence required'],
      rows: [
        ['Technology innovation', 'Neutral gaming intelligence layer, RAG and multi-model routing; potential AI cluster capability.', 'None verified — product is pre-launch.', 'Prototype, evaluation report, commissioned independent technical review.'],
        ['AI and digital industry contribution', 'Local AI/product talent and responsible-AI adoption in gaming.', 'None verified.', 'Company records, local hiring, project accounts, partner confirmations.'],
        ['Skilled employment', 'Potential product, engineering, trust, localisation and partnership roles.', 'No employees or payroll are verified.', 'Employment contracts, payroll, job descriptions and host-country tax records.'],
        ['International revenue potential', 'Potential export of UK/EU-hosted gaming intelligence services.', 'No actual revenue or export sales.', 'Invoices, bank receipts, tax returns and audited financial statements.'],
        ['Local partnerships', 'Potential indie studios, publishers, universities and creator networks.', 'No signed local partner.', 'Executed agreements and verifiable partner evidence.'],
        ['Knowledge transfer', 'Publishing evaluation methods, privacy-preserving data practices and gaming-AI research notes.', 'No completed transfer activity.', 'Published reports, workshops, university/industry collaborations.'],
        ['Research and development', 'Potential R&D in patch ingestion, coaching diagnostics, localisation and accessibility.', 'No verified R&D expenditure or personnel.', 'R&D ledger, payroll records, prototypes and technical publications.'],
        ['Economic and ecosystem impact', 'Potential cluster effects, creator opportunities and export capability.', 'No verified economic impact.', 'Independent study only after operating evidence exists.'],
      ],
    },
    {
      type: 'subheading',
      title: 'Economic impact evidence register',
    },
    {
      type: 'table',
      caption: 'Table 22.2 — Economic impact evidence register summary',
      headers: ['Category', 'Evidence items', 'Verified facts', 'Forecasts', 'Missing evidence items', 'Completeness'],
      rows: economic.categorySummaries.map((category) => [
        category.category,
        String(category.itemCount),
        String(category.verifiedFacts),
        String(category.forecasts),
        String(category.missingEvidenceItems),
        `${category.completenessPct}%`,
      ]),
    },
    {
      type: 'callout',
      title: 'Actual contribution is currently none verified',
      text: `The register contains ${economic.totalItems} evidence items across ${economic.coveredCategories} categories: ${economic.countsByType['Verified fact']} verified facts, ${economic.countsByType['Documentary evidence']} documentary evidence items, ${economic.countsByType['Founder declaration']} founder declarations, ${economic.countsByType['Forecast / assumption']} forecasts/assumptions, ${economic.countsByType['Unverified claim']} unverified claims and ${economic.missingEvidenceItemCount} missing-evidence items. Actual verified AIGAMERIA economic contribution is ${economic.actualVerifiedContributionCount}. Financial values are separated by basis: Actual ${economic.financialValuesByBasis.Actual}, Projected ${economic.financialValuesByBasis.Projected}, Estimated ${economic.financialValuesByBasis.Estimated}. No projection is presented as achieved. Full register, cross-references and missing-document warnings are in the interactive dossier and the Economic Impact Evidence Register PDF.`,
    },
    {
      type: 'callout',
      title: 'Impact claim discipline',
      text: 'All host-country benefits above are PROJECTED future benefits, not actual contributions. AIGAMERIA has no verified local company, employee, revenue, partner or research output in the source audit.',
    },
    {
      type: 'bullets',
      items: [
        'Do not claim incorporation, employees, customers, partners or funding until real records are attached.',
        'Use the same financial model: no unsupported new revenue or valuation figures.',
        'Keep the Base Case 2031 recognized revenue at $20.96M and the 2037 projection at $137.17M.',
        'Attach founder identity, company documents, IP evidence, financial evidence and country-specific missing items before submission.',
        'Obtain qualified immigration, corporate, tax, privacy and employment advice in the target country.',
      ],
    },
  ];
}

export function buildSubmissionChapters(): SubmissionChapter[] {
  const sources = getAllBusinessPlanChapters();
  const byNumber = new Map(sources.map((chapter) => [chapter.number, chapter]));
  const base = runAllScenarios().base;
  const y3 = base.annual[2];
  const groups: SubmissionGroup[] = [
    { number: 1, title: 'Executive Summary & Document Control', part: 'Part I — Executive & Strategic Foundation', summary: 'The complete submission thesis, evidence status and document control.', sourceChapters: [1, 2], evidenceClassification: 'PROJECTED' },
    { number: 2, title: 'Company, Founder & Evidence Audit', part: 'Part I — Executive & Strategic Foundation', summary: 'What AIGAMERIA is, what is missing and how evidence is classified.', sourceChapters: [3], evidenceClassification: 'VERIFIED' },
    { number: 3, title: 'Vision, Mission & Strategic Identity', part: 'Part I — Executive & Strategic Foundation', summary: 'The intelligence-layer ambition, Free-to-User doctrine and category boundaries.', sourceChapters: [4], evidenceClassification: 'VERIFIED' },
    { number: 4, title: 'Global Gaming Market & Industry Overview', part: 'Part II — Market & Problem', summary: 'Verified industry scale, platform convergence and regional dynamics.', sourceChapters: [5], evidenceClassification: 'VERIFIED' },
    { number: 5, title: 'Market Research & Bottom-Up Sizing', part: 'Part II — Market & Problem', summary: 'Defensible TAM/SAM/SOM methodology separating macro context from contestable revenue.', sourceChapters: [6], evidenceClassification: 'PROJECTED' },
    { number: 6, title: 'Industry Problems & Unmet Needs', part: 'Part II — Market & Problem', summary: 'Structural pain points across players, creators, localisation and studios.', sourceChapters: [7], evidenceClassification: 'VERIFIED' },
    { number: 7, title: 'AIGAMERIA Ecosystem Architecture', part: 'Part III — Product & Technology', summary: 'Four-layer connected intelligence architecture and product portfolio overview.', sourceChapters: [8, 9], evidenceClassification: 'PLANNED' },
    { number: 8, title: 'Product Universe: Identity, AI & Community', part: 'Part III — Product & Technology', summary: 'Gamer Intelligence Identity, Personal AI, AI Coach and Connected Network.', sourceChapters: [10, 11, 12, 13], evidenceClassification: 'PLANNED' },
    { number: 9, title: 'Product Universe: Arena, Console, HTML5 & Game Sub', part: 'Part III — Product & Technology', summary: 'Free-entry Arena, Console Intelligence, HTML5 Archive and localisation.', sourceChapters: [14, 15, 16], evidenceClassification: 'CONCEPT' },
    { number: 10, title: 'Product Universe: Economy, Creator, B2B & Global Infrastructure', part: 'Part III — Product & Technology', summary: 'Economy OS, Creator Economy, Developer/B2B SaaS and Global Intelligence Infrastructure.', sourceChapters: [17, 18, 19, 21], evidenceClassification: 'PLANNED' },
    { number: 11, title: 'Technology & AI Architecture', part: 'Part III — Product & Technology', summary: 'Multi-model routing, RAG, edge/cloud infrastructure, security and cost governance.', sourceChapters: [20], evidenceClassification: 'CONCEPT', extraBlocks: techExtras() },
    { number: 12, title: 'Business Model & Free-to-User Economics', part: 'Part IV — Business Model, GTM & Governance', summary: 'Permanent free core, asymmetric unit economics and community/brand promise.', sourceChapters: [26], evidenceClassification: 'PLANNED' },
    { number: 13, title: 'Revenue Architecture, Pricing & 12 Engines', part: 'Part IV — Business Model, GTM & Governance', summary: 'Five independent revenue buckets, twelve candidate engines and multi-tier pricing.', sourceChapters: [27, 28], evidenceClassification: 'PROJECTED' },
    { number: 14, title: 'Competitive Landscape & Differentiation', part: 'Part IV — Business Model, GTM & Governance', summary: 'Incumbent analysis, structural gaps and five reinforcing differentiators.', sourceChapters: [22, 23], evidenceClassification: 'VERIFIED' },
    { number: 15, title: 'Customers, Value Proposition & Global GTM', part: 'Part IV — Business Model, GTM & Governance', summary: 'Research-grounded personas, value flywheel, staged global entry and product-led acquisition.', sourceChapters: [24, 25, 29, 30], evidenceClassification: 'PLANNED' },
    { number: 16, title: 'Partnerships, Operations & Organization', part: 'Part IV — Business Model, GTM & Governance', summary: 'Partnership tracks, lean operating model and organizational capability design.', sourceChapters: [31, 32], evidenceClassification: 'PLANNED' },
    { number: 17, title: 'Hiring, Legal, Privacy & Governance', part: 'Part IV — Business Model, GTM & Governance', summary: 'Headcount plan, regulatory matrix, privacy/security controls and governance calendar.', sourceChapters: [33, 34, 35], evidenceClassification: 'PLANNED' },
    {
      number: 18,
      title: 'Financial Assumptions & Model Audit',
      part: 'Part V — Financial & Investment',
      summary: 'Clean first-principles model, assumption register and Year-3 operating-expense reconciliation.',
      sourceChapters: [36],
      evidenceClassification: 'PROJECTED',
      extraBlocks: [
        {
          type: 'callout',
          title: 'Year-3 operating-expense conflict resolved',
          text: `The unified financialModel.ts is the single source of truth. In the Base Case, 2029 (Year 3) total operating expense is ${fmtExactUsd(y3.totalOpex)}, with ${y3.endingHeadcount} ending FTEs. Any conflicting legacy spreadsheet line is superseded; no separate un-reconciled figure is used in this dossier.`,
        },
        {
          type: 'callout',
          title: 'Recognition and cash discipline',
          text: `Recognized revenue is accrual-basis earned income. Exit ARR is December MRR multiplied by 12 and is never counted as recognized revenue. Base Case 2031 recognized revenue is ${fmtUsd(base.annual[4].recognizedRevenue)}. Forecast, assumption and actual records remain labeled separately.`,
        },
      ],
    },
    { number: 19, title: 'Five-Year Projections, Unit Economics & Ten-Year Outlook', part: 'Part V — Financial & Investment', summary: 'Reconciled 2027–2031 projections, 2027–2037 outlook, unit economics and scenario comparison.', sourceChapters: [38, 37], evidenceClassification: 'PROJECTED' },
    { number: 20, title: 'Funding, Capital Strategy & £250,000 Investment Proposition', part: 'Part V — Financial & Investment', summary: 'The £250,000 milestone-gated investment, use of funds, milestones and capital strategy without invented valuation.', sourceChapters: [39, 40], evidenceClassification: 'PROJECTED', extraBlocks: investmentExtras() },
    { number: 21, title: 'Startup Visa Readiness & Country Profiles', part: 'Part VI — Visa, Impact & Submission', summary: 'Country-specific official startup/innovative-entrepreneur routes, AIGAMERIA readiness and missing evidence.', sourceChapters: [], evidenceClassification: 'PLANNED', extraBlocks: visaExtras() },
    { number: 22, title: 'Execution Roadmap, Risk, References & Submission Checklist', part: 'Part VI — Visa, Impact & Submission', summary: 'Roadmap, KPIs, risk, sensitivity, conclusion, references, appendices, glossary and host-country impact.', sourceChapters: [41, 42, 43, 44, 45, 46, 47, 48], evidenceClassification: 'PLANNED', extraBlocks: closingExtras() },
  ];

  return groups.map((group) => {
    const blocks: ChapterBlock[] = [];
    for (const sourceNumber of group.sourceChapters) {
      const source = byNumber.get(sourceNumber);
      if (!source) continue;
      if (group.sourceChapters.length > 1 || group.extraBlocks?.length) {
        blocks.push({ type: 'subheading', title: `Source chapter ${source.number}: ${source.title}` });
      }
      blocks.push(...source.blocks);
    }
    if (group.extraBlocks) blocks.push(...group.extraBlocks);
    return {
      number: group.number,
      title: group.title,
      part: group.part,
      evidenceClassification: group.evidenceClassification,
      summary: group.summary,
      blocks,
      sourceChapters: group.sourceChapters,
    };
  });
}

export const SUBMISSION_CHAPTER_GROUPS = [
  { range: '1–3', label: 'Executive & Strategic Foundation' },
  { range: '4–6', label: 'Market & Problem' },
  { range: '7–11', label: 'Product & Technology' },
  { range: '12–17', label: 'Business Model, GTM & Governance' },
  { range: '18–20', label: 'Financial & Investment' },
  { range: '21–22', label: 'Visa, Impact & Submission' },
];

export const SUBMISSION_CHAPTER_COUNT = 22;
export const SUBMISSION_SOURCE_CHAPTER_COUNT = 48;
export const VISA_PROFILE_COUNT = STARTUP_VISA_PROFILES.length;

export function submissionFinancialSummary() {
  const scenarios = runAllScenarios();
  return {
    base: scenarios.base,
    conservative: scenarios.conservative,
    aggressive: scenarios.aggressive,
    y3Opex: scenarios.base.annual[2].totalOpex,
    y3Headcount: scenarios.base.annual[2].endingHeadcount,
    y3Revenue: scenarios.base.annual[2].recognizedRevenue,
    y3Ebitda: scenarios.base.annual[2].ebitda,
    y3Mau: scenarios.base.annual[2].endingMau,
    y5Revenue: scenarios.base.annual[4].recognizedRevenue,
    y5ExitArr: scenarios.base.annual[4].exitArr,
    y11Revenue: scenarios.base.annual[10].recognizedRevenue,
    y11EbitdaMargin: scenarios.base.annual[10].ebitdaMarginPct,
    peakFundingNeed: scenarios.base.peakCumulativeNegativeFcf,
    y3Label: `2029 Base: revenue ${fmtUsd(scenarios.base.annual[2].recognizedRevenue)}, EBITDA ${fmtUsd(scenarios.base.annual[2].ebitda)}, MAU ${fmtNum(scenarios.base.annual[2].endingMau)}`,
  };
}
