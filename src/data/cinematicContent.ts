export type SceneId =
  | 'gateway'
  | 'opportunity'
  | 'universe'
  | 'products'
  | 'business-engine'
  | 'market'
  | 'technology'
  | 'growth'
  | 'financial'
  | 'investment'
  | 'future';

export interface SceneMeta {
  id: SceneId;
  number: number;
  code: string;
  title: string;
  kicker: string;
  short: string;
}

export const SCENES: SceneMeta[] = [
  {
    id: 'gateway',
    number: 1,
    code: '01',
    title: 'The Gateway',
    kicker: 'AIGAMERIA',
    short: 'The intelligence layer of gaming.',
  },
  {
    id: 'opportunity',
    number: 2,
    code: '02',
    title: 'The Global Opportunity',
    kicker: 'Market inflection',
    short: 'Scale, fragmentation and the strategic opening.',
  },
  {
    id: 'universe',
    number: 3,
    code: '03',
    title: 'The AIGAMERIA Universe',
    kicker: 'Ecosystem intelligence',
    short: 'One neutral layer connecting ten participants.',
  },
  {
    id: 'products',
    number: 4,
    code: '04',
    title: 'The Product Universe',
    kicker: '12 modular pillars',
    short: 'Planned and conceptual products, honestly labelled.',
  },
  {
    id: 'business-engine',
    number: 5,
    code: '05',
    title: 'The Business Engine',
    kicker: 'Free-to-User economics',
    short: 'How free utility funds a durable intelligence business.',
  },
  {
    id: 'market',
    number: 6,
    code: '06',
    title: 'Market & Competitive Intelligence',
    kicker: 'TAM · SAM · SOM',
    short: 'Contestable market and structural differentiation.',
  },
  {
    id: 'technology',
    number: 7,
    code: '07',
    title: 'Technology & Architecture',
    kicker: 'Multi-model intelligence',
    short: 'The planned identity, RAG, routing and trust stack.',
  },
  {
    id: 'growth',
    number: 8,
    code: '08',
    title: 'Growth & Global Expansion',
    kicker: 'Stage-gated roadmap',
    short: 'Six phases from foundation to intelligence infrastructure.',
  },
  {
    id: 'financial',
    number: 9,
    code: '09',
    title: 'Financial Intelligence',
    kicker: 'First-principles model',
    short: 'Revenue, runway, sensitivity and scenario analysis.',
  },
  {
    id: 'investment',
    number: 10,
    code: '10',
    title: 'Investment & Strategic Partnerships',
    kicker: 'Milestone-gated capital',
    short: 'Thesis, allocation, risks and partner tracks.',
  },
  {
    id: 'future',
    number: 11,
    code: '11',
    title: 'The Future',
    kicker: 'Long-term ambition',
    short: 'The intelligence layer of the global gaming industry.',
  },
];

export interface EcosystemNode {
  id: string;
  name: string;
  kind: string;
  role: string;
  functionality: string;
  value: string;
  relationship: string;
  phase: string;
  accent: 'orange' | 'blue' | 'violet' | 'green' | 'silver';
}

