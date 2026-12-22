import { REVENUE_ENGINES } from './cinematicContent';

export type EvidenceClassification =
  | 'VERIFIED FACT'
  | 'MEASURED DATA'
  | 'THIRD-PARTY EVIDENCE'
  | 'MANAGEMENT ASSUMPTION'
  | 'FORECAST'
  | 'STRATEGIC HYPOTHESIS'
  | 'PENDING VALIDATION';

export type CommercialPriority =
  | 'Priority 0 — Required for launch'
  | 'Priority 1 — High-value near-term'
  | 'Priority 2 — Medium-term expansion'
  | 'Priority 3 — Long-term opportunity'
  | 'Experimental — Unvalidated hypothesis';

export type FinancialRevenueBucket =
  | 'revConsumerPro'
  | 'revB2bSaas'
  | 'revApiInfra'
  | 'revCreatorMarketplace'
  | 'revAdsSponsorsAffiliate';

export interface RevenueStreamModel {
  id: string;
  name: string;
  financialBucket: FinancialRevenueBucket | null;
  modeledIndependently: boolean;
  treatment: string;
  evidenceClassification: EvidenceClassification;
  note: string;
}

/**
 * Five independent revenue buckets are the only streams that feed recognized
 * revenue in financialModel.ts. Other candidate engines are mapped into those
 * buckets or excluded so the model never double-counts the same payer value.
 */
export const REVENUE_STREAM_MODELS: RevenueStreamModel[] = [
  {
    id: 'consumer-pro',
    name: 'Optional Consumer Pro',
    financialBucket: 'revConsumerPro',
    modeledIndependently: true,
    treatment: 'Independent subscription revenue = ending Pro subscribers × monthly ARPU.',
    evidenceClassification: 'FORECAST',
    note: 'Base Case conversion and churn are management assumptions; no paid subscriber actuals exist.',
  },
  {
    id: 'b2b-saas',
    name: 'B2B Studio Intelligence SaaS',
    financialBucket: 'revB2bSaas',
    modeledIndependently: true,
    treatment: 'Independent recurring revenue = ending B2B logos × monthly ARPA, with annual-prepay cash timing separated.',
    evidenceClassification: 'FORECAST',
    note: 'Pilot logo counts are planned, not signed customers.',
  },
  {
    id: 'api-infra',
    name: 'Developer APIs & Data Infrastructure',
    financialBucket: 'revApiInfra',
    modeledIndependently: true,
    treatment: 'Independent usage revenue = API accounts × monthly ARPA.',
    evidenceClassification: 'FORECAST',
    note: 'No API customers or contracts are asserted as existing.',
  },
  {
    id: 'creator-marketplace',
    name: 'Creator Tools & Economy Marketplace Take',
    financialBucket: 'revCreatorMarketplace',
    modeledIndependently: true,
    treatment: 'Independent take-rate revenue = MAU × modeled GMV per MAU × 10%–13% take rate.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    note: 'Marketplace liquidity and take rate are hypotheses, not measured GMV.',
  },
  {
    id: 'ads-sponsors-affiliate',
    name: 'Ethical Ads, Sponsorships & Affiliate Discovery',
    financialBucket: 'revAdsSponsorsAffiliate',
    modeledIndependently: true,
    treatment: 'Independent yield = free MAU × blended RPM; advertising, sponsorships and affiliate are held in one bucket to avoid double-counting the same attention inventory.',
    evidenceClassification: 'FORECAST',
    note: 'RPM trajectory is an assumption; no ad inventory, campaign or affiliate contract exists today.',
  },
  {
    id: 'branded-arena',
    name: 'Branded Arena Sponsorships',
    financialBucket: 'revAdsSponsorsAffiliate',
    modeledIndependently: false,
    treatment: 'Bundled inside the ads/sponsors/affiliate bucket; no separate revenue line is added.',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
    note: 'Sponsor-funded free-entry circuits require legal review and demand validation.',
  },
  {
    id: 'publisher-launch',
    name: 'Publisher Launch & Featured Discovery',
    financialBucket: 'revAdsSponsorsAffiliate',
    modeledIndependently: false,
    treatment: 'Bundled inside the ads/sponsors/affiliate bucket; labeled placement policy required.',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
    note: 'No publisher launch fee or placement is sold.',
  },
  {
    id: 'game-sub-licensing',
    name: 'Game Sub B2B Localisation Licensing',
    financialBucket: 'revB2bSaas',
    modeledIndependently: false,
    treatment: 'Bundled inside B2B Studio SaaS and metered API value; no separate line is added.',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
    note: 'Pricing per word/title and human-QA network are planned.',
  },
  {
    id: 'enterprise-oem',
    name: 'Enterprise OEM & Telecom Integrations',
    financialBucket: 'revApiInfra',
    modeledIndependently: false,
    treatment: 'Upside within the API/data infrastructure bucket; not separately forecast before Phase 4.',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
    note: 'Requires 9–15 month enterprise cycle and custom integration engineering.',
  },
  {
    id: 'cloud-hosting',
    name: 'Optional Cloud Hosting & Tournament Infrastructure',
    financialBucket: null,
    modeledIndependently: false,
    treatment: 'Deferred; low-margin pass-through infrastructure excluded from Base Case revenue.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    note: 'Only pursued if a partner funds dedicated capacity and margin.',
  },
  {
    id: 'regulated-arena',
    name: 'Regulated Paid-Entry Arena',
    financialBucket: null,
    modeledIndependently: false,
    treatment: 'Excluded from Base Case until qualified legal opinion and jurisdiction-specific licensing exist.',
    evidenceClassification: 'PENDING VALIDATION',
    note: 'Not treated as approved, licensed or legally compliant.',
  },
  {
    id: 'future-financial-services',
    name: 'Future Ecosystem Financial / Token Services',
    financialBucket: null,
    modeledIndependently: false,
    treatment: 'Excluded and strictly non-prerequisite. No token or speculative asset is required for the core product.',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
    note: 'Only considered if clear fiat/UX utility and regulatory counsel exist.',
  },
];

