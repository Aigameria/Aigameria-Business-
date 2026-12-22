import { PRODUCT_PORTFOLIO } from './registers';

export type ProductReadinessStatus =
  | 'Planned'
  | 'Concept only'
  | 'Research and development'
  | 'In development'
  | 'Beta'
  | 'Live but partially verified'
  | 'Live and verified'
  | 'Blocked';

export type EvidenceClassification =
  | 'VERIFIED FACT'
  | 'THIRD-PARTY EVIDENCE'
  | 'MANAGEMENT ASSUMPTION'
  | 'FORECAST'
  | 'STRATEGIC HYPOTHESIS'
  | 'PENDING VALIDATION';

export interface ProductReadiness {
  id: string;
  code: string;
  name: string;
  sourceStatus: 'PLANNED' | 'CONCEPT';
  readinessStatus: ProductReadinessStatus;
  verifiedImplemented: false;
  currentImplementation: string;
  repositoryStatus: string;
  existingFunctionality: string;
  verifiedTests: string;
  knownLimitations: string;
  infrastructureRequirements: string;
  licensingRequirements: string;
  developmentCost: string;
  operationalCost: string;
  monetizationPotential: string;
  launchReadiness: string;
  nextMilestone: string;
  evidenceClassification: EvidenceClassification;
}

const licensingByCode: Record<string, string> = {
  A: 'GDPR/UK AADC/COPPA consent, OAuth scopes, data-processing agreements and export/deletion rights.',
  B: 'Patch content terms, publisher API terms, spoiler/age gating and model-provider data-processing terms.',
  C: 'Official match/replay API terms, out-of-band anti-cheat posture and video/telemetry consent.',
  D: 'Community safety policy, age-appropriate defaults, harassment reporting and minor-safety review.',
  E: 'Free-entry competition rules; paid-entry or cash-prize use requires jurisdiction-specific gaming-law review.',
  F: 'No console OS modification; use public data and non-invasive companion access only.',
  G: 'Written game licence per HTML5 title, developer rev-share terms, CSP sandbox and DMCA takedown process.',
  H: 'Content/licence terms for subtitle/translation workflows; no anti-cheat memory hooks without approval.',
  I: 'Merchant-of-Record/Stripe Connect KYC, tax reporting, escrow and anti-scam marketplace terms.',
  J: 'Creator content rights, sponsorship disclosure, affiliate terms and music/gameplay clip rights.',
  K: 'Data-processing agreements, differential-privacy thresholds, SOC 2 roadmap and API enterprise terms.',
  L: 'Federated schema agreements, enterprise SLAs, data-residency requirements and open API terms.',
};

const monetizationByCode: Record<string, string> = {
  A: 'Free-to-User; drives retention and context for optional Pro and B2B tiers.',
  B: 'Consumer Pro ($8.99/month Base) unlocks deeper reasoning, multi-game agents and priority access.',
  C: 'Consumer Pro post-match/VOD depth and team/org B2B tiers.',
  D: 'Free core; creator/community sponsorship formats later.',
  E: 'Free entry; brand/publisher-funded circuits; no player rake in Base Case.',
  F: 'Affiliate links and optional Pro comparison/cloud-save features.',
  G: 'Ethical ads and 15%–16% developer rev-share; ad-free Pro benefit.',
  H: 'Bundled in Pro and B2B/API localisation tiers.',
  I: '10%–13% marketplace facilitation fee on verified transactions.',
  J: 'Creator Pro and 10%–13% marketplace/sponsorship facilitation fee.',
  K: 'B2B SaaS ($900–$4,500+/month tiers) and metered API infrastructure.',
  L: 'Enterprise licensing, API usage and ecosystem revenue share.',
};

const nextMilestoneByCode: Record<string, string> = {
  A: 'Identity MVP schema + consent vault + export/delete flows; verified test suite and D30 gate.',
  B: 'RAG index for top games/patch notes + golden-set evaluation; token-cost ceiling.',
  C: 'Post-match telemetry parser + three priority drills; anti-cheat-safe integration test.',
  D: 'Compatibility LFG graph + minor-safety defaults + moderation workflow.',
  E: 'Free community bracket prototype + match-verification webhook + sponsor rules.',
  F: 'Web/mobile companion catalog and store/subscription overlap dataset.',
  G: 'Licensed pilot catalogue (150 titles) + CSP sandbox + rev-share ledger test.',
  H: 'Domain glossary and translation quality evaluation across 10 languages.',
  I: 'Verified opportunity directory + Merchant-of-Record payout dry run.',
  J: 'Highlight/guide extraction and attribution-linked Quest prototype.',
  K: 'Cross-game churn cohort prototype + anonymisation threshold test + SOC 2 gap assessment.',
  L: 'Federated schema RFC + enterprise API contract test + OEM sandbox.',
};