export const ECOSYSTEM_NODES: EcosystemNode[] = [
  {
    id: 'players',
    name: 'Players',
    kind: 'Demand side',
    role: 'The Free-to-User core of the entire ecosystem.',
    functionality:
      'Own a portable Gamer Intelligence Identity, link game libraries, set playstyle and privacy preferences, discover games and connect with compatible squads.',
    value:
      'A permanent free core: identity, basic AI guidance, discovery, squad matching and instant browser play are not paywalled.',
    relationship:
      'Supplies consented library, preference, skill and session signals to the Gamer Intelligence Identity (Pillar A) and receives context-aware AI in return.',
    phase: 'Phase 1 foundation; every phase expands player utility.',
    accent: 'orange',
  },
  {
    id: 'games',
    name: 'Games',
    kind: 'Content & live worlds',
    role: 'The software, live services and interactive worlds players gather around.',
    functionality:
      'Provide titles, live patch notes, builds, storefront metadata and, where permitted, official match or progression APIs.',
    value:
      'Version-accurate knowledge turns static game data into grounded guidance instead of stale generic answers.',
    relationship:
      'Grounds Personal AI, AI Coach and Game Sub through versioned patch RAG; licensed HTML5 titles power the instant-play Archive.',
    phase: 'Phase 1 patch RAG; Phase 1B HTML5 pilot; Phase 2–3 expansion.',
    accent: 'blue',
  },
  {
    id: 'ai-intelligence',
    name: 'AI Intelligence',
    kind: 'Reasoning layer',
    role: 'AIGAMERIA’s multi-model reasoning and knowledge engine.',
    functionality:
      'Routes intent across semantic cache, small domain models and frontier models; injects player context; verifies answers against live patch data and evaluation gates.',
    value:
      'Lower cost per answer, faster routine lookups and deeper reasoning only when the question requires it.',
    relationship:
      'Layer 2 of the architecture: Personal AI (Pillar B), AI Coach (Pillar C) and Game Sub (Pillar H) share the same identity and knowledge spine.',
    phase: 'Phase 1 MVP; multimodal coaching Phase 3; agent mesh Phase 4 ambition.',
    accent: 'violet',
  },
  {
    id: 'communities',
    name: 'Gaming Communities',
    kind: 'Social layer',
    role: 'Clans, guilds, co-op groups, creator communities and competitive circles.',
    functionality:
      'Compatibility-based LFG, shared session availability, reputation and positive endorsement signals, moderated community spaces.',
    value:
      'Finds compatible teammates by schedule, language, temperament and skill rather than noisy random matchmaking.',
    relationship:
      'Connected Gaming Network (Pillar D) is the social surface of the identity graph; it hands off to existing voice tools rather than replacing them.',
    phase: 'Phase 2A (2028), after Phase 1 retention gates.',
    accent: 'green',
  },
  {
    id: 'creators',
    name: 'Creators',
    kind: 'Knowledge & distribution',
    role: 'Streamers, guide writers, coaches and community publishers.',
    functionality:
      'Create guides, clips, structured builds and localised content; receive attribution and participate in verified sponsor or coaching marketplaces.',
    value:
      'Turns creator expertise into durable, cited knowledge that reaches high-intent players with transparent attribution.',
    relationship:
      'Creator Economy (Pillar J) feeds attributed guides into the AI knowledge layer and returns affiliate, tip and marketplace value to creators.',
    phase: 'Phase 2A Creator Studio beta; Phase 2B sponsorship and marketplace scale.',
    accent: 'orange',
  },
  {
    id: 'developers',
    name: 'Developers',
    kind: 'B2B supply side',
    role: 'Indie, AA and AAA studios, publishers and live-ops teams.',
    functionality:
      'Use privacy-preserving cross-ecosystem demand, churn and sentiment intelligence; access Game Sub localisation APIs and high-intent discovery campaigns.',
    value:
      'Sees why players leave across games, not only what happened inside one title, with k-anonymised cohorts and no raw personal data resale.',
    relationship:
      'Developer & B2B Infrastructure (Pillar K) is the high-margin commercial engine; studios remain the primary B2B payer.',
    phase: 'Phase 1B pilot cohort; Phase 2A SaaS GA; Phase 2B enterprise API.',
    accent: 'blue',
  },
  {
    id: 'platforms',
    name: 'Gaming Platforms',
    kind: 'Distribution layer',
    role: 'PC storefronts, console networks, mobile stores, cloud services and instant-play portals.',
    functionality:
      'Provide account linking, public profile and library APIs, storefront metadata, subscription catalogues and distribution surfaces.',
    value:
      'AIGAMERIA is designed to complement storefronts and consoles with a neutral cross-platform intelligence layer, not replace them.',
    relationship:
      'Identity adapters link public profiles where permitted; platforms are distribution and data partners, never treated as owned by AIGAMERIA.',
    phase: 'Phase 1 OAuth/public APIs; Phase 2 console companion; Phase 4 OEM and carrier integrations.',
    accent: 'silver',
  },
  {
    id: 'digital-economy',
    name: 'Digital Economy',
    kind: 'Value exchange',
    role: 'The fiat-native layer for legitimate gaming work and creator commerce.',
    functionality:
      'Verified opportunity directory, milestone escrow, tax-form collection, Merchant-of-Record payouts and transparent marketplace facilitation.',
    value:
      'Organises legitimate studio playtests, UGC bounties, coaching and creator deals without promising guaranteed income or requiring crypto tokens.',
    relationship:
      'AIGAMERIA Economy OS (Pillar I) is a Phase 3 concept: 10%–13% marketplace facilitation fee on verified transactions, with fiat payout rails.',
    phase: 'Phase 3 (2029 directory beta; 2030+ verified marketplace).',
    accent: 'green',
  },
  {
    id: 'ai-agents',
    name: 'AI Agents',
    kind: 'Third-party intelligence',
    role: 'External and partner agents that need trusted gaming context and tools.',
    functionality:
      'Access federated schemas, consented identity context and domain tools through an open agent/tool interface in the Phase 4 ambition.',
    value:
      'A common intelligence fabric lets specialist agents serve players and studios without every agent rebuilding gaming context from scratch.',
    relationship:
      'Global Intelligence Infrastructure (Pillar L) is a long-term concept: standardised APIs, enterprise SLAs and federated agent protocols.',
    phase: 'Phase 4 long-term strategic ambition (2032–2037).',
    accent: 'violet',
  },
  {
    id: 'external-services',
    name: 'External Services',
    kind: 'Infrastructure & governance',
    role: 'Hardware OEMs, cloud carriers, payment rails, identity providers, moderation and localisation tooling.',
    functionality:
      'Provide compute, identity, billing, tax, content delivery, translation and trust-and-safety infrastructure through documented integrations.',
    value:
      'Lets AIGAMERIA remain lean and platform-neutral while meeting enterprise reliability, privacy and payment obligations.',
    relationship:
      'External providers are dependencies, not claimed partners: no signed commercial partnerships are asserted in the source plan.',
    phase: 'Ongoing enablement; OEM and carrier licensing is a Phase 4 upside.',
    accent: 'silver',
  },
];

export interface RevenueEngine {
  rank: string;
  name: string;
  payer: string;
  margin: string;
  gate: string;
  verdict: string;
  verdictKind: 'core' | 'included' | 'upside' | 'deferred' | 'excluded';
}

