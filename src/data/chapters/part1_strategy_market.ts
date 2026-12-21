import type { BusinessPlanChapter } from './types';
import { fmtExactUsd, fmtNum, fmtUsd } from './types';
import { runAllScenarios } from '../../model/financialModel';
import { EVIDENCE_REGISTER, MISSING_INFORMATION_REGISTER, PRODUCT_PORTFOLIO } from '../registers';

export function buildPart1Chapters(): BusinessPlanChapter[] {
  const scenarios = runAllScenarios();
  const base = scenarios.base;
  const cons = scenarios.conservative;
  const aggr = scenarios.aggressive;

  const baseY1 = base.annual[0];
  const baseY3 = base.annual[2];
  const baseY5 = base.annual[4];
  const baseY11 = base.annual[10];

  return [
    {
      number: 1,
      title: 'Cover and Document Control',
      part: 'Part I — Executive Foundation & Audit',
      evidenceClassification: 'VERIFIED',
      summary: 'Institutional document metadata, version governance, confidentiality scope, and single-source-of-truth discipline.',
      blocks: [
        {
          type: 'paragraph',
          text: 'This Global Business Plan (2027–2037) presents the institutional strategy, ecosystem architecture, market validation, technical roadmap, governance framework, and first-principles financial model for AIGAMERIA. Prepared on December 21, 2026 (Version 2.0 — Institutional Rebuild), this document establishes a single, auditable source of truth across strategic positioning, operational planning, and capital allocation.',
        },
        {
          type: 'table',
          caption: 'Table 1.1 — Document Control & Evidence Governance Metadata',
          headers: ['Attribute', 'Specification'],
          rows: [
            ['Document Title', 'AIGAMERIA Global Business Plan (2027–2037)'],
            ['Document Version', 'v2.0 (First-Principles Institutional Rebuild)'],
            ['Preparation Date', 'December 21, 2026'],
            ['Planning Horizon', '10-Year Strategic Horizon (FY 2027 – FY 2037; 60-Month Granular Model FY 2027–2031)'],
            ['Company Strategic Positioning', 'Global Gaming Intelligence Company (Free-to-User Economic Philosophy)'],
            ['Long-Term Strategic Ambition', 'Build The Intelligence Layer of the Global Gaming Industry'],
            ['Evidence Taxonomy Applied', 'VERIFIED | IMPLEMENTED, NOT FULLY VALIDATED | IN DEVELOPMENT | PLANNED | CONCEPT | PROJECTED | ACTUAL'],
            ['Linked Deliverables', 'DOCX Master Plan, PDF Master Plan, Executive Summary PDF, Formula-Driven Financial Model XLSX, Evidence Register XLSX, Missing Information Register XLSX'],
          ],
        },
        {
          type: 'callout',
          title: 'Editorial & Analytical Integrity Notice',
          text: 'Every quantitative claim in this plan is explicitly tagged by evidentiary status. External industry benchmarks reflect verified third-party research published through 2026; internal product modules are classified as PLANNED or CONCEPT where codebase verification artifacts were unavailable; all forward financial outputs are labeled PROJECTED and derived from first-principles formulas.',
        },
      ],
    },
    {
      number: 2,
      title: 'Executive Summary',
      part: 'Part I — Executive Foundation & Audit',
      evidenceClassification: 'PROJECTED',
      summary: 'Strategic thesis, Free-to-User economics, phased 12-pillar ecosystem, and reconciled 3-scenario financial outlook.',
      blocks: [
        {
          type: 'paragraph',
          text: 'The global video games industry has reached unprecedented consumer scale—generating an estimated $201.6 billion in 2025 and $213.9 billion to $216.9 billion in 2026 across 3.70 billion players [VERIFIED, Newzoo 2026]—yet remains structurally fragmented. Players manage disconnected identities across PC launchers, console walled gardens, mobile app stores, and browser portals; developers face escalating user acquisition costs and blind post-launch churn; and generic AI chatbots lack persistent player context, real-time patch accuracy, and multi-platform gaming workflows.',
        },
        {
          type: 'paragraph',
          text: 'AIGAMERIA is positioned as a Global Gaming Intelligence Company with a non-negotiable Free-to-User economic philosophy and a long-term strategic ambition: to build The Intelligence Layer of the Global Gaming Industry [VERIFIED Mandate]. Rather than competing as another game launcher, standalone social chat app, or generic AI wrapper, AIGAMERIA unifies a persistent Gamer Intelligence Identity with context-aware Personal AI, multi-genre Performance Coaching, an instant HTML5 Game Archive, real-time Game Sub translation/accessibility, and a B2B Developer Intelligence suite.',
        },
        {
          type: 'paragraph',
          text: `Crucially, this plan does not treat the $216.9 billion global gaming software market as AIGAMERIA’s addressable revenue pool. Bottom-up sizing isolates the genuinely contestable Serviceable Addressable Market (SAM)—spanning AI gaming tooling, coaching/analytics, localization, HTML5 discovery monetization, and studio player intelligence—at approximately $6.40 billion in 2027, expanding toward $15.10 billion by 2031 [PROJECTED]. Under the Base Case, AIGAMERIA scales from ${fmtNum(baseY1.endingMau)} Monthly Active Users (MAU) at year-end 2027 to ${fmtNum(baseY5.endingMau)} MAU in 2031 and ${fmtNum(baseY11.endingMau)} MAU in 2037, capturing only 0.14% of SAM by Year 5.`,
        },
        {
          type: 'table',
          caption: 'Table 2.1 — Executive Financial Summary Across Three Scenarios (USD, First-Principles Model)',
          headers: ['Metric', '2027 (Y1)', '2029 (Y3)', '2031 (Y5)', '2037 (Y11)', 'EBITDA Breakeven'],
          numericColumns: [1, 2, 3, 4],
          rows: [
            ['Conservative — Ending MAU', fmtNum(cons.annual[0].endingMau), fmtNum(cons.annual[2].endingMau), fmtNum(cons.annual[4].endingMau), fmtNum(cons.annual[10].endingMau), String(cons.ebitdaBreakevenYear)],
            ['Conservative — Recognized Revenue', fmtUsd(cons.annual[0].recognizedRevenue), fmtUsd(cons.annual[2].recognizedRevenue), fmtUsd(cons.annual[4].recognizedRevenue), fmtUsd(cons.annual[10].recognizedRevenue), `${cons.annual[10].ebitdaMarginPct.toFixed(1)}% Y11 Margin`],
            ['Base — Ending MAU', fmtNum(baseY1.endingMau), fmtNum(baseY3.endingMau), fmtNum(baseY5.endingMau), fmtNum(baseY11.endingMau), String(base.ebitdaBreakevenYear)],
            ['Base — Recognized Revenue', fmtUsd(baseY1.recognizedRevenue), fmtUsd(baseY3.recognizedRevenue), fmtUsd(baseY5.recognizedRevenue), fmtUsd(baseY11.recognizedRevenue), `${baseY11.ebitdaMarginPct.toFixed(1)}% Y11 Margin`],
            ['Base — Exit ARR (Dec MRR x 12)', fmtUsd(baseY1.exitArr), fmtUsd(baseY3.exitArr), fmtUsd(baseY5.exitArr), fmtUsd(baseY11.exitArr), 'Sep from Rec. Rev'],
            ['Base — EBITDA', fmtUsd(baseY1.ebitda), fmtUsd(baseY3.ebitda), fmtUsd(baseY5.ebitda), fmtUsd(baseY11.ebitda), `Peak Neg FCF ${fmtUsd(base.peakCumulativeNegativeFcf)}`],
            ['Aggressive — Ending MAU', fmtNum(aggr.annual[0].endingMau), fmtNum(aggr.annual[2].endingMau), fmtNum(aggr.annual[4].endingMau), fmtNum(aggr.annual[10].endingMau), String(aggr.ebitdaBreakevenYear)],
            ['Aggressive — Recognized Revenue', fmtUsd(aggr.annual[0].recognizedRevenue), fmtUsd(aggr.annual[2].recognizedRevenue), fmtUsd(aggr.annual[4].recognizedRevenue), fmtUsd(aggr.annual[10].recognizedRevenue), `${aggr.annual[10].ebitdaMarginPct.toFixed(1)}% Y11 Margin`],
          ],
        },
        {
          type: 'paragraph',
          text: `Following an independent audit that invalidated prior unformulaed spreadsheets, the financial architecture has been rebuilt from first principles. Recognized accrual revenue (${fmtUsd(baseY5.recognizedRevenue)} in Base Y5; ${fmtUsd(baseY11.recognizedRevenue)} in Base Y11) is strictly separated from Exit ARR (${fmtUsd(baseY5.exitArr)} in Base Y5; ${fmtUsd(baseY11.exitArr)} in Base Y11), Bookings, and Cash Receipts. Base Case peak cumulative negative free cash flow of ${fmtUsd(base.peakCumulativeNegativeFcf)} is covered by staged, milestone-gated illustrative capital tranches ($2.2M Seed, $6.5M Series A, $10.0M Series B—none committed or assumed signed), achieving EBITDA breakeven in ${base.ebitdaBreakevenYear}.`,
        },
        {
          type: 'subheading',
          title: '2.1 Strategic Investment Thesis & Four Core Value-Creation Pillars',
        },
        {
          type: 'bullets',
          items: [
            'Structural Market Timing: AI in Gaming ($4.4B in 2025 to $51.3B by 2033, 36.1% CAGR) and Cloud Gaming (43.7% CAGR) are reshaping discovery and gameplay while incumbent hardware/OS copilots remain locked inside single-vendor silos [VERIFIED Macro].',
            'Platform-Neutral Intelligence Graph: By making core Gamer Intelligence Identity permanently Free-to-User across PC, Console, Mobile, and HTML5 browser play, AIGAMERIA accumulates cross-platform context no single storefront can replicate [PLANNED].',
            'Asymmetric Unit Economics: Semantic caching and small-model routing compress free-user AI + cloud cost to $0.34/yr by Year 5 against $1.24/yr ethical ad/affiliate yield—enabling self-funding free acquisition alongside 89% Pro and 84% B2B margins [PROJECTED].',
            'Institutional Governance & Diligence Readiness: Every claim follows a 7-tier evidentiary taxonomy, missing internal baselines are logged transparently (MIR-001..MIR-009), and engineering roadmap expansion is strictly gated behind retention and unit-cost proofs.',
          ],
        },
      ],
    },
    {
      number: 3,
      title: 'Company Overview and Source Audit',
      part: 'Part I — Executive Foundation & Audit',
      evidenceClassification: 'VERIFIED',
      summary: 'Rigorous audit of supplied company evidence, legacy financial workbook defects, and Missing Information Register.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Institutional planning requires strict separation between verified fact, planned roadmap intent, and unverified assumptions. Before drafting strategy or projections, the planning team audited the workspace and available project records. Crucially, historical internal artifacts—including prior business plans, pitch decks, GitHub repositories, incorporation filings, employee rosters, and historical bank statements—were absent from the provided environment.',
        },
        {
          type: 'paragraph',
          text: 'In addition, pre-mission audit notes documented severe structural flaws in an earlier financial workbook: zero formula cells, conflation of ARR, MRR, recognized revenue, and exit run-rates, inconsistent operating and hiring costs across tabs, un-reconciled staged funding cash flows, and an invalid cash runway calculation. All legacy numbers have been discarded. Rather than guessing missing company facts, every gap is logged transparently in the accompanying Missing Information Register.',
        },
        {
          type: 'subheading',
          title: '3.1 Seven-Tier Evidence Classification Protocol',
        },
        {
          type: 'table',
          caption: 'Table 3.1 — Evidentiary Classification Taxonomy Applied Across All Chapters',
          headers: ['Classification Tier', 'Operational Definition', 'Application in This Business Plan'],
          rows: [
            ['VERIFIED', 'Supported by reliable, traceable primary or third-party evidence.', 'Macro gaming reports (Newzoo, Grand View, R&M), public disclosures (Roblox, Steam, Discord, Poki), and explicit user strategy mandate.'],
            ['IMPLEMENTED, NOT FULLY VALIDATED', 'Source code exists, but live production telemetry or scale validation is incomplete.', 'Zero claims assigned this tier because no source repository was provided for inspection (logged as MIR-002).'],
            ['IN DEVELOPMENT', 'Active, verifiable engineering sprints currently underway.', 'Not assigned without commit-history verification; all technical work treated conservatively as PLANNED.'],
            ['PLANNED', 'Approved future product, GTM, hiring, or governance roadmap item.', 'Core Phase 1–3 pillars (Identity, Personal AI, Coach, Network, Creator, B2B), legal framework, and staged hiring plan.'],
            ['CONCEPT', 'Strategic architectural idea requiring technical R&D or legal validation.', 'Phase 2–4 concepts (Arena, Console Intelligence, Game Sub, Economy OS, Global Intelligence Infrastructure, AI cost routing).'],
            ['PROJECTED', 'Forward-looking quantitative estimate derived from explicit model formulas.', 'All 2027–2037 financial statements, TAM/SAM/SOM sizing, unit economics, and sensitivity scenarios.'],
            ['ACTUAL', 'Historical operational or financial result verified by accounting/telemetry logs.', 'Zero historical actuals exist in the workspace (logged as MIR-003 and MIR-005); Month 0 cash starts at $0 prior to Seed.'],
          ],
        },
        {
          type: 'subheading',
          title: '3.2 Summary of Audited Missing Information Gaps',
        },
        {
          type: 'table',
          caption: 'Table 3.2 — Summary of Critical & High-Priority Missing Information Register Items',
          headers: ['ID', 'Category', 'Audit Finding', 'Priority', 'Interim Planning Posture'],
          rows: MISSING_INFORMATION_REGISTER.map((m) => [
            m.id,
            m.category,
            m.auditObservation,
            m.priority,
            m.interimAssumption,
          ]),
        },
        {
          type: 'paragraph',
          text: `Across the full Evidence Register (${EVIDENCE_REGISTER.length} anchor items) and Missing Information Register (${MISSING_INFORMATION_REGISTER.length} audit gaps), zero historical operational actuals or signed commercial partnerships are fabricated. This transparent posture protects institutional credibility during due diligence and establishes an exact checklist of artifacts founders must furnish prior to Seed closing.`,
        },
        {
          type: 'subheading',
          title: '3.3 Audit Contradiction & Claim Remediation Log',
        },
        {
          type: 'table',
          caption: 'Table 3.3 — Remediation of Unverified Startup Claims & Legacy Spreadsheet Defects',
          headers: ['Audited Claim Area', 'Common Unaudited Pitch Risk', 'Audit Finding in Current Mission', 'Institutional Remediation Applied in v2.0'],
          rows: [
            ['Addressable Market (TAM)', 'Citing $216.9B total games spend as AIGAMERIA revenue pool', 'Macro software spend excludes hardware-neutral intelligence scope', 'Rebuilt bottom-up: $15.50B TAM / $6.40B 2027 SAM / 0.14% 2031 Base SOM'],
            ['Product Readiness', 'Presenting roadmap concepts as live production software', 'No codebase or telemetry repository available in workspace (MIR-002)', 'Tagged Pillars A–D, G, J, K as PLANNED and E, F, H, I, L as CONCEPT'],
            ['Revenue Metrics', 'Conflating Exit ARR (Dec MRR x 12) with recognized GAAP revenue', 'Legacy workbook mixed bookings, MRR, and annual revenue lines', 'Strictly separated Recognized Revenue, MRR, Exit ARR, Bookings & Cash'],
            ['Cash Runway & Burn', 'Hardcoded cash balances or invalid runway division formulas', 'Legacy cash flow un-reconciled with funding tranches and taxes', 'Formula-linked 60-month cash roll-forward; runway = Cash / |Net Burn|'],
            ['Partners & Team', 'Listing aspirational studio logos or advisor names as signed deals', 'Zero executed contracts or verified headcount roster in workspace', 'Disclosed zero signed partners; tied hiring FTEs dollar-for-dollar to payroll'],
          ],
        },
      ],
    },
    {
      number: 4,
      title: 'Vision, Mission and Strategic Identity',
      part: 'Part I — Executive Foundation & Audit',
      evidenceClassification: 'VERIFIED',
      summary: 'Non-negotiable strategic identity, Free-to-User economic doctrine, and category positioning boundaries.',
      blocks: [
        {
          type: 'paragraph',
          text: 'AIGAMERIA’s strategic identity is anchored by four immutable corporate commitments: (1) Identity: Intelligence; (2) Strategic Positioning: Global Gaming Intelligence Company; (3) Long-Term Ambition: Build The Intelligence Layer of the Global Gaming Industry; and (4) Economic Philosophy: Free-to-User. These principles dictate every product, pricing, and architectural choice over the 2027–2037 horizon.',
        },
        {
          type: 'subheading',
          title: '4.1 Category Discipline: What AIGAMERIA Is Not',
        },
        {
          type: 'bullets',
          items: [
            'Not a single-purpose gaming website or editorial news blog competing on ad-heavy clickbait.',
            'Not a standalone chat social network attempting to displace Discord’s voice infrastructure.',
            'Not a generic AI wrapper chatbot lacking persistent user game state or live patch grounding.',
            'Not a capital-intensive PC game storefront trying to out-subsidize Steam or Epic Games Store.',
            'Not a speculative play-to-earn token scheme or unregulated esports wagering platform.',
          ],
        },
        {
          type: 'subheading',
          title: '4.2 Strategic Thesis: Intelligence as the Horizontal Unifier',
        },
        {
          type: 'paragraph',
          text: 'Modern gaming has grown beyond isolated software products into a multi-platform cultural and economic system spanning 3.70 billion participants [VERIFIED, Newzoo 2026]. Yet while distribution storefronts (Steam, PlayStation, App Store) and social voice tools (Discord) have scaled massively, no neutral intelligence layer connects a player’s preferences, skill trajectory, language needs, and community participation across ecosystems. AIGAMERIA’s thesis is that by making core gaming intelligence permanently Free-to-User, the company can assemble a uniquely high-signal cross-platform graph—monetized sustainably through optional power-user subscriptions, high-margin B2B studio infrastructure, and transparent ecosystem services rather than paywalling basic access.',
        },
      ],
    },
    {
      number: 5,
      title: 'Global Gaming Industry Overview',
      part: 'Part I — Executive Foundation & Audit',
      evidenceClassification: 'VERIFIED',
      summary: 'Macro industry structure across PC, Console, Mobile, Cloud, AI in Gaming, Esports, and Creator platforms (2025–2026).',
      blocks: [
        {
          type: 'paragraph',
          text: 'Following post-pandemic normalization, the global games industry returned to robust expansion in 2025–2026. According to Newzoo’s Global Games Market Reports (2025–2026), global consumer game software spending reached approximately $201.6 billion in 2025 (+9.1% YoY) and is estimated at $213.9 billion to $216.9 billion in 2026 (+7.6% YoY), spanning 3.70 billion active players worldwide—roughly 62% of the global online population [VERIFIED, Newzoo 2026].',
        },
        {
          type: 'table',
          caption: 'Table 5.1 — Verified Global Gaming Industry & Adjacent Technology Benchmarks (2025–2026)',
          headers: ['Segment', '2025 Benchmark', '2026 Benchmark', 'Long-Term Trajectory', 'Source & Market Definition'],
          rows: [
            ['Global Games Software', '$201.6B (+9.1%)', '$213.9B–$216.9B (+7.6%)', '3.70B global players', 'Newzoo (2026); consumer PC/Console/Mobile software'],
            ['Mobile Gaming', '>$103B', '~$122.1B (~56% share)', '>2.85B mobile players', 'Newzoo (2026); iOS/Android/browser store spend'],
            ['PC Gaming', '~$43B+', '~$47.4B', 'Steam >43.5M peak CCU (Oct 2026)', 'Newzoo / SteamDB (2026); digital & boxed PC'],
            ['Console Gaming', '~$45B+', '~$47.3B', '~630M+ console players', 'Newzoo (2026); PlayStation/Xbox/Nintendo'],
            ['AI in Gaming', '$4.4B', '$5.8B', '$51.3B by 2033 (36.1% CAGR)', 'Grand View Research (2026); AI tools & NPCs'],
            ['Cloud Gaming', '$3.4B', '$4.9B', '$62.9B by 2033 (43.7% CAGR)', 'Grand View Research (2026); streaming subs'],
            ['Gaming Analytics (B2B)', '~$2.2B–$2.6B', '~$2.7B–$3.1B', '$5.3B by 2030 (18.8% CAGR)', 'Research and Markets (2025–2026); telemetry SaaS'],
            ['Game Localization', '$2.35B–$2.55B', '~$3.47B (Text: $246M)', '8.0%–8.8% CAGR', 'Precedence Research / Allcorrect (2025–2026)'],
            ['Esports Core Ecosystem', '$2.6B–$4.5B', 'Expanding (~65% media/spons.)', '57% APAC viewership share', 'Grand View Research / PwC (2025–2026)'],
          ],
        },
        {
          type: 'subheading',
          title: '5.1 Regional Dynamics & Platform Convergence',
        },
        {
          type: 'paragraph',
          text: 'Regional growth vectors diverge sharply between mature monetization hubs and high-volume emerging markets. North America and Western Europe continue to lead in average revenue per paying user (ARPPU) for subscriptions and mid-core PC/console titles, while Asia-Pacific commands roughly 47.5% of cloud gaming share and ~57% of global esports viewership [VERIFIED, Grand View Research / PwC 2026]. In 2026, China accounted for an estimated 45% of incremental global game market growth alongside accelerating mobile and web adoption across Latin America and MENA [VERIFIED, Newzoo 2026].',
        },
        {
          type: 'paragraph',
          text: 'Three structural shifts directly validate AIGAMERIA’s architecture: (1) PC and Console convergence, with PC ($47.4B) narrowly edging ahead of Console ($47.3B) in 2026 for the first time since 2016 [VERIFIED, Newzoo 2026]; (2) surging instant web/HTML5 engagement, evidenced by Poki reaching 90M–100M MAU and CrazyGames reaching 45M–50M MAU [VERIFIED, 2026]; and (3) rapid emergence of AI gaming copilots (NVIDIA Project G-Assist, Razer Project Ava, Microsoft Gaming Copilot), validating consumer appetite for live contextual intelligence while exposing hardware/OS vendor lock-in.',
        },
        {
          type: 'subheading',
          title: '5.2 Regional Gaming Economics & Localization Asymmetry',
        },
        {
          type: 'table',
          caption: 'Table 5.2 — Regional Industry Dynamics & AIGAMERIA Strategic Entry Posture (2026–2031)',
          headers: ['Global Region', 'Market Characteristics (Verified Macro Context)', 'Structural Intelligence Gap', 'AIGAMERIA Beachhead & Timing'],
          rows: [
            ['North America', 'Highest PC/console subscription & Pro ARPU; mature creator sponsorship market', 'Fragmented libraries across Steam/PSN/Xbox/Game Pass; overlay bloat', 'Phase 1 Primary Beachhead (Q1 2027, English-first)'],
            ['Western & Central Europe', 'Dense AA/indie studio base; strict GDPR & UK AADC regulatory standards', 'High indie localization expense ($15k+/language); cross-border squad friction', 'Phase 1–2 Beachhead (Q1 2027 English; EU5 in 2028)'],
            ['Asia-Pacific (ex-China)', '47.5% global cloud gaming share; 57% esports viewership (GVR/PwC 2026)', 'Extreme multi-script language barrier across SEA, Korea & Japan', 'Phase 2–3 Expansion via Game Sub & Mobile HTML5'],
            ['China', '45% of 2026 global incremental market growth (Newzoo 2026); strict licensing', 'Separate domestic platform ecosystem & regulatory approval barriers', 'Phase 4 Selective B2B Licensing Only (Excluded from Y1–Y5)'],
            ['Latin America (LATAM)', 'Rapid mobile/browser growth (Brazil/Mexico); high engagement, lower USD ARPU', 'Lack of Portuguese/Spanish guides & PPP-calibrated utility tools', 'Phase 2 Viral HTML5 + PPP Pro Expansion (2028)'],
            ['MENA', 'High per-capita spend in GCC alongside surging youth esports participation', 'Acute shortage of high-quality Arabic game localization & coaching', 'Phase 3 Game Sub Arabic + Branded Arena Partnerships'],
          ],
        },
      ],
    },
    {
      number: 6,
      title: 'Market Research and Market Sizing (TAM / SAM / SOM)',
      part: 'Part I — Executive Foundation & Audit',
      evidenceClassification: 'PROJECTED',
      summary: 'Bottom-up TAM, SAM, and SOM model distinguishing macro gaming spend from AIGAMERIA’s genuinely contestable intelligence markets.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Institutional discipline prohibits claiming the $216.9 billion consumer games software market as AIGAMERIA’s addressable market. AIGAMERIA does not sell AAA console discs or capture 30% storefront royalties. Instead, AIGAMERIA’s Total Addressable Market (TAM) and Serviceable Addressable Market (SAM) are constructed bottom-up from five contestable intelligence, tooling, localization, discovery, and B2B analytics pools.',
        },
        {
          type: 'diagram',
          id: 'tam_sam_som',
          caption: 'Figure 6.1 — Bottom-Up TAM, SAM, and 5-Year SOM Architecture (2027–2031)',
        },
        {
          type: 'table',
          caption: 'Table 6.1 — Bottom-Up TAM / SAM / SOM Model (2027 Launch vs. 2031 Year 5)',
          headers: ['Addressable Sub-Market', '2027 TAM (Global)', '2027 Contestable SAM', '2031 Contestable SAM', 'AIGAMERIA Base 2031 SOM (Share)'],
          numericColumns: [1, 2, 3, 4],
          rows: [
            ['Consumer AI Gaming Intelligence & Coaching', '$3.20B', '$1.60B', '$4.80B', `${fmtUsd(baseY5.revConsumerPro)} (0.16%)`],
            ['B2B Player Telemetry, Analytics & Live-Ops SaaS', '$3.10B', '$1.85B', '$3.90B', `${fmtUsd(baseY5.revB2bSaas + baseY5.revApiInfra)} (0.20%)`],
            ['Game Translation, Subtitles & Accessibility Tooling', '$2.65B', '$0.75B', '$1.65B', 'Bundled in Pro & B2B API'],
            ['HTML5 Instant Discovery, Ethical Ads & Affiliate', '$4.40B', '$1.50B', '$2.95B', `${fmtUsd(baseY5.revAdsSponsorsAffiliate)} (0.16%)`],
            ['Creator Tools & Verified Economy Marketplaces', '$2.15B', '$0.70B', '$1.80B', `${fmtUsd(baseY5.revCreatorMarketplace)} (0.05%)`],
            ['Total Addressable Intelligence Ecosystem', '$15.50B', '$6.40B', '$15.10B', `${fmtUsd(baseY5.recognizedRevenue)} (0.14%)`],
          ],
        },
        {
          type: 'subheading',
          title: '6.1 Bottom-Up Unit Derivation & Hypothesis Transparency',
        },
        {
          type: 'table',
          caption: 'Table 6.2 — Transparent Bottom-Up Market Derivation & Explicit Hypotheses',
          headers: ['Segment', 'Bottom-Up Driver Formula', 'Exclusion Boundary (Why Smaller Than Macro)', 'Evidence Classification'],
          rows: [
            ['Consumer AI & Coaching', '~450M core competitive/RPG PC+Console players x $3.55/yr blended SAM software spend (incl. 3%–5% paying Pro at $90–$110/yr)', 'Excludes hardware GPUs, peripherals, and pure entertainment streaming', 'HYPOTHESIS / PROJECTED anchored on Newzoo & GVR AI growth'],
            ['B2B Analytics & APIs', '~45,000 active commercial studios/live-ops teams x $41k avg annual external analytics/AI tooling spend (2027 SAM)', 'Excludes internal proprietary engine teams at top 5 conglomerates', 'VERIFIED macro ($5.3B by 2030 R&M); SAM split is PROJECTED'],
            ['HTML5 & Affiliate Discovery', '~450M addressable instant-web & discovery-seeking players x $3.33/yr ethical ad/affiliate yield', 'Excludes hyper-casual intrusive ad arbitrage & closed mobile IAP walls', 'VERIFIED Poki/CrazyGames MAU; RPM yield is PROJECTED'],
            ['Creator & Economy Marketplaces', '~7M active Twitch channels + ~10M YouTube/UGC creators x $41/yr avg SaaS/marketplace commission', 'Excludes direct platform ad-sense payouts retained by YouTube/Twitch', 'VERIFIED channel count; marketplace capture is HYPOTHESIS'],
          ],
        },
        {
          type: 'paragraph',
          text: `Cross-checking bottom-up consumer math confirms realism: 3.70 billion global players include ~1.5 billion active PC, console, and core cross-platform gamers. Reaching ${fmtNum(baseY5.endingMau)} MAU in Year 5 (Base Case) represents just 0.31% penetration of core gamers, and ${fmtUsd(baseY5.recognizedRevenue)} recognized revenue equates to only 0.14% of the $15.10B 2031 SAM. Even in the 2037 Aggressive Case (${fmtUsd(aggr.annual[10].recognizedRevenue)} revenue), AIGAMERIA captures under 1.2% of projected intelligence SAM.`,
        },
      ],
    },
    {
      number: 7,
      title: 'Industry Problems and Unmet Needs',
      part: 'Part I — Executive Foundation & Audit',
      evidenceClassification: 'VERIFIED',
      summary: 'Structural pain points across players, creators, and studios caused by siloed platforms and uncontextualized AI.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Despite $200B+ in annual consumer spend, the gaming ecosystem suffers from severe structural fragmentation across five stakeholder groups:',
        },
        {
          type: 'table',
          caption: 'Table 7.1 — Structural Pain-Point Matrix Across Ecosystem Stakeholders',
          headers: ['Stakeholder', 'Core Unmet Need', 'Failure of Current Alternatives', 'AIGAMERIA Resolution Mechanism'],
          rows: [
            ['Cross-Platform Players', 'Portable library, taste profile & spoiler-free guidance', 'Steam/PSN/Xbox lock data inside silos; generic LLMs lack patch & profile context', 'Gamer Intelligence Identity + RAG-grounded Personal AI'],
            ['Competitive Learners', 'Actionable, affordable multi-genre skill coaching', 'Human coaches cost $25–$100/hr; Overwolf apps bloat PCs & focus on narrow titles', 'Cross-genre AI Coach post-match diagnostics & 15-min drills'],
            ['Non-English / DHH Gamers', 'Affordable real-time translation & visual audio captions', 'Indie titles lack $15k+/language budgets; generic translators break gaming slang', 'Game Sub gaming-glossary neural translation & accessibility captions'],
            ['Emerging Creators', 'Low-overhead clip workflows & fair brand sponsorship access', 'Manual editing consumes 70% of creator time; agencies ignore mid-tier channels', 'Automated highlight/guide extraction + attribution-linked Quest network'],
            ['Indie & AA Studios', 'Cross-game churn clarity & efficient player discovery', 'PlayFab/Unity see in-game events only; paid UA CPMs erode indie studio margins', 'Privacy-preserving cross-ecosystem demand & churn intelligence SaaS'],
          ],
        },
        {
          type: 'subheading',
          title: '7.1 Root Causes of Discovery Paralysis & AI Hallucination in Gaming',
        },
        {
          type: 'paragraph',
          text: 'Two operational dynamics make gaming uniquely hostile to generic consumer software. First, live-service patch velocity invalidates static web guides and generic pre-trained LLMs every two to four weeks: a weapon balance patch, hero rework, or GPU driver update renders prior advice obsolete overnight. Without a deterministic patch-diff RAG pipeline tied to exact game versions, AI answers erode player trust immediately. Second, cross-platform discovery suffers from subscription overlap—millions of players pay for Xbox Game Pass, PlayStation Plus, Epic free giveaways, and Steam libraries simultaneously, yet possess no unified search layer filtered by owned entitlements, group co-op size, hardware capability, and available play window.',
        },
      ],
    },
    {
      number: 8,
      title: 'AIGAMERIA Ecosystem Architecture',
      part: 'Part I — Executive Foundation & Audit',
      evidenceClassification: 'PLANNED',
      summary: 'Systemic architecture linking 12 modular pillars around Gamer Identity, Multi-Model AI, and Trust Infrastructure.',
      blocks: [
        {
          type: 'paragraph',
          text: 'AIGAMERIA is engineered as a four-layer connected intelligence architecture rather than a monolithic portal. At the core sits the Gamer Intelligence Identity (Layer 1), which captures consented play preferences, hardware capabilities, and cross-platform history. Layer 2 comprises the Multi-Model AI & Knowledge Engine (Personal AI, AI Coach, Game Sub), transforming static data into real-time reasoning. Layer 3 activates Network, Archive, Arena, and Creator/Economy experiences. Layer 4 exposes anonymized, privacy-compliant B2B Developer & Global Intelligence Infrastructure.',
        },
        {
          type: 'diagram',
          id: 'ecosystem_architecture',
          caption: 'Figure 8.1 — AIGAMERIA Four-Layer Connected Intelligence Ecosystem Architecture',
        },
        {
          type: 'paragraph',
          text: 'Critically, ecosystem deployment is strictly stage-gated across 2027–2037 to prevent execution dilution. Phase 1 launches only the core wedge (Identity + Personal AI + Post-Match Coach + HTML5 Pilot + B2B Pilot); Phases 2 through 4 unlock network, localization, marketplace, and infrastructure layers only after retention and unit-cost gates are passed.',
        },
        {
          type: 'subheading',
          title: '8.1 Inter-Pillar Data & Marginal-Cost Economics',
        },
        {
          type: 'paragraph',
          text: 'Rather than operating as twelve disconnected software silos, each pillar reuses the same underlying identity vector, RAG knowledge store, and telemetry bus. When a user plays an HTML5 title (Pillar G) or runs a post-match AI Coach review (Pillar C), behavioral preferences enrich Pillar A without duplicate onboarding; anonymized cluster patterns simultaneously populate B2B studio churn diagnostics (Pillar K) and Game Sub demand prioritization (Pillar H). Shared infrastructure ensures incremental pillars add marginal engineering complexity rather than replicating standalone user-acquisition funnels.',
        },
      ],
    },
    {
      number: 9,
      title: 'Product Portfolio Overview',
      part: 'Part I — Executive Foundation & Audit',
      evidenceClassification: 'PLANNED',
      summary: 'Consolidated portfolio taxonomy across all 12 ecosystem pillars (A–L), maturity statuses, and launch sequencing.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Every product pillar in the AIGAMERIA portfolio serves a defined role in either user acquisition, daily retention, data moat compounding, or commercial monetization. No planned or conceptual module is misrepresented as live production software.',
        },
        {
          type: 'table',
          caption: 'Table 9.1 — Complete 12-Pillar AIGAMERIA Product Portfolio Matrix',
          headers: ['Code', 'Product Pillar', 'Audit Status', 'Target Launch Phase', 'Primary Ecosystem Role', 'Monetization Model'],
          rows: PRODUCT_PORTFOLIO.map((p) => [
            p.code,
            p.name,
            p.status,
            p.roadmapPhase,
            p.valueProposition,
            p.monetization,
          ]),
        },
      ],
    },
  ];
}