const priorityByRank: Record<string, CommercialPriority> = {
  '01': 'Priority 1 — High-value near-term',
  '02': 'Priority 0 — Required for launch',
  '03': 'Priority 1 — High-value near-term',
  '04': 'Priority 1 — High-value near-term',
  '05': 'Priority 2 — Medium-term expansion',
  '06': 'Priority 2 — Medium-term expansion',
  '07': 'Priority 2 — Medium-term expansion',
  '08': 'Priority 3 — Long-term opportunity',
  '09': 'Priority 2 — Medium-term expansion',
  '10': 'Priority 3 — Long-term opportunity',
  '11': 'Priority 3 — Long-term opportunity',
  '12': 'Experimental — Unvalidated hypothesis',
};

const targetCustomerByRank: Record<string, string> = {
  '01': 'Indie, AA and AAA studios, publishers and live-ops teams',
  '02': 'Competitive and core cross-platform gamers',
  '03': 'Studios, platforms and developer teams needing metered intelligence',
  '04': 'Brands, publishers and players seeking opt-in discovery',
  '05': 'Creators, coaches, UGC builders and micro-studios',
  '06': 'Community organisers, brands and hardware sponsors',
  '07': 'Publishers and studios launching games into high-intent discovery',
  '08': 'Hardware OEMs, cloud carriers and smart-TV platforms',
  '09': 'Indie and AA studios needing affordable localisation',
  '10': 'Communities, clubs and tournament organisers',
  '11': 'Competitive players in jurisdictions where paid entry is cleared',
  '12': 'Ecosystem participants seeking optional settlement services',
};