export const REVENUE_ENGINES: RevenueEngine[] = [
  {
    rank: '01',
    name: 'B2B Intelligence Subscriptions',
    payer: 'Studios and publishers pay $1.1k–$2.5k+/mo for churn, sentiment and demand dashboards.',
    margin: '82%–86% gross margin; enterprise sales and customer-success cost.',
    gate: 'Y1 Q3 pilot; GDPR anonymisation.',
    verdict: 'CORE ENGINE (Modeled)',
    verdictKind: 'core',
  },
  {
    rank: '02',
    name: 'Optional Consumer Pro (“Intelligence Plus”)',
    payer: 'Power gamers pay $7.99–$9.49/mo for deeper AI Coach review, unlimited reasoning and ad-free play.',
    margin: '80%–89% gross margin; frontier AI and Stripe fees at 3.2%.',
    gate: 'Y1 Q3 launch; consumer auto-renew compliance.',
    verdict: 'CORE ENGINE (Modeled)',
    verdictKind: 'core',
  },
  {
    rank: '03',
    name: 'Developer APIs & Data Infrastructure',
    payer: 'Studios and platforms pay metered $340–$520/mo+ for Game Sub, RAG and telemetry APIs.',
    margin: '84%+ gross margin; API gateway and SLA infrastructure.',
    gate: 'Y2 Q2 GA; enterprise SLA and SOC 2.',
    verdict: 'CORE ENGINE (Modeled)',
    verdictKind: 'core',
  },
  {
    rank: '04',
    name: 'Transparent Ads, Quests & Affiliate Discovery',
    payer: 'Brands and publishers fund opt-in Archive pre-roll, Quests and store/hardware affiliate CPA.',
    margin: '75%–82% gross margin after 15% HTML5 developer revenue share.',
    gate: 'Y2 Q1 scale; FTC disclosure and AADC child limits.',
    verdict: 'CORE ENGINE (Modeled)',
    verdictKind: 'core',
  },
  {
    rank: '05',
    name: 'Creator Tools & Economy Marketplace Take',
    payer: '10%–13% commission on verified coaching, UGC bounties and sponsor deals.',
    margin: '78%–83% gross margin after Stripe Connect and vetting.',
    gate: 'Y2 Q2–Y3 beta; KYC and Merchant-of-Record payout compliance.',
    verdict: 'CORE ENGINE (Modeled)',
    verdictKind: 'core',
  },
  {
    rank: '06',
    name: 'Branded Arena Sponsorships',
    payer: 'Hardware, energy and game brands sponsor free-entry tournament circuits.',
    margin: '70%–75% gross margin; live bracket operations and prizing.',
    gate: 'Y2+; contest and sweepstakes legal review.',
    verdict: 'INCLUDED IN ADS/SPONSORS',
    verdictKind: 'included',
  },
  {
    rank: '07',
    name: 'Publisher Launch & Featured Discovery',
    payer: 'Studios pay transparent CPA or flat fee for targeted launch spotlight.',
    margin: '85% gross margin; editorial/ad separation policy.',
    gate: 'Y2+; mandatory “Sponsored” badge.',
    verdict: 'INCLUDED IN ADS/SPONSORS',
    verdictKind: 'included',
  },
  {
    rank: '08',
    name: 'Enterprise OEM / Telco Integrations',
    payer: 'Hardware OEMs and cloud carriers license white-label companion SDKs.',
    margin: '80%+ gross margin; long 9–15 month enterprise cycle.',
    gate: 'Y4+ upside; custom integration engineering.',
    verdict: 'LATE-STAGE UPSIDE',
    verdictKind: 'upside',
  },
  {
    rank: '09',
    name: 'Game Sub B2B Localization Licensing',
    payer: 'Indie and AA studios pay per-word or per-title for AI plus human-QA localisation.',
    margin: '72%–78% gross margin; QA reviewer network.',
    gate: 'Y2–Y3; bundled in B2B and API tiers.',
    verdict: 'BUNDLED IN ENGINES #1 & #3',
    verdictKind: 'included',
  },
  {
    rank: '10',
    name: 'Optional Cloud Hosting / Tournament Infrastructure',
    payer: 'Communities and clubs pay for dedicated scrim servers or private event portals.',
    margin: '55%–65% gross margin; heavy cloud compute pass-through.',
    gate: 'De-prioritised (lower margin than intelligence).',
    verdict: 'DEFERRED / LOW PRIORITY',
    verdictKind: 'deferred',
  },
  {
    rank: '11',
    name: 'Regulated Paid-Entry Arena',
    payer: 'Entry-fee tournament rake, subject to gaming and skill-contest law.',
    margin: '60% gross margin; heavy compliance, KYC and fraud cost.',
    gate: 'Deferred to Y4+ only if legally cleared.',
    verdict: 'EXCLUDED FROM BASE MODEL',
    verdictKind: 'excluded',
  },
  {
    rank: '12',
    name: 'Future Ecosystem Financial / Token Services',
    payer: 'Optional programmable settlement rails; strictly non-prerequisite.',
    margin: 'Uncertain; high regulatory overhead.',
    gate: 'Only if clear fiat and UX utility plus licence.',
    verdict: 'EXCLUDED / NON-PREREQUISITE',
    verdictKind: 'excluded',
  },
];