export const PRODUCT_READINESS: ProductReadiness[] = PRODUCT_PORTFOLIO.map((product) => {
  const roadmapIsEarly =
    product.roadmapPhase.includes('Phase 1') || product.roadmapPhase.includes('Phase 2A');
  return {
    id: `PRODUCT-${product.code}`,
    code: product.code,
    name: product.name,
    sourceStatus: product.status === 'PLANNED' ? 'PLANNED' : 'CONCEPT',
    readinessStatus: product.status === 'PLANNED' ? 'Planned' : 'Concept only',
    verifiedImplemented: false,
    currentImplementation:
      product.status === 'PLANNED'
        ? 'Approved roadmap capability. No source repository or live telemetry was available for the v2.0 audit (MIR-002).'
        : 'Architectural concept requiring technical, commercial and/or legal validation. No implementation is asserted.',
    repositoryStatus: 'Not Connected — no repository linked in the source plan (MIR-002).',
    existingFunctionality: product.keyCapabilities,
    verifiedTests: 'Not available — no executable codebase or CI test evidence was provided (MIR-002).',
    knownLimitations:
      product.status === 'CONCEPT'
        ? 'Concept only; feasibility, cost, demand and legal constraints still require validation.'
        : 'Roadmap scope is defined, but implementation, test evidence, retention and unit-cost proof remain pending.',
    infrastructureRequirements: product.techDependencies,
    licensingRequirements:
      licensingByCode[product.code] ?? 'Consent, privacy and contractual review required before launch.',
    developmentCost:
      'Not separately budgeted in the source plan. Engineering effort sits inside the consolidated R&D/AI payroll envelope in financialModel.ts.',
    operationalCost:
      'Not separately measured. Inference, cloud, moderation, legal and support costs are provisioned at the portfolio level in the financial model.',
    monetizationPotential: monetizationByCode[product.code] ?? product.monetization,
    launchReadiness: roadmapIsEarly
      ? `Not launch-ready. Roadmap window: ${product.roadmapPhase}.`
      : `Not launch-ready. Later gate; roadmap window: ${product.roadmapPhase}.`,
    nextMilestone: nextMilestoneByCode[product.code] ?? 'Define validation milestone and acceptance gate.',
    evidenceClassification: product.status === 'CONCEPT' ? 'STRATEGIC HYPOTHESIS' : 'MANAGEMENT ASSUMPTION',
  };
});

export const PRODUCT_STATUS_SUMMARY = {
  totalPillars: PRODUCT_PORTFOLIO.length,
  planned: PRODUCT_PORTFOLIO.filter((product) => product.status === 'PLANNED').length,
  concept: PRODUCT_PORTFOLIO.filter((product) => product.status === 'CONCEPT').length,
  liveVerified: 0,
  beta: 0,
  verifiedTestSuites: 0,
  repositoryAccess: 'Not Connected',
  note:
    'No product is labelled production-ready merely because a roadmap exists. All 12 pillars remain PLANNED or CONCEPT under the source audit.',
} as const;

export interface ProductAreaMap {
  id: string;
  area: string;
  mappedPillars: string[];
  readiness: string;
  note: string;
}