const acquisitionModelByRank: Record<string, string> = {
  '01': 'Founder-led B2B outbound plus free Community Sentiment Card; no measured engine CAC.',
  '02': 'Programmatic patch SEO, shareable Identity Cards, HTML5 links and creator attribution; blended CAC is a model assumption.',
  '03': 'Developer relations, self-serve API portal and B2B account expansion; no measured API CAC.',
  '04': 'Free HTML5 instant-play funnel, transparent Quests and affiliate attribution; no ad inventory is assumed.',
  '05': 'Creator referral loops and attributed guide embeds; marketplace CAC is not measured.',
  '06': 'Higher-education, collegiate and publisher partnerships; sponsor-funded acquisition.',
  '07': 'Published landing pages and discovery placements; only sold when transparently labelled.',
  '08': 'Enterprise business development; 9–15 month sales cycle assumed in the plan.',
  '09': 'Bundled with Studio/API sales; no standalone localisation sales team.',
  '10': 'Community-led distribution; deferred until a compliant entry is structured.',
  '11': 'Deferred; requires gaming-law and payment-intermediary opinions.',
  '12': 'Deferred; no distribution or token assumption in the model.',
};

export interface CommercialOpportunity {
  id: string;
  name: string;
  priority: CommercialPriority;
  targetCustomer: string;
  customerProblem: string;
  valueProposition: string;
  pricingModel: string;
  expectedAcquisitionCost: string;
  salesCycle: string;
  operationalRequirements: string;
  legalDependencies: string;
  revenuePotential: string;
  validationRequirements: string;
  launchConditions: string;
  evidenceClassification: EvidenceClassification;
  source: string;
}

export const COMMERCIAL_OPPORTUNITIES: CommercialOpportunity[] = REVENUE_ENGINES.map((engine) => ({
  id: `OPP-${engine.rank}`,
  name: engine.name,
  priority: priorityByRank[engine.rank] ?? 'Experimental — Unvalidated hypothesis',
  targetCustomer: targetCustomerByRank[engine.rank] ?? 'Target segment requires validation',
  customerProblem: engine.payer,
  valueProposition: engine.margin,
  pricingModel: engine.payer,
  expectedAcquisitionCost: acquisitionModelByRank[engine.rank] ?? 'Not measured',
  salesCycle:
    engine.rank === '08' || engine.rank === '03'
      ? '9–15 months for enterprise; self-serve for smaller API accounts'
      : engine.rank <= '02' || engine.rank === '04'
        ? 'Self-serve or PLG; not signed pipeline'
        : 'Target 30-day pilot where applicable; not measured',
  operationalRequirements: engine.gate,
  legalDependencies:
    engine.rank === '11' || engine.rank === '12'
      ? 'Qualified gaming/skill-contest, payments and consumer-protection advice required'
      : engine.rank === '05'
        ? 'KYC/Merchant-of-Record payout rail and tax reporting'
        : engine.rank === '04'
          ? 'FTC disclosure, age-appropriate advertising and AADC limits'
          : 'GDPR/AADC consent, DPA and platform API terms',
  revenuePotential: engine.margin,
  validationRequirements: engine.gate,
  launchConditions:
    engine.verdictKind === 'excluded'
      ? 'Excluded from Base Case; may launch only after separate validation and legal clearance'
      : engine.gate,
  evidenceClassification: 'STRATEGIC HYPOTHESIS',
  source: `Revenue Architecture Chapter 27, engine ${engine.rank}; ${engine.verdict}`,
}));

export interface StrategyDeliverable {
  id: string;
  title: string;
  horizon: string;
  summary: string;
  chapterRefs: string;
  evidenceClassification: EvidenceClassification;
}