export interface PricingTier {
  tier: string;
  customer: string;
  price: string;
  included: string;
  guardrail: string;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    tier: 'Free-to-User Core',
    customer: 'All global gamers',
    price: '$0 / forever',
    included:
      'Gamer Identity, Personal AI within daily fair-use limits, post-match summary, Network LFG, HTML5 Archive and free Arena.',
    guardrail: 'AI cost ≤ $0.029/MAU/month in Y1, optimising toward $0.017 by Y5.',
  },
  {
    tier: 'Intelligence Pro',
    customer: 'Competitive and core gamers',
    price: '$8.99 / month ($89 / year, Base)',
    included:
      'Unlimited deep AI Coach VOD and drill plans, ad-free HTML5 Archive, priority Game Sub and voice assistant.',
    guardrail: '89.1% gross margin; 4.5% monthly churn target.',
  },
  {
    tier: 'Studio Starter / Growth',
    customer: 'Indie and AA game studios',
    price: '$900 – $1,450 / month',
    included:
      'Cross-game genre/churn benchmarks, patch sentiment monitor and 50k Game Sub API units.',
    guardrail: '84% gross margin; 30% annual prepay mix.',
  },
  {
    tier: 'Enterprise Publisher',
    customer: 'Publishers and hardware OEMs',
    price: '$3,500+ / month (custom)',
    included:
      'Multi-title telemetry, differential cohort exports, dedicated Quest campaigns and enterprise SLA.',
    guardrail: '115%+ net revenue retention target.',
  },
];

export interface FlywheelStep {
  step: string;
  title: string;
  headline: string;
  body: string;
  metric: string;
}

export const BUSINESS_FLYWHEEL: FlywheelStep[] = [
  {
    step: '01',
    title: 'Free Utility',
    headline: 'Remove every paywall from the core.',
    body:
      'Identity, discovery, basic AI guidance, squad matching and instant browser play remain permanently Free-to-User. That drives adoption in a market where Discord, Tracker.gg and Poki already anchor free expectations.',
    metric: 'Free core · no forced subscription',
  },
  {
    step: '02',
    title: 'Context Moat',
    headline: 'Consented context compounds with every session.',
    body:
      'Library links, playstyle vectors, skill history and community participation improve recommendations and coaching while making switching costs rise. Context is user-owned and deletable.',
    metric: 'Cross-platform identity graph',
  },
  {
    step: '03',
    title: 'Optional Pro',
    headline: 'Power users pay for depth, not access.',
    body:
      'Consumer Pro unlocks deeper VOD diagnostics, unlimited reasoning, multi-game agent workflows and ad-free play. The plan models 0.8% conversion in Y1 rising to 2.0% in Y5 at $8.99/month in the Base Case.',
    metric: '89.1% gross margin target',
  },
  {
    step: '04',
    title: 'B2B & Sponsors',
    headline: 'Commercial demand funds free intelligence quality.',
    body:
      'Studios pay for privacy-preserving cross-game churn and demand intelligence; brands fund transparent, labelled Quests and Archive placements. B2B SaaS and API reach 37% of Base Y5 revenue.',
    metric: '84%+ B2B gross margin target',
  },
];

export interface PartnerTrack {
  track: string;
  offer: string;
  reciprocal: string;
  phase: string;
}

export const PARTNER_TRACKS: PartnerTrack[] = [
  {
    track: 'Indie & AA Game Studios',
    offer: 'Free baseline Community Sentiment Card plus Game Sub pilot.',
    reciprocal: 'Paid B2B SaaS upgrades and Quest launch budgets.',
    phase: 'Y1 Q3+; 30-day pilot-to-paid conversion.',
  },
  {
    track: 'HTML5 Game Developers',
    offer: '15%–16% ad revenue share plus a 4KB cloud-save and achievement SDK.',
    reciprocal: 'Licensed instant browser content that drives free daily engagement.',
    phase: 'Y1 Q3 pilot; written non-exclusive licence.',
  },
  {
    track: 'Mid-Tier Gaming Creators',
    offer: 'Free AI highlight/guide workflow plus affiliate and tip links.',
    reciprocal: 'Organic referral loops and attributed game guides.',
    phase: 'Y2 Q1+; 10%–13% marketplace facilitation.',
  },
  {
    track: 'Hardware OEMs & Cloud Carriers',
    offer: 'White-label cross-platform taste and accessibility SDK.',
    reciprocal: 'Pre-installed distribution across handhelds and smart TVs.',
    phase: 'Y4+ upside; enterprise annual licensing.',
  },
];

export interface FreeTierYear {
  year: string;
  aiCost: number;
  cloudCost: number;
  totalCost: number;
  yield: number;
  net: number;
}

export const FREE_TIER_ECONOMICS: FreeTierYear[] = [
  { year: '2027', aiCost: 0.35, cloudCost: 0.13, totalCost: 0.48, yield: 0.0, net: -0.48 },
  { year: '2028', aiCost: 0.31, cloudCost: 0.13, totalCost: 0.44, yield: 0.35, net: -0.09 },
  { year: '2029', aiCost: 0.28, cloudCost: 0.13, totalCost: 0.41, yield: 0.72, net: 0.31 },
  { year: '2030', aiCost: 0.24, cloudCost: 0.13, totalCost: 0.37, yield: 1.01, net: 0.64 },
  { year: '2031', aiCost: 0.20, cloudCost: 0.13, totalCost: 0.34, yield: 1.24, net: 0.9 },
];