export const PRODUCT_AREA_MAP: ProductAreaMap[] = [
  { id: 'AREA-01', area: 'AIGAMERIA Hub', mappedPillars: ['A', 'B', 'C'], readiness: 'PLANNED core MVP, Phase 1', note: 'No verified implementation or live users.' },
  { id: 'AREA-02', area: 'Game Archive', mappedPillars: ['G'], readiness: 'PLANNED pilot, Phase 1B', note: 'Requires licensed HTML5 titles; no catalogue is live.' },
  { id: 'AREA-03', area: 'Console', mappedPillars: ['F'], readiness: 'CONCEPT, Phase 2', note: 'No console API access or certification is asserted.' },
  { id: 'AREA-04', area: 'Game Sub', mappedPillars: ['H'], readiness: 'CONCEPT, Phase 2–3', note: 'No translation quality or real-time integration is verified.' },
  { id: 'AREA-05', area: 'Universal Game Translator', mappedPillars: ['H'], readiness: 'CONCEPT, Phase 2–3', note: 'Domain-glossary translation is a hypothesis pending quality evaluation.' },
  { id: 'AREA-06', area: 'Coach', mappedPillars: ['C'], readiness: 'PLANNED post-match MVP, Phase 1', note: 'No match parser or coaching evaluation exists.' },
  { id: 'AREA-07', area: 'Arena', mappedPillars: ['E'], readiness: 'CONCEPT, Phase 2–3', note: 'Free-entry ladders; paid-entry requires legal review and is excluded from Base Case.' },
  { id: 'AREA-08', area: 'Social', mappedPillars: ['D'], readiness: 'PLANNED, Phase 2A', note: 'No messaging or social graph is live.' },
  { id: 'AREA-09', area: 'Search', mappedPillars: ['B', 'G'], readiness: 'PLANNED, Phase 1', note: 'Search and discovery require RAG evaluation and licensed content.' },
  { id: 'AREA-10', area: 'Developer and Publisher Intelligence', mappedPillars: ['K', 'L'], readiness: 'PLANNED pilot, Phase 1B–2B', note: 'No B2B logos, contracts or pipeline are signed.' },
  { id: 'AREA-11', area: 'AI gaming services', mappedPillars: ['B', 'C', 'H'], readiness: 'PLANNED/CONCEPT, Phase 1–3', note: 'Multi-model routing and coaching are not production-verified.' },
  { id: 'AREA-12', area: 'Creator ecosystem', mappedPillars: ['J'], readiness: 'PLANNED, Phase 2A–2B', note: 'No creator tools are live and no sponsorship marketplace exists.' },
  { id: 'AREA-13', area: 'APIs and integrations', mappedPillars: ['K', 'L'], readiness: 'PLANNED, Phase 1B–2B', note: 'No public API, SDK or partner integration is live.' },
  { id: 'AREA-14', area: 'Gaming economy services', mappedPillars: ['I'], readiness: 'CONCEPT, Phase 3', note: 'Fiat-native payout rails are planned; no marketplace or volume exists.' },
];

export interface TechnologyRoadmapTrack {
  id: string;
  track: string;
  priority: 'Priority 0 — Foundation' | 'Priority 1 — Near-term' | 'Priority 2 — Expansion' | 'Priority 3 — Long-term';
  capabilities: string;
  dependencies: string;
  buildVsReuse: string;
  evidenceClassification: EvidenceClassification;
  risk: string;
}