export const STRATEGY_DELIVERABLES: StrategyDeliverable[] = [
  {
    id: 'STRAT-01',
    title: 'Complete global business strategy',
    horizon: '2027–2037',
    summary: 'Global-by-design digital launch with staged physical entry; Free-to-User core and a platform-neutral intelligence layer.',
    chapterRefs: 'Ch. 2, 4, 29',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
  },
  {
    id: 'STRAT-02',
    title: 'Business model architecture',
    horizon: '2027–2037',
    summary: 'Five independent recognized-revenue buckets, one identity spine and optional Pro/B2B monetization around a permanently free core.',
    chapterRefs: 'Ch. 26–28',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
  },
  {
    id: 'STRAT-03',
    title: 'Revenue stream prioritization',
    horizon: '2027–2031',
    summary: 'Consumer Pro is the only launch-critical revenue engine; B2B/API/affiliate are near-term validation engines; other engines are staged or experimental.',
    chapterRefs: 'Ch. 27',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
  },
  {
    id: 'STRAT-04',
    title: 'Competitive differentiation',
    horizon: '2027–2031',
    summary: 'Hardware and storefront neutrality, identity-first AI context, multi-genre accessibility and closed-loop B2B intelligence.',
    chapterRefs: 'Ch. 23',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
  },
  {
    id: 'STRAT-05',
    title: 'Go-to-market strategy',
    horizon: '2027–2028',
    summary: 'Product-led growth through patch SEO, shareable identity, instant HTML5 links and creator attribution; no paid UA scaling before D30 validation.',
    chapterRefs: 'Ch. 29–30',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
  },
  {
    id: 'STRAT-06',
    title: 'B2B acquisition strategy',
    horizon: '2027–2029',
    summary: 'Free Community Sentiment Card as wedge, then 30-day pilot to Studio Starter and Enterprise Publisher expansion.',
    chapterRefs: 'Ch. 19, 30',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
  },
  {
    id: 'STRAT-07',
    title: 'Partnership strategy',
    horizon: '2027–2037',
    summary: 'Four tracks: indie/AA studios, HTML5 developers, mid-tier creators and hardware/cloud carriers. Zero signed deals are claimed.',
    chapterRefs: 'Ch. 31',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
  },
  {
    id: 'STRAT-08',
    title: 'Geographic expansion strategy',
    horizon: '2027–2033',
    summary: 'English-first global digital launch. Sequenced beachheads: North America/UK/EU5, then LATAM/SEA, then APAC/MENA and OEM partnerships.',
    chapterRefs: 'Ch. 5, 29',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
  },
  {
    id: 'STRAT-09',
    title: 'Organizational structure',
    horizon: '2027–2031',
    summary: 'Lean founder-led Phase 1, functional allocation across engineering 48%, product/trust 18%, growth/B2B 22% and G&A 12%.',
    chapterRefs: 'Ch. 32–33',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
  },
  {
    id: 'STRAT-10',
    title: 'Hiring and outsourcing roadmap',
    horizon: '2027–2037',
    summary: 'Headcount rises from 10 ending FTEs in 2027 to 72 in 2031 and 225 in 2037 in the Base Case; fractional legal, privacy and finance support precede full-time hires.',
    chapterRefs: 'Ch. 32–33',
    evidenceClassification: 'FORECAST',
  },
  {
    id: 'STRAT-11',
    title: 'Operating expense strategy',
    horizon: '2027–2031',
    summary: 'Payroll-linked costs dominate; marketing is floor-based and gated by retention, legal and privacy spend is provisioned, and AI inference cost is routed down over time.',
    chapterRefs: 'Ch. 33, 37, 43',
    evidenceClassification: 'FORECAST',
  },
  {
    id: 'STRAT-12',
    title: 'Five-year execution roadmap',
    horizon: '2027–2031',
    summary: 'Stage-gated phases 1A/1B, 2A/2B and 3: foundation, wedge/pilots, network/localization, creator/API scale and global operating leverage.',
    chapterRefs: 'Ch. 41',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
  },
  {
    id: 'STRAT-13',
    title: 'Ten-year strategic vision',
    horizon: '2032–2037',
    summary: 'From operating leverage to intelligence infrastructure: federated agent protocols, cross-ecosystem capability fabric and OEM integrations, financed from operating cash flow in the Base Case.',
    chapterRefs: 'Ch. 38, 45',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
  },
];