export interface SubMarket {
  id: 'consumer' | 'b2b' | 'localization' | 'html5' | 'creator';
  name: string;
  tam2027: number;
  sam2027: number;
  sam2031: number;
  note: string;
}

export const SUB_MARKETS: SubMarket[] = [
  {
    id: 'consumer',
    name: 'Consumer AI Gaming Intelligence & Coaching',
    tam2027: 3.2,
    sam2027: 1.6,
    sam2031: 4.8,
    note: 'Bottom-up: ~450M core competitive/RPG PC+console players × $3.55/yr blended SAM spend.',
  },
  {
    id: 'b2b',
    name: 'B2B Player Telemetry, Analytics & Live-Ops SaaS',
    tam2027: 3.1,
    sam2027: 1.85,
    sam2031: 3.9,
    note: 'Bottom-up: ~45,000 commercial studios/live-ops teams × $41k average external tooling spend in 2027.',
  },
  {
    id: 'localization',
    name: 'Game Translation, Subtitles & Accessibility Tooling',
    tam2027: 2.65,
    sam2027: 0.75,
    sam2031: 1.65,
    note: 'Bundled into Pro and B2B API in the Base Case; outsourced text localisation is ~$246M of the wider market.',
  },
  {
    id: 'html5',
    name: 'HTML5 Instant Discovery, Ethical Ads & Affiliate',
    tam2027: 4.4,
    sam2027: 1.5,
    sam2031: 2.95,
    note: 'Bottom-up: ~450M addressable instant-web/discovery players × $3.33/yr ethical ad/affiliate yield.',
  },
  {
    id: 'creator',
    name: 'Creator Tools & Verified Economy Marketplaces',
    tam2027: 2.15,
    sam2027: 0.7,
    sam2031: 1.8,
    note: '~7M active Twitch channels plus YouTube/UGC creators; marketplace capture is a hypothesis.',
  },
];

export interface RegionEntry {
  region: string;
  characteristics: string;
  gap: string;
  entry: string;
}

export const REGION_ENTRIES: RegionEntry[] = [
  {
    region: 'North America',
    characteristics: 'Highest PC/console subscription and Pro ARPU; mature creator sponsorship market.',
    gap: 'Fragmented libraries across Steam/PSN/Xbox/Game Pass; overlay bloat.',
    entry: 'Phase 1 primary beachhead (Q1 2027, English-first).',
  },
  {
    region: 'Western & Central Europe',
    characteristics: 'Dense AA/indie studio base; strict GDPR and UK AADC standards.',
    gap: 'High indie localisation cost ($15k+/language); cross-border squad friction.',
    entry: 'Phase 1–2 beachhead (Q1 2027 English; EU5 in 2028).',
  },
  {
    region: 'Asia-Pacific (ex-China)',
    characteristics: '47.5% of global cloud gaming share; ~57% of esports viewership (GVR/PwC 2026).',
    gap: 'Extreme multi-script language barrier across SEA, Korea and Japan.',
    entry: 'Phase 2–3 expansion via Game Sub and mobile HTML5.',
  },
  {
    region: 'China',
    characteristics: '~45% of 2026 global incremental market growth (Newzoo 2026); strict licensing.',
    gap: 'Separate domestic platform ecosystem and regulatory approval barriers.',
    entry: 'Phase 4 selective B2B licensing only; excluded from Y1–Y5.',
  },
  {
    region: 'Latin America (LATAM)',
    characteristics: 'Rapid mobile/browser growth in Brazil and Mexico; high engagement, lower USD ARPU.',
    gap: 'Lack of Portuguese/Spanish guides and PPP-calibrated utility tools.',
    entry: 'Phase 2 viral HTML5 plus PPP Pro expansion (2028).',
  },
  {
    region: 'MENA',
    characteristics: 'High per-capita spend in the GCC alongside surging youth esports participation.',
    gap: 'Acute shortage of high-quality Arabic localisation and coaching.',
    entry: 'Phase 3 Game Sub Arabic and branded Arena partnerships.',
  },
];

export interface CompetitiveCapabilityRow {
  capability: string;
  discord: string;
  overlays: string;
  copilot: string;
  tracker: string;
  aigameria: string;
}