export const TECHNOLOGY_ROADMAP: TechnologyRoadmapTrack[] = [
  {
    id: 'TECH-01',
    track: 'AI infrastructure & model gateway',
    priority: 'Priority 0 — Foundation',
    capabilities: 'Provider-agnostic model gateway, semantic cache, retries/fallback, usage metering and cost ceilings.',
    dependencies: 'Managed model APIs; vector cache; observability; secret management.',
    buildVsReuse: 'Reuse managed LLM gateways and established provider SDKs; build only the gaming routing policy and evaluation harness.',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
    risk: 'Provider rate limits, outage, cost drift and data-processing terms.',
  },
  {
    id: 'TECH-02',
    track: 'Multi-model routing',
    priority: 'Priority 0 — Foundation',
    capabilities: 'Deterministic intent classification, semantic-cache hit, SLM/flash tier, frontier escalation.',
    dependencies: 'TECH-01; evaluation harness; query telemetry.',
    buildVsReuse: 'Reuse provider model APIs and open routing abstractions; custom logic limited to gaming intent taxonomy.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    risk: 'Bad routing can increase cost or lower answer quality; needs per-tier evals.',
  },
  {
    id: 'TECH-03',
    track: 'APIs & developer platform',
    priority: 'Priority 1 — Near-term',
    capabilities: 'OpenAPI contract, OAuth2/OIDC, per-tenant keys, quotas, webhooks, developer portal.',
    dependencies: 'Identity, metering, WAF/rate limiting, audit logs.',
    buildVsReuse: 'Use an established API gateway and OpenAPI tooling; do not build a bespoke auth server.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    risk: 'Enterprise security review; API terms; cost control and abusive scraping.',
  },
  {
    id: 'TECH-04',
    track: 'Game runtime & HTML5 sandbox',
    priority: 'Priority 1 — Near-term',
    capabilities: 'Licensed HTML5 runtime, CSP-isolated iframe, WebAssembly/Canvas compatibility, cloud-save SDK.',
    dependencies: 'Per-title written licence; CDN; sandbox policy; creator revenue-share ledger.',
    buildVsReuse: 'Reuse browser runtime technologies and proven HTML5 engines where licence terms permit; no proprietary game engine.',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
    risk: 'Licensing, ad arbitrage, malicious third-party script and mobile performance.',
  },
  {
    id: 'TECH-05',
    track: 'Content ingestion & patch freshness',
    priority: 'Priority 0 — Foundation',
    capabilities: 'Official RSS/API ingestion, versioned patch diffs, source provenance, freshness SLO and rollback.',
    dependencies: 'Publisher/wiki terms; ingestion schedule; checksummed knowledge store.',
    buildVsReuse: 'Use official feeds and documented public APIs first; crawl only within terms and robots directives.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    risk: 'Stale data, source-quality bias, rate limits and changing terms.',
  },
  {
    id: 'TECH-06',
    track: 'Search & RAG infrastructure',
    priority: 'Priority 0 — Foundation',
    capabilities: 'Hybrid vector + keyword retrieval, metadata filters, citation verification and spoiler controls.',
    dependencies: 'TECH-05; embedding model provider; vector store; evaluation set.',
    buildVsReuse: 'Use PostgreSQL/pgvector or managed vector search; avoid custom vector database engineering in Phase 1.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    risk: 'Hallucination, retrieval poisoning, licensing and cost per query.',
  },
  {
    id: 'TECH-07',
    track: 'Game translation & accessibility',
    priority: 'Priority 2 — Expansion',
    capabilities: 'Gaming-glossary SLM translation, context-aware subtitles, audio-cue captions and human QA hooks.',
    dependencies: 'TECH-06; per-title glossary; OCR/text integration; accessibility renderer.',
    buildVsReuse: 'Reuse established translation model APIs and OCR; do not build foundation translation models.',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
    risk: 'Slang/tone errors, anti-cheat conflicts, quality variance and language coverage.',
  },
  {
    id: 'TECH-08',
    track: 'Image & gameplay understanding',
    priority: 'Priority 2 — Expansion',
    capabilities: 'VOD frame understanding, mistake clustering and clip-to-coaching evidence.',
    dependencies: 'TECH-01/02; multimodal model APIs; user consent and storage.',
    buildVsReuse: 'Reuse multimodal model APIs and video ingest tools; custom logic limited to coaching taxonomy.',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
    risk: 'Latency/cost, privacy of uploaded clips and misdiagnosis.',
  },
  {
    id: 'TECH-09',
    track: 'Analytics & experimentation',
    priority: 'Priority 0 — Foundation',
    capabilities: 'Privacy-safe event schema, funnel/retention cohorts, experiment flags and product telemetry.',
    dependencies: 'Identity consent; event pipeline; data warehouse.',
    buildVsReuse: 'Use an established product analytics platform; do not build a bespoke analytics pipeline before Series A.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    risk: 'PII leakage, metric bloat and misleading cohort definitions.',
  },
  {
    id: 'TECH-10',
    track: 'Security & trust',
    priority: 'Priority 0 — Foundation',
    capabilities: 'OIDC, RBAC, KMS encryption, CSP, audit logs, rate limiting, vulnerability management.',
    dependencies: 'Cloud IAM/KMS; SIEM/alerting; external pen test.',
    buildVsReuse: 'Reuse cloud IAM/KMS and established OAuth/OIDC libraries; no custom cryptography.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    risk: 'SOC 2 timing, minor-safety failure, account takeover and data residency.',
  },
  {
    id: 'TECH-11',
    track: 'Scalability & performance',
    priority: 'Priority 1 — Near-term',
    capabilities: 'CDN, edge cache, queue/backoff, load budgets and adaptive rendering.',
    dependencies: 'Observability; load tests; cloud autoscaling.',
    buildVsReuse: 'Reuse managed CDN/queue/cache infrastructure; keep low-powered mobile as a first-class profile.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    risk: 'AI cost spikes, cold starts and mobile memory pressure.',
  },
  {
    id: 'TECH-12',
    track: 'Developer integrations',
    priority: 'Priority 1 — Near-term',
    capabilities: 'OAuth linking, signed webhooks, SDKs, sandbox keys and partner documentation.',
    dependencies: 'TECH-03; partner API terms; audit logging.',
    buildVsReuse: 'Reuse standard OAuth/OIDC and OpenAPI generators; custom adapters only for platform constraints.',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
    risk: 'Platform API restrictions, partner procurement and maintenance burden.',
  },
];