export interface B2BPipelineStage {
  stage: string;
  entryCondition: string;
  conversionAssumption: string;
  evidenceClassification: EvidenceClassification;
  note: string;
}

export const B2B_PIPELINE_STAGES: B2BPipelineStage[] = [
  {
    stage: '01 — Free Community Sentiment Card',
    entryCondition: 'Studio claims or is matched to a free baseline product sentiment card; no personal data is exposed.',
    conversionAssumption: 'Not measured. Target 12%–18% of active card users accept a pilot conversation.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    note: 'PLG wedge; no signed pipeline is asserted.',
  },
  {
    stage: '02 — Studio Starter 30-day pilot',
    entryCondition: 'Written pilot scope, data-processing terms and a named success metric.',
    conversionAssumption: 'Not measured. Target 30%–40% of completed pilots convert to paid Starter.',
    evidenceClassification: 'PENDING VALIDATION',
    note: 'Pilot availability drives the 30-day pilot-to-paid gate in Chapter 31.',
  },
  {
    stage: '03 — Studio Growth subscription',
    entryCondition: 'Pilot success, security review and procurement approval for $900–$1,450/month.',
    conversionAssumption: 'Not measured. Target 1.4% monthly logo churn and 115%+ NRR over time.',
    evidenceClassification: 'FORECAST',
    note: 'Conversion and churn are Base Case planning assumptions.',
  },
  {
    stage: '04 — Enterprise Publisher / OEM',
    entryCondition: 'Security questionnaire, DPA, SLA and custom integration scope.',
    conversionAssumption: 'Not measured. Assumed 9–15 month enterprise sales cycle.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    note: 'No enterprise contract, logo or procurement approval exists today.',
  },
];

export const PIPELINE_HEALTH_NOTE =
  'Pipeline status: Not Connected. No CRM, booked opportunities, signed pilots, contracts or actual conversion rates are available in the source plan. Stage conversion values are management assumptions and must be replaced with measured CRM data.';

export const ORGANIZATION_ALLOCATION = [
  { function: 'Engineering & AI Systems', sharePct: 48, note: 'Core competency; never outsourced.' },
  { function: 'Product, Design & Trust Operations', sharePct: 18, note: 'Moderation, community safety and QA scale with MAU.' },
  { function: 'Growth, Partnerships & B2B Sales', sharePct: 22, note: 'PLG-led with founder-led B2B until repeatable.' },
  { function: 'G&A, Legal Ops & Finance', sharePct: 12, note: 'Fractional counsel/CFO in Phase 1; in-house after Series A.' },
];

export const HIRING_ROADMAP = [
  { year: 2027, yearIndex: 1, endingHeadcount: 10, phase: 'Phase 1 — founder-led core plus fractional specialists' },
  { year: 2028, yearIndex: 2, endingHeadcount: 20, phase: 'Phase 2A — network, trust and localisation' },
  { year: 2029, yearIndex: 3, endingHeadcount: 34, phase: 'Phase 2B — creator, API and enterprise' },
  { year: 2030, yearIndex: 4, endingHeadcount: 52, phase: 'Phase 3 — regional leverage' },
  { year: 2031, yearIndex: 5, endingHeadcount: 72, phase: 'Phase 3 — operating leverage and B2B scale' },
  { year: 2032, yearIndex: 6, endingHeadcount: 96, phase: 'Phase 4 — intelligence infrastructure' },
  { year: 2033, yearIndex: 7, endingHeadcount: 122, phase: 'Phase 4 — platform and alliances' },
  { year: 2034, yearIndex: 8, endingHeadcount: 148, phase: 'Phase 4 — global ecosystems' },
  { year: 2035, yearIndex: 9, endingHeadcount: 174, phase: 'Phase 4 — OEM and enterprise' },
  { year: 2036, yearIndex: 10, endingHeadcount: 200, phase: 'Phase 4 — federated infrastructure' },
  { year: 2037, yearIndex: 11, endingHeadcount: 225, phase: 'Phase 4 — long-term ambition' },
];