export const COMPETITIVE_CAPABILITIES: CompetitiveCapabilityRow[] = [
  {
    capability: 'Cross-platform (PC + console + web + mobile)',
    discord: 'Partial',
    overlays: 'PC only',
    copilot: 'RTX PC only',
    tracker: 'Yes (stats)',
    aigameria: 'Yes (full intelligence)',
  },
  {
    capability: 'Persistent AI taste and library identity',
    discord: 'No',
    overlays: 'No',
    copilot: 'Limited',
    tracker: 'No',
    aigameria: 'Core spine',
  },
  {
    capability: 'Multi-genre AI coaching and drills',
    discord: 'No',
    overlays: 'Riot/PC niche',
    copilot: 'Live GPU/voice',
    tracker: 'Stats only',
    aigameria: 'Post-match + multimodal',
  },
  {
    capability: 'Real-time Game Sub localisation',
    discord: 'No',
    overlays: 'No',
    copilot: 'No',
    tracker: 'No',
    aigameria: 'Yes (Phase 2+)',
  },
  {
    capability: 'Instant HTML5 archive funnel',
    discord: 'Activities',
    overlays: 'No',
    copilot: 'No',
    tracker: 'No',
    aigameria: 'Yes (licensed pilot)',
  },
  {
    capability: 'Cross-game B2B studio churn/intent SaaS',
    discord: 'Quests only',
    overlays: 'Ad network',
    copilot: 'No',
    tracker: 'Basic APIs',
    aigameria: 'Core B2B engine',
  },
];

export interface TechLayer {
  layer: string;
  title: string;
  components: string;
  detail: string;
  pillars: string;
  accent: 'orange' | 'blue' | 'violet' | 'green';
}

export const TECH_LAYERS: TechLayer[] = [
  {
    layer: 'Layer 4',
    title: 'B2B & Global Intelligence Infrastructure',
    components:
      'Studio churn & sentiment SaaS · metered RAG/Sub APIs · federated agent schemas · differential privacy exports',
    detail:
      'Exposes anonymised, privacy-compliant studio intelligence and the long-term federated agent/capability fabric. Enterprise SLAs, tenant isolation and k-anonymisation belong here.',
    pillars: 'Pillars K & L',
    accent: 'blue',
  },
  {
    layer: 'Layer 3',
    title: 'Ecosystem Surfaces & Participation',
    components:
      'Connected Network · Free Arena Cups · Console Companion · HTML5 Game Archive · Economy OS · Creator Economy',
    detail:
      'Turns the identity and reasoning layers into participatory products: squad matching, free-entry competition, instant browser play, creator tools and fiat-native marketplaces. Each surface is stage-gated.',
    pillars: 'Pillars D, E, F, G, I, J',
    accent: 'green',
  },
  {
    layer: 'Layer 2',
    title: 'Domain AI Reasoning Engines',
    components:
      'Personal AI Gaming Intelligence · AI Coach & drill diagnostics · Game Sub localisation · patch-grounded RAG',
    detail:
      'Transforms static player data into real-time reasoning. Deterministic intent routing, semantic cache, small domain models and frontier reasoning share the same evaluations and patch ingestion pipeline.',
    pillars: 'Pillars B, C, H',
    accent: 'violet',
  },
  {
    layer: 'Layer 1',
    title: 'Gamer Intelligence Identity & Trust Core',
    components:
      'Cross-platform OAuth graph · playstyle vectors · consent permissions · verified achievement ledger · zero-trust KMS',
    detail:
      'The foundational data spine. It is permanently Free-to-User, user-owned and portable: explicit consent, granular visibility controls, export and deletion. No raw personal data resale.',
    pillars: 'Pillar A + GDPR/AADC vault',
    accent: 'orange',
  },
];

export interface RoutingTier {
  tier: string;
  share: string;
  engine: string;
  latency: string;
  cost: string;
  detail: string;
}

export const AI_ROUTING_TIERS: RoutingTier[] = [
  {
    tier: 'Tier 0',
    share: '~35%',
    engine: 'Semantic cache and catalogue lookup (Redis vector cache + PostgreSQL pgvector)',
    latency: '< 120 ms',
    cost: '$0.0001 / query',
    detail: 'Deterministic entity lookup and cache hits answer routine patch/title questions without invoking a frontier model.',
  },
  {
    tier: 'Tier 1',
    share: '~50%',
    engine: 'Fast domain SLM / flash tier; fine-tuned 8B–14B open weights',
    latency: '< 750 ms',
    cost: '$0.0006 / query',
    detail: 'Handles grounded lookups, builds, Game Sub text and routine coaching with low marginal cost.',
  },
  {
    tier: 'Tier 2',
    share: '~15%',
    engine: 'Frontier reasoning and multimodal VOD; Pro and B2B priority',
    latency: '< 2,200 ms',
    cost: '$0.0085 / query',
    detail: 'Reserved for multi-constraint synthesis, deep VOD diagnostics and tasks where reasoning quality matters most.',
  },
];

export interface ArchitectureEvolutionsRow {
  layer: string;
  current: string;
  phase12: string;
  ambition: string;
}

export const ARCHITECTURE_EVOLUTION: ArchitectureEvolutionsRow[] = [
  {
    layer: 'AI Orchestration',
    current: 'CONCEPT (no verified production repository)',
    phase12: 'Deterministic intent router + semantic cache + SLM/frontier tiering',
    ambition: 'Autonomous specialist agent mesh (Coach, Discovery, Sub, Ops)',
  },
  {
    layer: 'Knowledge & RAG',
    current: 'CONCEPT',
    phase12: 'Hybrid vector + graph index over top 2,000 games and live patch diffs',
    ambition: 'Real-time federated game schema + verified creator guide attribution',
  },
  {
    layer: 'Evaluation & QA',
    current: 'CONCEPT',
    phase12: 'Automated CI golden-set evals per major patch (>92% accuracy gate)',
    ambition: 'Continuous online hallucination/latency SLO guardrails (<900 ms)',
  },
  {
    layer: 'Vendor Dependency',
    current: 'Multi-provider design',
    phase12: 'Model-agnostic abstraction (Gemini / OpenAI / Anthropic / open weights)',
    ambition: 'Dynamic spot-cost routing + local NPU/WebGPU client inference offload',
  },
  {
    layer: 'Unit AI Cost',
    current: 'Unverified assumption',
    phase12: '≤ $0.029/free MAU/month via 80%+ SLM and cache hit rate',
    ambition: '≤ $0.017/free MAU/month + edge/NPU zero-marginal-cost inference',
  },
];

