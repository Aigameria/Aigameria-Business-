import type { BusinessPlanChapter } from './types';
import { PRODUCT_PORTFOLIO } from '../registers';

function productChapterBlocks(code: string) {
  const p = PRODUCT_PORTFOLIO.find((item) => item.code === code)!;
  return [
    {
      type: 'table' as const,
      caption: `Product Specification Summary — Pillar ${p.code}: ${p.name}`,
      headers: ['Dimension', 'Specification'],
      rows: [
        ['Current Implementation Status', `${p.status} (per Source Audit)`],
        ['Core Problem Addressed', p.problem],
        ['Target User Segments', p.targetUsers],
        ['Value Proposition', p.valueProposition],
        ['Key Capabilities', p.keyCapabilities],
        ['End-to-End User Journey', p.userJourney],
        ['Phased Roadmap', p.roadmapPhase],
        ['Technology Dependencies', p.techDependencies],
        ['Monetization Possibilities', p.monetization],
        ['Competitive Differentiation', p.differentiation],
        ['Primary Execution Risks', p.keyRisks],
        ['Target Success Metrics', p.successMetrics],
      ],
    },
  ];
}

export function buildPart2Chapters(): BusinessPlanChapter[] {
  return [
    {
      number: 10,
      title: 'Gamer Intelligence Identity (Pillar A)',
      part: 'Part II — Ecosystem Product Architecture',
      evidenceClassification: 'PLANNED',
      summary: 'Persistent, user-owned gaming identity graph unifying libraries, playstyle vectors, and verified achievements.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Gamer Intelligence Identity is the foundational data spine of AIGAMERIA [PLANNED]. Modern gamers maintain fragmented footprints across Steam, PlayStation Network, Xbox Live, Nintendo, Riot Games, Epic, and mobile app stores. This fragmentation forces every discovery tool or AI assistant to treat the user as a blank slate. AIGAMERIA solves this with a consent-driven, portable Identity Graph that maps owned games, genre affinities, session length habits, hardware specs, and verified skill metrics.',
        },
        {
          type: 'paragraph',
          text: 'Onboarding is designed for zero-friction cold start: players can link public storefront profiles via OAuth/OIDC or complete a 45-second interactive taste & hardware calibration. Core identity creation, cross-platform library unification, and profile sharing remain permanently Free-to-User. Defensibility accrues as the player’s longitudinal history compounds switching costs and makes every downstream recommendation and coaching prompt substantially more accurate.',
        },
        {
          type: 'subheading',
          title: '10.1 Identity Architecture & Anti-Friction Fallbacks',
        },
        {
          type: 'paragraph',
          text: 'Because closed console ecosystems restrict automated library APIs relative to Steam or Riot, Pillar A supports three graceful sync tiers: (1) Official OAuth/public profile APIs where permitted, (2) user-initiated receipt/screenshot OCR import, and (3) rapid interactive genre/rig tagging. Users retain full export and deletion control over every linked node, ensuring compliance with GDPR Article 20 data portability.',
        },
        {
          type: 'table',
          caption: 'Table 10.1 — Gamer Intelligence Identity Schema & Consented Data Signals',
          headers: ['Identity Node', 'Ingestion Mechanism', 'User Benefit Unlocked', 'Privacy & Storage Control'],
          rows: [
            ['Owned Entitlements', 'Steam/Epic OAuth, manual receipt OCR, quick-tagger', 'Eliminates duplicate purchases & filters Game Pass/PS+ overlaps', 'User-editable; zero password storage'],
            ['Hardware & Rig Profile', 'Optional 1-click browser WebGPU check or manual spec entry', 'Tailors FPS/graphics settings & flags unplayable specs pre-purchase', 'Non-fingerprinted local/encrypted attribute'],
            ['Playstyle & Session Graph', '45-sec cold-start calibration + ongoing interaction signals', 'Matches 20-min vs 3-hr co-op titles & compatible LFG squads', 'Weighted vector; k-anonymized for B2B'],
            ['Skill & Progression History', 'Authorized publisher match APIs & replay uploads', 'Feeds longitudinal AI Coach benchmarks & verified Arena seeding', 'Granular per-game visibility toggle'],
          ],
        },
        ...productChapterBlocks('A'),
      ],
    },
    {
      number: 11,
      title: 'Personal AI Gaming Intelligence (Pillar B)',
      part: 'Part II — Ecosystem Product Architecture',
      evidenceClassification: 'PLANNED',
      summary: 'Context-aware gaming intelligence companion for discovery, live patch guidance, and backlog orchestration.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Generic foundation chatbots fail gamers on three counts: they hallucinate outdated patch mechanics, lack visibility into what hardware or games the user owns, and spoil narrative progression. Personal AI Gaming Intelligence solves these defects through Retrieval-Augmented Generation (RAG) indexed to versioned patch notes, structured game databases, and the user’s Gamer Intelligence Identity [PLANNED].',
        },
        {
          type: 'paragraph',
          text: 'Whether a casual player asks for a 60-minute co-op strategy game compatible with two mid-tier laptops and one console, or an RPG player requests a spoiler-free build check for Patch 2.4, the orchestration router dispatches lightweight intent queries to low-cost small models while reserving frontier reasoning for multi-constraint synthesis. Free users receive generous daily guidance; optional Consumer Pro ($8.99/mo Base) unlocks unlimited deep reasoning, multi-game planner agents, and custom knowledge workspaces.',
        },
        {
          type: 'subheading',
          title: '11.1 Free-to-User vs. Optional Pro Capability Boundary',
        },
        {
          type: 'table',
          caption: 'Table 11.1 — Personal AI Free-to-User vs. Optional Pro Allocation',
          headers: ['Capability Dimension', 'Free-to-User Core Tier', 'Optional Intelligence Pro ($8.99/mo Base)'],
          rows: [
            ['Semantic Game Discovery & Co-Op Matching', 'Unlimited catalog matching + 15 AI queries/day', 'Unlimited multi-constraint & group squad synthesis'],
            ['Patch-Grounded Guides & Lore Lookup', 'Full access via cached & SLM-routed RAG', 'Deep comparative theorycrafting & custom build sheets'],
            ['Backlog & Session Scheduling', 'Standard personal backlog tracker (up to 3 lists)', 'Automated multi-friend calendar & hardware optimization'],
            ['Cost Guardrail Mechanism', 'Semantic cache + SLM routing (<= $0.029/MAU/mo Y1)', 'Frontier reasoning budget covered by 89% Pro margin'],
          ],
        },
        {
          type: 'paragraph',
          text: 'Every query passes through a four-stage intent classification pipeline: (1) Deterministic entity lookup (title, patch ID, platform), (2) User Identity constraint injection (owned libraries, GPU/console profile, language, spoiler threshold), (3) Semantic cache hit check (~35% target offload), and (4) Domain SLM vs. Frontier LLM routing. This guarantees sub-second lookup on routine patch questions while keeping inference spend predictable.',
        },
        ...productChapterBlocks('B'),
      ],
    },
    {
      number: 12,
      title: 'AI Coach and Performance Intelligence (Pillar C)',
      part: 'Part II — Ecosystem Product Architecture',
      evidenceClassification: 'PLANNED',
      summary: 'Cross-genre skill diagnostics, controller ergonomics, VOD/telemetry analysis, and personalized training plans.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Existing coaching utilities like Mobalytics and Blitz.gg demonstrate strong willingness to engage among competitive PC players, yet remain narrowly concentrated in League of Legends, Valorant, and heavy desktop overlays [VERIFIED Market Context]. AIGAMERIA’s AI Coach broadens skill intelligence across FPS, MOBA, fighting games, tactical shooters, and console controller ergonomics without requiring intrusive memory-hooking software that risks anti-cheat false positives [PLANNED].',
        },
        {
          type: 'paragraph',
          text: 'In Phase 1 (2027 Q3), AI Coach launches as a post-match telemetry and clip diagnostic engine: it clusters recurring positioning, economy, and cooldown mistakes into three actionable priorities paired with 15-minute drill routines. In Phase 3 (2030), multimodal vision/voice models enable optional push-to-talk real-time coaching aligned with user preferences so audio guidance never clutters critical competitive focus.',
        },
        {
          type: 'subheading',
          title: '12.1 Anti-Cheat Safety & Multi-Genre Coaching Architecture',
        },
        {
          type: 'paragraph',
          text: 'Kernel-level anti-cheat systems (Vanguard, EAC, BattlEye) aggressively flag unauthorized DLL injection or memory reads. Consequently, AI Coach operates strictly out-of-band in Phases 1–2—ingesting official publisher match APIs, user-uploaded replay files, and hardware-captured video clips—guaranteeing zero account ban risk while serving console and PC players equally.',
        },
        {
          type: 'table',
          caption: 'Table 12.1 — Cross-Genre AI Coach Diagnostic Coverage (Phase 1–3)',
          headers: ['Genre Category', 'Primary Telemetry Inputs', 'Core Diagnostic Outputs', 'Anti-Cheat Posture'],
          rows: [
            ['Tactical FPS / Hero Shooters', 'Official match APIs + 1080p clip capture', 'Crosshair placement, economy buys, utility timing & rotation deaths', '100% Out-of-band (Zero DLL hook)'],
            ['MOBA / Strategy', 'Replay parsers + official match histories', 'CS efficiency, wave state, objective timing & ward/map control gaps', 'Official Riot/Valve API compliant'],
            ['Fighting Games & Action', 'Frame-data DB + recorded match footage', 'Punish-window misses, blockstring habits & neutral spacing errors', 'Pure video + frame-table grounded'],
            ['Console Controller Ergonomics', 'Calibration drills + deadzone/curve profiles', 'Sensitivity curve tuning, aim-assist optimization & remap presets', 'Zero console OS modification'],
          ],
        },
        ...productChapterBlocks('C'),
      ],
    },
    {
      number: 13,
      title: 'Connected Gaming Network (Pillar D)',
      part: 'Part II — Ecosystem Product Architecture',
      evidenceClassification: 'PLANNED',
      summary: 'Intelligence-matched squad formation, creator hubs, and toxicity-screened community spaces.',
      blocks: [
        {
          type: 'paragraph',
          text: 'AIGAMERIA does not seek to replace Discord’s voice channels; instead, the Connected Gaming Network provides structured compatibility matching that raw chat servers cannot offer [PLANNED]. Using Gamer Intelligence Identity vectors—language, timezone, play-style temperament, mic preference, and skill band—the matching graph pairs compatible co-op and competitive squads and hands off seamlessly into voice lobbies.',
        },
        {
          type: 'paragraph',
          text: 'Community health is enforced through automated toxicity scoring, age-gating safeguards for minors under UK AADC and COPPA standards, and positive teammate endorsement loops. Basic social networking and squad matching remain 100% Free-to-User, driving organic referral loops (K-factor expansion) across global gaming friend groups.',
        },
        {
          type: 'subheading',
          title: '13.1 Trust, Toxicity Filtering & Minor Safety Guardrails',
        },
        {
          type: 'paragraph',
          text: 'Because unmoderated LFG spaces quickly degrade into harassment, Pillar D isolates minors (<18) into age-appropriate discovery pools by default, disables unsolicited direct messaging from unverified adults, and applies real-time classifier screening on squad descriptions and clan posts. Positive post-session sportsmanship endorsements directly boost matchmaking priority.',
        },
        ...productChapterBlocks('D'),
      ],
    },
    {
      number: 14,
      title: 'Arena and Competitive Gaming (Pillar E)',
      part: 'Part II — Ecosystem Product Architecture',
      evidenceClassification: 'CONCEPT',
      summary: 'Free-entry community tournaments, verified ladders, and strict legal separation from regulated wagering models.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Arena transforms skill progression inside AI Coach into structured community competition [CONCEPT]. Scheduled for Phase 2 (2028), Arena starts exclusively with Free-to-User community brackets, collegiate leagues, and publisher/brand-sponsored launch cups—eliminating player entry fees and speculative wagering risk.',
        },
        {
          type: 'callout',
          title: 'Strict Separation of Free Competition from Regulated Models',
          text: 'Arena’s core competitive ladders are 100% free to enter. Any future introduction of cash-prize or paid-entry skill tournaments (Phase 3+) is structurally segregated behind jurisdiction-specific legal opinions, KYC/age verification, and anti-smurf/anti-cheat telemetry certification. Revenue assumptions in the Base Case rely on B2B sponsor-funded events rather than player rake.',
        },
        {
          type: 'table',
          caption: 'Table 14.1 — Arena Competitive Tiers & Legal Boundary Controls',
          headers: ['Format Tier', 'Entry Fee', 'Prize & Funding Mechanism', 'Anti-Smurf & Compliance Controls'],
          rows: [
            ['Community Free Ladders', '$0 Forever', 'Digital Identity badges & AI Coach perks', 'Verified match API linking + automated smurf detection'],
            ['Brand & Publisher Sponsored Cups', '$0 to Players', 'Publisher/Hardware sponsor marketing fee', 'Skill-contest rules + geographic eligibility filters'],
            ['Collegiate & Creator Circuits', '$0 to Players', 'Sponsor/Affiliate Quest pool', 'School email / creator roster validation; AADC minor protection'],
          ],
        },
        ...productChapterBlocks('E'),
      ],
    },
    {
      number: 15,
      title: 'Console Intelligence and Universal HTML5 Game Archive (Pillars F & G)',
      part: 'Part II — Ecosystem Product Architecture',
      evidenceClassification: 'CONCEPT',
      summary: 'Unified console companion intelligence and a licensed, instant-play browser game ecosystem.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Two massive, underserved distribution wedges anchor AIGAMERIA’s cross-platform reach: Console Intelligence (Pillar F, CONCEPT) and the Universal HTML5 Game Archive (Pillar G, PLANNED). Console gamers (~630M+ globally) lack a neutral cross-ecosystem intelligence companion comparing PlayStation, Xbox, and Nintendo performance modes, Game Pass/PS+ catalog overlaps, backward compatibility, and controller accessibility settings. Console Intelligence fills this gap via web and mobile companions without requiring console OS modification.',
        },
        {
          type: 'paragraph',
          text: 'Simultaneously, instant web gaming platforms prove massive consumer demand—Poki reaches 90M–100M MAU and CrazyGames reaches 45M–50M MAU [VERIFIED, 2026]. AIGAMERIA’s Universal HTML5 Game Archive launches a curated pilot in 2027 Q3 (150 licensed titles) inside a sandboxed WebAssembly/HTML5 runtime with explicit license provenance badges (Creative Commons, direct developer rev-share, commercial license). Zero unauthorized ROMs or unlicensed rips are permitted; developer rev-share (15%–16% of ad revenue) is explicitly provisioned in COGS.',
        },
        {
          type: 'subheading',
          title: '15.1 HTML5 Sandboxing, Cloud-Save SDK & License Provenance',
        },
        {
          type: 'paragraph',
          text: 'Every archived HTML5/WebGL title executes inside a strict Content-Security-Policy (CSP) iframe sandbox that blocks unauthorized third-party trackers, crypto-miners, or redirect scripts. Participating indie developers integrate a lightweight 4KB AIGAMERIA Cloud-Save & Achievement SDK, linking instant browser sessions directly back to the player’s Gamer Intelligence Identity and driving recurring session retention without intrusive pop-ups.',
        },
        ...productChapterBlocks('F'),
        ...productChapterBlocks('G'),
      ],
    },
    {
      number: 16,
      title: 'Game Sub (Pillar H)',
      part: 'Part II — Ecosystem Product Architecture',
      evidenceClassification: 'CONCEPT',
      summary: 'AI-powered gaming translation, domain-glossary consistency, and real-time accessibility captions.',
      blocks: [
        {
          type: 'paragraph',
          text: 'While full-service game localization is a $2.35B–$3.47B global industry, external text localization represents ~$246M [VERIFIED, Allcorrect/Precedence 2025–2026], leaving thousands of indie, Asian, and browser titles unlocalized outside English, Japanese, and Simplified Chinese. Game Sub [CONCEPT] bridges this accessibility gap with a domain-tuned neural translation layer trained on gaming idioms, item stats, and lore glossaries.',
        },
        {
          type: 'paragraph',
          text: 'To eliminate anti-cheat conflicts on native desktop titles, Game Sub prioritizes non-invasive architectures: (1) native DOM translation inside the HTML5 Archive (Phase 2), (2) an official B2B Studio Localization SDK/API for indie developers, and (3) opt-in screen-region OCR captioning for companion devices. It simultaneously serves deaf and hard-of-hearing players with customizable visual audio-cue subtitles.',
        },
        {
          type: 'subheading',
          title: '16.1 Domain-Glossary Consistency & Studio Localization Economics',
        },
        {
          type: 'paragraph',
          text: 'Conventional machine translation routinely corrupts gaming terms ("tank", "proc", "nerf", "aggro", item tier names) because it ignores genre context. Game Sub maintains game-specific immutable terminology dictionaries and character-voice constraints, enabling indie studios to localize 50,000-word RPGs or live patch notes across 8+ languages at a fraction of legacy agency cost while preserving human QA sign-off hooks.',
        },
        ...productChapterBlocks('H'),
      ],
    },
    {
      number: 17,
      title: 'AIGAMERIA Economy OS (Pillar I)',
      part: 'Part II — Ecosystem Product Architecture',
      evidenceClassification: 'CONCEPT',
      summary: 'Fiat-native intelligence hub organizing verified digital earning, playtesting, UGC, and coaching opportunities.',
      blocks: [
        {
          type: 'paragraph',
          text: 'AIGAMERIA Economy OS [CONCEPT] addresses a persistent trust failure in gaming: players seeking legitimate income through paid studio playtests, UGC asset bounties, tournament coaching, or community moderation routinely encounter scams and opaque payouts. Economy OS organizes vetted, legitimate economic opportunities in one intelligence workspace without ever promising guaranteed income or requiring crypto/token speculation.',
        },
        {
          type: 'paragraph',
          text: 'Scheduled for Phase 3 (2029 Beta) once identity verification and B2B studio pipelines mature, Economy OS operates strictly on compliant fiat payout rails (Merchant-of-Record / Stripe Connect with automated tax/KYC compliance). AIGAMERIA earns a transparent 10%–13% marketplace facilitation fee on verified studio-to-creator/tester transactions.',
        },
        {
          type: 'subheading',
          title: '17.1 Escrow Verification, KYC & Anti-Scam Architecture',
        },
        {
          type: 'paragraph',
          text: 'To eliminate fake playtest scams and non-payment disputes, sponsors and game studios fund milestone escrow prior to publishing open bounties on Economy OS. Payouts release automatically upon verified deliverable acceptance or dispute arbitration, backed by automated tax-form (W-9/W-8BEN) collection and sanctions screening via regulated Merchant-of-Record infrastructure.',
        },
        ...productChapterBlocks('I'),
      ],
    },
    {
      number: 18,
      title: 'Creator Economy (Pillar J)',
      part: 'Part II — Ecosystem Product Architecture',
      evidenceClassification: 'PLANNED',
      summary: 'AI highlight extraction, cross-platform audience analytics, and brand-safe sponsorship matching for gaming creators.',
      blocks: [
        {
          type: 'paragraph',
          text: 'With ~7 million active monthly Twitch broadcasting channels and millions more YouTube/TikTok gaming creators [VERIFIED, TwitchTracker 2026], the creator long-tail is chronically underserved by enterprise sponsorship agencies. AIGAMERIA’s Creator Economy suite [PLANNED, Phase 2 2028] equips emerging and mid-tier creators with automated match-highlight clipping, SEO guide generation, audience taste overlap intelligence, and direct brand Quest matching.',
        },
        {
          type: 'paragraph',
          text: 'Crucially, creator outputs (guides, loadouts, highlight breakdowns) feed directly back into Personal AI Gaming Intelligence’s cited knowledge layer—with attribution and affiliate/tip revenue flowing back to the original creator. This turns creators into a compounding distribution and content engine.',
        },
        {
          type: 'table',
          caption: 'Table 18.1 — Creator Workflow Automation & Attribution Economics',
          headers: ['Creator Workflow Module', 'Time Saved / Utility', 'Monetization Mechanism', 'Ecosystem Flywheel Link'],
          rows: [
            ['AI Highlight & Clip Extractor', 'Reduces manual VOD scrubbing by ~70%', 'Bundled in Creator Pro / free quota', 'Short-form clips carry AIGAMERIA Identity links'],
            ['Structured Build & Patch Publisher', 'Auto-updates guide stats across patches', 'Creator affiliate & tip attribution', 'Feeds verified citations into Personal AI RAG'],
            ['Brand-Safe Quest Matching', 'Connects 5k–100k follower channels to studios', '10%–13% marketplace facilitation take', 'Drives high-intent player installs for B2B studios'],
          ],
        },
        ...productChapterBlocks('J'),
      ],
    },
    {
      number: 19,
      title: 'Developer and B2B Infrastructure (Pillar K)',
      part: 'Part II — Ecosystem Product Architecture',
      evidenceClassification: 'PLANNED',
      summary: 'Cross-ecosystem player telemetry, churn diagnostics, live-ops sentiment intelligence, and Studio AI APIs.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Studio backend platforms such as Microsoft PlayFab, Unity Gaming Services, and Epic Online Services provide strong in-game server telemetry [VERIFIED, 2026], yet remain blind to external cross-game player behavior. A studio knows a player stopped logging in on Day 14, but does not know which rival title captured them, what accessibility/localization barrier triggered drop-off, or which creator communities drive highest-LTV cohorts.',
        },
        {
          type: 'paragraph',
          text: 'AIGAMERIA’s Developer & B2B Infrastructure [PLANNED, Q3 2027 Pilot] delivers privacy-preserving, differentially aggregated cross-ecosystem player intelligence, pre-launch playtest sentiment analysis, Game Sub localization APIs, and high-intent discovery campaigns. B2B SaaS ($1,450/mo Base Y1 ARPA scaling 5% annually) and metered API infrastructure form AIGAMERIA’s highest-margin, most predictable revenue engine, reaching 319 studios and 420 API accounts by Year 5 (Base Case).',
        },
        {
          type: 'subheading',
          title: '19.1 Pillar L — Global Gaming Intelligence Infrastructure (Phase 4 Horizon)',
        },
        {
          type: 'paragraph',
          text: 'Beyond studio-level SaaS dashboards, Pillar L (Global Gaming Intelligence Infrastructure, CONCEPT, 2031–2037) extends AIGAMERIA’s platform into standardized industry-wide APIs for hardware OEMs, cloud gaming carriers, peripheral manufacturers, and publisher analytics clouds. Through enterprise SLAs and federated schema agreements, partners embed cross-platform taste matching, hardware performance telemetry, and live accessibility localization directly inside next-generation devices.',
        },
        {
          type: 'table',
          caption: 'Table 19.1 — B2B Developer & Enterprise Product Packaging Matrix',
          headers: ['Package Tier', 'Target Buyer', 'Pricing Anchor', 'Core Intelligence & API Deliverables'],
          rows: [
            ['Community Sentiment Card', 'Indie / Pre-Launch Studios', 'Free (PLG Wedge)', 'Public patch sentiment pulse, top player questions & wishlist friction flags'],
            ['Studio Starter / Growth', 'Indie & AA Live-Ops Teams', '$900 – $1,450 / mo', 'Cross-game churn migration cohorts, Game Sub API quota & patch alert webhooks'],
            ['Enterprise Publisher & OEM', 'AAA Publishers & Hardware OEMs', '$3,500+ / mo (Custom)', 'Multi-title telemetry, custom differentially private cohorts, white-label SDK & 99.9% SLA'],
          ],
        },
        ...productChapterBlocks('K'),
        ...productChapterBlocks('L'),
      ],
    },
    {
      number: 20,
      title: 'Technology and AI Architecture',
      part: 'Part II — Ecosystem Product Architecture',
      evidenceClassification: 'CONCEPT',
      summary: 'Multi-model AI orchestration, RAG knowledge grounding, hybrid edge/cloud routing, observability, and cost governance.',
      blocks: [
        {
          type: 'paragraph',
          text: 'AIGAMERIA does not need to spend hundreds of millions training proprietary frontier foundation models to establish durable defensibility. Competitive advantage emerges from domain-specific gaming workflows, structured knowledge graphs, real-time evaluation harnesses, multi-platform integrations, and persistent user context [CONCEPT].',
        },
        {
          type: 'diagram',
          id: 'ai_multi_model_routing',
          caption: 'Figure 20.1 — Multi-Model AI Orchestration, RAG Grounding & FinOps Cost Routing',
        },
        {
          type: 'table',
          caption: 'Table 20.1 — Technology & AI Architecture Stack (Current Baseline vs. Target Production Architecture)',
          headers: ['Layer', 'Current Verified State', 'Phase 1–2 Target Architecture (2027–2028)', 'Phase 3–4 Ambition (2030–2037)'],
          rows: [
            ['AI Orchestration', 'CONCEPT (No verified prod repo)', 'Deterministic Intent Router + Semantic Cache + SLM/Frontier Tiering', 'Autonomous Specialist Agent Mesh (Coach, Discovery, Sub, Ops)'],
            ['Knowledge & RAG', 'CONCEPT', 'Hybrid Vector + Graph Index over Top 2,000 games & live patch diffs', 'Real-time federated game schema + verified creator guide attribution'],
            ['Evaluation & QA', 'CONCEPT', 'Automated CI golden-set evals per major patch (>92% accuracy gate)', 'Continuous online hallucination/latency SLO guardrails (<900ms)'],
            ['Vendor Dependency', 'Multi-provider design', 'Model-agnostic abstraction (Gemini / OpenAI / Anthropic / open weights)', 'Dynamic spot-cost routing + local NPU/WebGPU client inference offload'],
            ['Unit AI Cost', 'Unverified assumption', '<= $0.029/free MAU/mo via 80%+ SLM & cache hit rate', '<= $0.017/free MAU/mo + edge/NPU zero-marginal-cost inference'],
          ],
        },
        {
          type: 'subheading',
          title: '20.1 Model Routing Economics, Observability & Fallback Mechanics',
        },
        {
          type: 'table',
          caption: 'Table 20.2 — AI Workload Routing Tier & Unit Cost Budget (Y1 Target Hypothesis)',
          headers: ['Workload Tier', 'Share of Queries', 'Execution Engine', 'Latency SLO', 'Blended Cost Impact'],
          rows: [
            ['Tier 0: Semantic Cache & Catalog Lookup', '~35%', 'Redis Vector Cache + PostgreSQL pgvector', '< 120 ms', '$0.0001 / query'],
            ['Tier 1: Fast Domain SLM / Flash Tier', '~50%', 'Low-cost Flash / fine-tuned 8B–14B open weights', '< 750 ms', '$0.0006 / query'],
            ['Tier 2: Frontier Reasoning & Multimodal VOD', '~15%', 'Frontier multimodal models (Pro & B2B priority)', '< 2,200 ms', '$0.0085 / query'],
          ],
        },
        {
          type: 'paragraph',
          text: 'Reliability and fallback engineering are mandatory: if primary frontier model APIs experience latency spikes or outages, the gateway automatically degrades gracefully to cached RAG answers, secondary model providers, or deterministic catalog search—ensuring zero hard downtime for Free-to-User discovery and Archive experiences.',
        },
        {
          type: 'subheading',
          title: '20.2 Continuous Patch Ingestion, RAG Freshness & Evaluation Harness',
        },
        {
          type: 'paragraph',
          text: 'To prevent stale patch hallucinations, AIGAMERIA’s ingestion pipeline monitors official publisher RSS feeds, SteamDB changelogs, and verified studio wikis on scheduled 15-minute to 6-hour cadences. Every major title update triggers automated golden-set regression tests checking citation faithfulness, numeric stat accuracy, and spoiler filtering before updated embeddings promote to production.',
        },
      ],
    },
    {
      number: 21,
      title: 'Data Strategy and Trust Architecture',
      part: 'Part II — Ecosystem Product Architecture',
      evidenceClassification: 'PLANNED',
      summary: 'Consent-first identity permissions, differential privacy for B2B aggregation, and zero-trust data isolation.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Because AIGAMERIA’s Free-to-User model relies on persistent cross-platform user context, user trust is an existential asset. Data architecture follows four non-negotiable principles: (1) Explicit granular consent—users choose precisely which storefronts and telemetry streams connect; (2) Zero raw personal data resale—B2B studio dashboards receive only k-anonymized, differentially private cohort insights; (3) Regional data residency partitioning across EU (GDPR), UK, North America, and APAC; and (4) One-click portability and cryptographic erasure on account deletion.',
        },
        {
          type: 'table',
          caption: 'Table 21.1 — Four-Tier Data Classification, Retention & Isolation Policy',
          headers: ['Data Tier', 'Examples', 'Encryption & Access Control', 'Retention & Deletion Standard'],
          rows: [
            ['Tier 1: Public Game Metadata', 'Catalog specs, patch notes, verified guides', 'Public CDN + signed RAG checksums', 'Versioned indefinitely for historical patch diffs'],
            ['Tier 2: User Preference & Identity Graph', 'Genre weights, hardware specs, linked public IDs', 'AES-256 at rest; TLS 1.3; user-scoped RBAC', 'Retained while active; purged <= 30 days on deletion'],
            ['Tier 3: Restricted Auth, Minor & Payment Data', 'OAuth refresh tokens, age-gate flags, Stripe IDs', 'Hardware KMS envelope encryption; PCI/MoR tokenization', 'Token revocation immediate; financial audit trail per statute'],
            ['Tier 4: B2B Intelligence Aggregates', 'Genre churn cohorts, regional localization demand', 'k >= 50 anonymity threshold + differential noise', 'Zero PII; safe for longitudinal studio benchmarking'],
          ],
        },
        {
          type: 'subheading',
          title: '21.1 Security Incident Response, Consent Audit & Zero-Trust Controls',
        },
        {
          type: 'paragraph',
          text: 'All production credentials reside in short-lived hardware KMS vaults with zero plaintext secrets in source control, enforced OIDC role boundaries between consumer PII stores and B2B analytics warehouses, and automated anomaly alerts on anomalous API scraping. A documented 72-hour GDPR breach notification workflow and quarterly dependency vulnerability scans become mandatory prior to Series A.',
        },
      ],
    },
  ];
}