export interface DataTrustTier {
  tier: string;
  examples: string;
  control: string;
  retention: string;
}

export const DATA_TRUST_TIERS: DataTrustTier[] = [
  {
    tier: 'Tier 1: Public game metadata',
    examples: 'Catalog specs, patch notes, verified guides',
    control: 'Public CDN + signed RAG checksums',
    retention: 'Versioned indefinitely for historical patch diffs',
  },
  {
    tier: 'Tier 2: User preference and identity graph',
    examples: 'Genre weights, hardware specs, linked public IDs',
    control: 'AES-256 at rest; TLS 1.3; user-scoped RBAC',
    retention: 'Retained while active; purged ≤30 days on deletion',
  },
  {
    tier: 'Tier 3: Restricted auth, minor and payment data',
    examples: 'OAuth refresh tokens, age-gate flags, Stripe IDs',
    control: 'Hardware KMS envelope encryption; PCI/MoR tokenisation',
    retention: 'Token revocation immediate; financial audit trail per statute',
  },
  {
    tier: 'Tier 4: B2B intelligence aggregates',
    examples: 'Genre churn cohorts, regional localisation demand',
    control: 'k ≥ 50 anonymity threshold + differential noise',
    retention: 'Zero PII; safe for longitudinal studio benchmarking',
  },
];

export interface GovernanceMilestone {
  milestone: string;
  window: string;
  scope: string;
  budget: string;
}

export const GOVERNANCE_MILESTONES: GovernanceMilestone[] = [
  {
    milestone: 'GDPR / UK AADC / COPPA baseline audit',
    window: '2027 Q1 (pre-launch)',
    scope: 'Consent OAuth, age-gating, EU/US data residency, DPA templates',
    budget: '$120k Y1 legal/governance budget',
  },
  {
    milestone: 'External penetration test & bug bounty',
    window: '2027 Q4',
    scope: 'API auth, HTML5 CSP sandbox isolation, KMS secrets review',
    budget: 'Included in Y1 security and R&D OpEx',
  },
  {
    milestone: 'SOC 2 Type I attestation',
    window: '2028 Q3 (post-Series A)',
    scope: 'Security, Availability and Confidentiality trust criteria for B2B buyers',
    budget: 'Y2 governance budget ($166k)',
  },
  {
    milestone: 'SOC 2 Type II & EU AI Act assessment',
    window: '2029 Q3',
    scope: '12-month operating effectiveness plus AI transparency labelling audit',
    budget: 'Y3 governance budget ($249k)',
  },
];

export interface InvestmentThesisPillar {
  index: string;
  title: string;
  text: string;
  evidence: string;
}

export const INVESTMENT_THESIS: InvestmentThesisPillar[] = [
  {
    index: '01',
    title: 'Structural market timing',
    text:
      'AI in gaming ($4.4B in 2025 to $51.3B by 2033, 36.1% CAGR) and cloud gaming (43.7% CAGR) are reshaping discovery and gameplay while incumbent hardware/OS copilots remain locked inside single-vendor silos.',
    evidence: 'VERIFIED macro; Newzoo / Grand View Research (2026)',
  },
  {
    index: '02',
    title: 'Platform-neutral intelligence graph',
    text:
      'By making the core Gamer Intelligence Identity permanently Free-to-User across PC, console, mobile and HTML5 browser play, AIGAMERIA can accumulate cross-platform context no single storefront can replicate.',
    evidence: 'PLANNED ecosystem architecture',
  },
  {
    index: '03',
    title: 'Asymmetric unit economics',
    text:
      'Semantic caching and small-model routing compress free-user AI plus cloud cost to $0.34/year by Year 5 against $1.24/year ethical ad/affiliate yield—enabling self-funding free acquisition alongside 89% Pro and 84% B2B gross-margin targets.',
    evidence: 'PROJECTED first-principles model',
  },
  {
    index: '04',
    title: 'Institutional governance and diligence readiness',
    text:
      'Every claim follows a seven-tier evidentiary taxonomy, missing internal baselines are logged transparently (MIR-001..MIR-009), and engineering roadmap expansion is gated behind retention and unit-cost proofs.',
    evidence: 'VERIFIED audit protocol',
  },
];

export interface CapitalAllocationRow {
  category: string;
  seedShare: string;
  seriesAShare: string;
  guardrail: string;
}

export const CAPITAL_ALLOCATION: CapitalAllocationRow[] = [
  {
    category: 'Engineering, AI systems & RAG infrastructure',
    seedShare: '50% ($1.10M)',
    seriesAShare: '44% ($2.86M)',
    guardrail: 'AI unit cost ≤ $0.029/MAU; multi-model fallback live',
  },
  {
    category: 'Product, moderation & community trust',
    seedShare: '18% ($0.40M)',
    seriesAShare: '18% ($1.17M)',
    guardrail: 'Automated + human safety; <0.5% toxicity incidents',
  },
  {
    category: 'PLG SEO, creator seeding & B2B sales',
    seedShare: '18% ($0.40M)',
    seriesAShare: '26% ($1.69M)',
    guardrail: 'Zero paid UA scaling until D30 ≥ 32% validated',
  },
  {
    category: 'Legal, privacy, IP & cash reserve buffer',
    seedShare: '14% ($0.30M)',
    seriesAShare: '12% ($0.78M)',
    guardrail: 'DPIA, trademark filings and SOC 2 Type I completion',
  },
];

export interface RunwayTier {
  tier: string;
  threshold: string;
  action: string;
  lever: string;
}

export const RUNWAY_TIERS: RunwayTier[] = [
  {
    tier: 'Green — normal operating band',
    threshold: '≥ 15 months',
    action: 'Execute approved Base Case milestone hiring and GTM.',
    lever: 'Standard quarterly variance review.',
  },
  {
    tier: 'Yellow — early caution',
    threshold: '10 – 14.9 months',
    action: 'Freeze uncommitted discretionary brand UA and non-critical SaaS.',
    lever: '12%–18% reduction in monthly variable OpEx.',
  },
  {
    tier: 'Orange — capital preservation',
    threshold: '6 – 9.9 months',
    action: 'Shift hiring to Conservative Case; pause Phase 2 concepts.',
    lever: '25%–32% OpEx cut; prioritise B2B annual prepay.',
  },
  {
    tier: 'Red — survival bridge',
    threshold: '< 6 months',
    action: 'Executive compensation deferral; core R&D and B2B CS only; bridge financing.',
    lever: 'Extend cash floor via B2B recurring receipts.',
  },
];

export interface FundingTranche {
  name: string;
  timing: string;
  amount: string;
  unlocks: string;
  evidence: string;
}

export const FUNDING_TRANCHES: FundingTranche[] = [
  {
    name: 'Seed Round',
    timing: '2027 M01 (Q1)',
    amount: '$2,200,000',
    unlocks:
      'Identity + Personal AI MVP, post-match Coach, HTML5 pilot and first nine B2B pilots.',
    evidence: 'Clean codebase, D30 ≥ 35%, AI cost ≤ $0.030/MAU, ≥0.8% Pro conversion.',
  },
  {
    name: 'Series A',
    timing: '2028 M15 (Q1)',
    amount: '$6,500,000',
    unlocks:
      'Network, Game Sub beta, Creator Suite, 43+ B2B studios and SOC 2 Type I.',
    evidence: '$2.0M+ Exit ARR trajectory, B2B NRR ≥110%, consumer LTV:CAC ≥3.0x.',
  },
  {
    name: 'Series B',
    timing: '2029 M36 (Q4)',
    amount: '$10,000,000',
    unlocks:
      'Global EU/LATAM/SEA scale, Economy OS GA, enterprise API and 2031 EBITDA breakeven.',
    evidence: '$5.5M+ Exit ARR, 100+ B2B logos, <1.4% B2B churn, clear path to cash-flow positive.',
  },
];

export const DELIVERABLES = [
  {
    format: 'PDF',
    title: 'Master Global Business Plan (2027–2037)',
    file: 'deliverables/AIGAMERIA_Global_Business_Plan_2027_2037.pdf',
    note: '58 A4 pages · all 48 chapters and diagrams',
  },
  {
    format: 'DOCX',
    title: 'Editable Word Edition',
    file: 'deliverables/AIGAMERIA_Global_Business_Plan_2027_2037.docx',
    note: 'Full editable institutional plan',
  },
  {
    format: 'PDF',
    title: 'Executive Summary & Investment Brief',
    file: 'deliverables/AIGAMERIA_Executive_Summary.pdf',
    note: '12 A4 pages · positioning, market and capital plan',
  },
  {
    format: 'XLSX',
    title: 'First-Principles Financial Model',
    file: 'deliverables/AIGAMERIA_Financial_Model_2027_2037.xlsx',
    note: '7 tabs · live formulas · 60-month and 11-year schedules',
  },
  {
    format: 'XLSX',
    title: 'Evidence & Assumptions Register',
    file: 'deliverables/AIGAMERIA_Evidence_and_Assumptions_Register.xlsx',
    note: '7-tier evidence audit and external references',
  },
  {
    format: 'XLSX',
    title: 'Missing Information Register',
    file: 'deliverables/AIGAMERIA_Missing_Information_Register.xlsx',
    note: 'MIR-001..MIR-009 pre-diligence gaps',
  },
];

export const SCENE_SHORTCUTS = [
  { keys: '← →', label: 'Move between environments' },
  { keys: '1–9, 0', label: 'Jump to environments 1–10' },
  { keys: 'M', label: 'Open environment menu' },
  { keys: 'R', label: 'Deep Research' },
  { keys: 'P', label: 'Presentation mode' },
  { keys: 'Esc', label: 'Exit menu / research / presentation' },
];
