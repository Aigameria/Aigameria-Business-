import type { BusinessPlanChapter } from './types';
import { fmtExactUsd, fmtNum, fmtUsd } from './types';
import { runAllScenarios } from '../../model/financialModel';
import { COMPETITIVE_MATRIX } from '../registers';

export function buildPart3Chapters(): BusinessPlanChapter[] {
  const scenarios = runAllScenarios();
  const base = scenarios.base;
  const bUE = base.unitEconomics;

  return [
    {
      number: 22,
      title: 'Competitive Landscape',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'VERIFIED',
      summary: 'Empirical assessment of direct and indirect competitors across platforms, AI copilots, coaching overlays, web portals, and B2B backends.',
      blocks: [
        {
          type: 'paragraph',
          text: 'AIGAMERIA enters a highly active, well-capitalized competitive landscape. Incumbents control massive distribution across voice communication (Discord: 200M+ MAU), PC storefronts (Steam: >43.5M peak concurrent users in Oct 2026), live streaming (Twitch: ~240M MAU), browser gaming (Poki: 90M–100M MAU; CrazyGames: 45M–50M MAU), hardware-tied AI copilots (NVIDIA Project G-Assist, Razer Project Ava, Microsoft Gaming Copilot), stat trackers (Tracker.gg: 300M+ tracked players), and B2B studio backends (PlayFab, Unity Gaming Services, Epic Online Services) [VERIFIED Public Disclosures].',
        },
        {
          type: 'table',
          caption: 'Table 22.1 — Competitive Intelligence Matrix Across 8 Strategic Categories',
          headers: ['Competitor / Group', 'Category', 'Business Model', 'Verified Public Scale', 'Key Weakness / Gap', 'Threat'],
          rows: COMPETITIVE_MATRIX.map((c) => [
            c.name,
            c.category,
            c.businessModel,
            c.publicMetrics,
            c.weaknesses,
            c.strategicThreat,
          ]),
        },
        {
          type: 'subheading',
          title: '22.1 Structural Threat Assessment: Hardware AI Bundling vs. Neutral Layers',
        },
        {
          type: 'paragraph',
          text: 'The sharpest emerging threat comes from hardware and OS incumbents bundling zero-CAC AI assistants directly into GPU drivers (NVIDIA Project G-Assist) or console/Windows shells (Microsoft Gaming Copilot) [VERIFIED, 2025–2026]. However, these tools are structurally constrained by vendor lock-in: NVIDIA will never optimize cross-platform PlayStation/Nintendo/mobile ecosystems, and Microsoft prioritizes Xbox/Game Pass titles. AIGAMERIA avoids head-to-head driver-tuning competition and wins where neutral, cross-platform player identity, multi-title coaching, Game Sub localization, and cross-ecosystem studio intelligence intersect.',
        },
      ],
    },
    {
      number: 23,
      title: 'Competitive Differentiation',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'CONCEPT',
      summary: 'How AIGAMERIA establishes defensibility via hardware neutrality, persistent cross-platform identity, and two-sided intelligence network effects.',
      blocks: [
        {
          type: 'paragraph',
          text: 'AIGAMERIA does not win by out-spending Steam on storefront discounts or out-training NVIDIA on silicon. Instead, differentiation emerges from five reinforcing structural choices: (1) Hardware & Storefront Neutrality—spanning PC, Console, Mobile, and Browser; (2) Identity-First AI Context—responses improve as the user’s persistent library, skill history, and schedule accumulate; (3) Multi-Genre & Accessibility Breadth—combining coaching with Game Sub translation and HTML5 instant discovery; (4) Non-Intrusive UX—zero forced desktop adware overlays; and (5) Closed-Loop B2B Intelligence—connecting consumer discovery and churn intent back to game studios.',
        },
        {
          type: 'table',
          caption: 'Table 23.1 — Structural Positioning Comparison',
          headers: ['Capability', 'Discord', 'Overwolf / Blitz', 'NVIDIA G-Assist', 'Tracker.gg', 'AIGAMERIA (Target)'],
          rows: [
            ['Cross-Platform (PC + Console + Web + Mobile)', 'Partial', 'PC Only', 'RTX PC Only', 'Yes (Stats)', 'Yes (Full Intelligence)'],
            ['Persistent AI Taste & Library Identity', 'No', 'No', 'Limited', 'No', 'Core Spine'],
            ['Multi-Genre AI Coaching & Drills', 'No', 'Riot/PC Niche', 'Live GPU/Voice', 'Stats Only', 'Post-Match + Multimodal'],
            ['Real-Time Game Sub Localization', 'No', 'No', 'No', 'No', 'Yes (Phase 2+)'],
            ['Instant HTML5 Archive Funnel', 'Activities', 'No', 'No', 'No', 'Yes (Licensed Pilot)'],
            ['Cross-Game B2B Studio Churn/Intent SaaS', 'Quests Only', 'Ad Network', 'No', 'Basic APIs', 'Core B2B Engine'],
          ],
        },
        {
          type: 'subheading',
          title: '23.1 Three Compounding Moats Against Incumbent Bundling',
        },
        {
          type: 'paragraph',
          text: 'Against OS and GPU vendors offering commodity voice copilots, AIGAMERIA compounds three structural moats: (1) Cross-Ecosystem Preference Graph—a user switching from Windows desktop to PlayStation or mobile retains their entire history inside AIGAMERIA; (2) Two-Sided Attribution Flywheel—creators and indie studios publish structured builds, HTML5 titles, and localization glossaries that directly improve RAG precision; and (3) Verified B2B Demand Loop—studios pay for cross-game churn visibility that single-platform storefront tools structurally refuse to share.',
        },
      ],
    },
    {
      number: 24,
      title: 'Customer Segmentation and Research-Based Personas',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'PLANNED',
      summary: 'Analysis of all 14 consumer, creator, and enterprise segments alongside research-grounded operating personas.',
      blocks: [
        {
          type: 'paragraph',
          text: 'AIGAMERIA serves a multi-sided global ecosystem spanning 14 distinct customer segments across players, creators, and commercial partners. Each segment exhibits distinct needs, adoption barriers, retention triggers, and willingness to pay—preserving Free-to-User access across all player segments.',
        },
        {
          type: 'table',
          caption: 'Table 24.1 — 14-Segment Customer Architecture & Willingness-to-Pay Profile',
          headers: ['Segment', 'Primary Pain Point', 'AIGAMERIA Value Proposition', 'Activation & Retention Driver', 'Willingness to Pay'],
          rows: [
            ['Casual Gamers', 'Choice paralysis, limited free time', 'Instant HTML5 play + 60-sec AI game matching', 'Zero-install browser play & weekly picks', '$0 (Free-to-User; ethical ads/affiliate)'],
            ['Competitive Gamers', 'Plateaued rank, expensive human coaches', 'AI Coach diagnostics & targeted 15-min drills', 'Measurable MMR/KDA improvement loops', 'High for Pro ($7.99–$9.49/mo)'],
            ['Pro Esports Players', 'Manual scrim VOD review & meta shifts', 'High-speed patch diff & opponent pattern prep', 'Team workspace & frame-level telemetry', 'Team/Org B2B Pro tiers'],
            ['Console Gamers', 'Closed store silos, performance mode confusion', 'Console Intelligence specs & sub overlap checker', 'PSN/Xbox/Switch wishlist & storage optimization', 'Affiliate & optional Pro'],
            ['PC Gamers', 'Overlay bloat, fragmented launchers', 'Lightweight web/companion AI & unified library', 'Patch alerts & co-op compatibility checks', 'Moderate-High for Pro'],
            ['Mobile Gamers', 'App-store shovelware & pay-to-win traps', 'Curated quality discovery & instant HTML5 tryouts', 'Fast browser sessions & Game Sub access', 'Low direct; ad/affiliate RPM'],
            ['Gaming Creators', '70% time lost to manual clipping & outreach', 'AI highlight extraction & verified sponsor Quests', 'Audience growth & direct monetization', 'Creator Pro + marketplace fee'],
            ['Gaming Communities', 'Toxic randoms & messy event brackets', 'Compatibility LFG & automated free Arena cups', 'Weekly clan leaderboards & squad retention', '$0 core; sponsor-funded cups'],
            ['Game Developers (Indie)', 'Zero marketing budget & $15k+ localization cost', 'HTML5 Archive discovery & Game Sub Studio SDK', 'Organic player wishlist & playtest feedback', 'Moderate ($299–$1,100/mo SaaS/API)'],
            ['Publishers & AA/AAA', 'Rising UA CAC & blind cross-game churn', 'Cross-ecosystem churn & sentiment intelligence', 'Launch telemetry & verified Quest ROI', 'High ($1,500–$5,000+/mo Enterprise)'],
            ['Studios (Live-Ops)', 'Slow patch feedback loops', 'Real-time community + AI query demand telemetry', 'Weekly patch-impact alerts & API webhooks', 'High (Annual B2B contracts)'],
            ['Gaming Service Providers', 'Fragmented customer acquisition', 'Targeted API & Economy OS integration', 'Verified high-intent gamer referrals', 'API usage + affiliate rev-share'],
            ['Sponsors & Advertisers', 'Low brand safety & opaque impressions', 'Transparent, opt-in branded Arena & Quest sponsorships', 'Verified task completion & brand lift', 'High CPM/CPA campaign budgets'],
            ['Enterprise Customers', 'Hardware/telco/cloud gaming engagement churn', 'White-label intelligence APIs & companion SDKs', 'Co-branded console/cloud discovery retention', 'Custom Enterprise Licensing'],
          ],
        },
        {
          type: 'subheading',
          title: '24.1 Research-Grounded Archetype Personas (Non-Fictionalized Analytical Profiles)',
        },
        {
          type: 'table',
          caption: 'Table 24.2 — Operating Buyer & User Archetypes (No Invented Testimonials)',
          headers: ['Archetype Persona', 'Behavioral Profile', 'Acquisition Wedge', 'Retention Hook & Monetization Path'],
          rows: [
            ['Time-Constrained Cross-Platform Player (24–38)', 'Owns PC + Console + Game Pass; plays 5–7 hrs/wk; overwhelmed by 40-min video guides', 'Programmatic SEO co-op & console spec lookup', 'Weekly session planner & backlog intelligence -> Affiliate + Pro'],
            ['Competitive Ladder Climber (16–28)', 'Plays 15+ hrs/wk FPS/MOBA; tracks raw KDA on Tracker.gg but lacks structured improvement drills', 'Free post-match AI Coach mistake diagnostic', '15-min personalized drills -> $8.99/mo Pro conversion'],
            ['Non-English / Global Browser Player', 'Plays on mobile browser or budget laptop; encounters language barriers on indie/Asian titles', 'Zero-install HTML5 Archive & Game Sub pack', 'Persistent cloud-save identity -> Ethical pre-roll + Pro'],
            ['Indie / AA Studio Live-Ops Director', '10–60 person studio; needs churn explanations and affordable localization across 8+ languages', 'Free Studio Community Sentiment Card + GDC DevRel', 'Cross-game churn & Game Sub API -> $1,450/mo+ B2B SaaS'],
          ],
        },
      ],
    },
    {
      number: 25,
      title: 'Value Proposition',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'PLANNED',
      summary: 'Two-sided value flywheel translating Free-to-User player utility into compounding B2B intelligence.',
      blocks: [
        {
          type: 'paragraph',
          text: 'AIGAMERIA’s value proposition operates as a two-sided value flywheel: consumers adopt AIGAMERIA because core intelligence, discovery, identity, and instant browser play are genuinely free, fast, and hardware-neutral. Every consented interaction enriches a structured understanding of what players enjoy, where skill bottlenecks occur, and which languages or genres lack supply. That aggregated, anonymized intelligence creates unmistakable ROI for game developers, publishers, and transparent sponsors—who fund the ecosystem.',
        },
        {
          type: 'diagram',
          id: 'revenue_flywheel',
          caption: 'Figure 25.1 — Free-to-User Consumer Utility to B2B Intelligence Monetization Flywheel',
        },
        {
          type: 'subheading',
          title: '25.1 Cross-Side Network Elasticity & Defensibility Compounding',
        },
        {
          type: 'paragraph',
          text: 'Unlike single-sided consumer apps whose margins degrade as free usage scales, AIGAMERIA converts free player liquidity into dual commercial assets: (1) rising contextual sample size increases the precision of B2B Studio churn and demand diagnostics (raising willingness-to-pay and Net Revenue Retention above 115%), and (2) higher free creator/HTML5 participation expands organic SEO surface area, steadily reducing blended Consumer Pro acquisition cost. Every side of the ecosystem strengthens the unit economics of the other sides.',
        },
      ],
    },
    {
      number: 26,
      title: 'Business Model: The Free-to-User Philosophy',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'PLANNED',
      summary: 'Structural commitment to permanent free basic access, ethical ad discipline, and rejection of speculative crypto prerequisites.',
      blocks: [
        {
          type: 'paragraph',
          text: 'AIGAMERIA’s Free-to-User philosophy is an architectural and commercial discipline, not a temporary promotional trial. Basic access to Gamer Intelligence Identity, Personal AI guidance (within sustainable daily fair-use limits), basic AI Coach post-match summaries, Connected Network squad matching, free Arena brackets, and the HTML5 Archive remains permanently free. Paywalling core identity or basic discovery would destroy network-effect velocity in a market where Discord, Tracker.gg, and Poki offer free entry.',
        },
        {
          type: 'paragraph',
          text: `Financial sustainability under a Free-to-User model rests on asymmetric unit economics: by Year 5 (Base Case), blended AI inference and cloud infrastructure for a free active user costs $${bUE.freeUserAnnualAiInfraCost.toFixed(2)} per year ($0.028/mo combined), while ethical discovery ads/affiliate yield reaches $${bUE.freeUserAnnualAdAffiliateYieldY5.toFixed(2)} per year—making the free cohort self-funding before even accounting for optional Pro upgrades (2.0% conversion at $${bUE.consumerProArpu.toFixed(2)}/mo) or B2B studio intelligence subscriptions ($${Math.round(bUE.b2bArpaMonthlyY3).toLocaleString('en-US')}/mo Y3 ARPA).`,
        },
        {
          type: 'paragraph',
          text: 'Equally critical: (1) Advertising must remain explicitly labeled, non-intrusive, and completely separated from organic AI recommendations so player trust is never compromised; and (2) Blockchain, NFTs, and crypto tokens are strictly excluded as prerequisites for any core product or revenue stream. Real-world fiat rails and genuine software/intelligence utility govern the entire commercial model.',
        },
        {
          type: 'table',
          caption: 'Table 26.1 — Free-to-User Cohort Self-Sustainability Progression (Base Case, Per-User Annual Economics)',
          headers: ['Annual Metric (Per Free MAU)', '2027 (Y1)', '2028 (Y2)', '2029 (Y3)', '2030 (Y4)', '2031 (Y5)'],
          numericColumns: [1, 2, 3, 4, 5],
          rows: [
            ['AI Inference Cost / Free MAU / Yr', '$0.35', '$0.31', '$0.28', '$0.24', '$0.20'],
            ['Cloud Hosting & Vector Infra / Yr', '$0.13', '$0.13', '$0.13', '$0.13', '$0.13'],
            ['Total Direct Cost / Free MAU / Yr', '$0.48', '$0.44', '$0.41', '$0.37', '$0.34'],
            ['Ethical Ads, Quests & Affiliate Yield / Yr', '$0.00 (Pilot)', '$0.35', '$0.72', '$1.01', '$1.24'],
            ['Net Free-Tier Contribution (Excl. Pro/B2B)', '-$0.48', '-$0.09', '+$0.31', '+$0.64', '+$0.90'],
          ],
        },
      ],
    },
    {
      number: 27,
      title: 'Revenue Architecture and 12-Engine Feasibility Ranking',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'PROJECTED',
      summary: 'Systematic evaluation and ranking of 12 candidate revenue streams by attractiveness, feasibility, cost, and validation speed.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Rather than assuming all 12 theoretical gaming revenue streams will succeed simultaneously, AIGAMERIA evaluates each candidate rigorously across payer clarity, gross margin profile, operational/regulatory burden, and time to validation. Five core engines carry the audited financial model, while secondary streams are sequenced or held as upside optionality.',
        },
        {
          type: 'table',
          caption: 'Table 27.1 — Comprehensive Evaluation & Ranking of 12 Candidate Revenue Engines',
          headers: ['Rank & Revenue Stream', 'Who Pays & What They Receive', 'Gross Margin & Cost Profile', 'Launch Gate & Legal Scope', 'Priority Verdict'],
          rows: [
            ['1. B2B Intelligence Subscriptions', 'Studios/publishers pay $1.1k–$2.5k+/mo for churn, sentiment & demand dashboards', '82%–86% GM; enterprise sales & CS cost', 'Y1 Q3 Pilot; GDPR anonymization', 'CORE ENGINE (Modeled)'],
            ['2. Optional Consumer Pro ("Intelligence Plus")', 'Power gamers pay $7.99–$9.49/mo for deep AI Coach VOD, unlimited reasoning & ad-free play', '80%–89% GM; frontier AI & Stripe fees (3.2%)', 'Y1 Q3 Launch; consumer auto-renew compliance', 'CORE ENGINE (Modeled)'],
            ['3. Developer APIs & Data Infrastructure', 'Studios/platforms pay metered $340–$520/mo+ for Game Sub, RAG & telemetry APIs', '84%+ GM; API gateway & SLA infra', 'Y2 Q2 GA; enterprise SLA & SOC 2', 'CORE ENGINE (Modeled)'],
            ['4. Transparent Ads, Quests & Affiliate Discovery', 'Brands/publishers fund opt-in Archive pre-roll, Quests & digital store/hardware affiliate CPA', '75%–82% GM after 15% HTML5 dev rev-share', 'Y2 Q1 Scale; FTC disclosure & AADC child limits', 'CORE ENGINE (Modeled)'],
            ['5. Creator Tools & Economy Marketplace Take', '10%–13% commission on verified coaching, UGC bounties & sponsor deals', '78%–83% GM after Stripe Connect & vetting', 'Y2 Q2–Y3 Beta; KYC/MoR payout compliance', 'CORE ENGINE (Modeled)'],
            ['6. Branded Arena Sponsorships', 'Hardware/energy/game brands sponsor free-entry tournament circuits', '70%–75% GM; live bracket ops & prizing', 'Y2+; contest/sweepstakes legal review', 'INCLUDED IN ADS/SPONSORS'],
            ['7. Publisher Launch & Featured Discovery', 'Studios pay transparent CPA/flat fee for targeted launch spotlight', '85% GM; editorial/ad separation policy', 'Y2+; strict "Sponsored" badge mandatory', 'INCLUDED IN ADS/SPONSORS'],
            ['8. Enterprise OEM / Telco Integrations', 'Hardware OEMs & cloud carriers license white-label companion SDKs', '80%+ GM; long 9–15 mo enterprise cycle', 'Y4+ Upside; custom integration engineering', 'LATE-STAGE UPSIDE'],
            ['9. Game Sub B2B Localization Licensing', 'Indie/AA studios pay per-word/title AI + human-QA localization', '72%–78% GM; QA reviewer network', 'Y2–Y3; bundled in B2B & API tiers', 'BUNDLED IN ENGINE #1 & #3'],
            ['10. Optional Cloud Hosting / Tournament Infra', 'Communities/clubs pay for dedicated scrim servers or private event portals', '55%–65% GM; heavy cloud compute pass-through', 'De-prioritized (low margin vs intelligence)', 'DEFERRED / LOW PRIORITY'],
            ['11. Regulated Paid-Entry Arena', 'Entry-fee tournament rake (subject to gaming/skill-contest law)', '60% GM; heavy compliance/KYC/fraud cost', 'Deferred to Y4+ only if legally cleared', 'EXCLUDED FROM BASE MODEL'],
            ['12. Future Ecosystem Financial/Token Services', 'Optional programmable settlement rails (strictly non-prerequisite)', 'Uncertain; high regulatory overhead', 'Only if clear fiat/UX utility & license', 'EXCLUDED / NON-PREREQUISITE'],
          ],
        },
      ],
    },
    {
      number: 28,
      title: 'Pricing Strategy',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'PROJECTED',
      summary: 'Value-aligned pricing tiers across Free-to-User consumers, Optional Pro, Creator Pro, and B2B Studio SaaS.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Pricing is calibrated against anchored willingness-to-pay benchmarks in gaming utilities (Discord Nitro $9.99/mo, Mobalytics/Blitz Pro $5–$10/mo, mid-market B2B SaaS $1,000–$3,000/mo). Consumer Pro is priced at $7.99/mo (Conservative), $8.99/mo (Base), and $9.49/mo (Aggressive), with regional purchasing-power parity (PPP) discounts in LATAM and Southeast Asia starting Phase 2 to expand global paid conversion without sacrificing unit gross margin.',
        },
        {
          type: 'table',
          caption: 'Table 28.1 — AIGAMERIA Multi-Tier Pricing Architecture (Base Case)',
          headers: ['Tier', 'Target Customer', 'Price Point (Base)', 'Included Value', 'Margin & Churn Guardrail'],
          rows: [
            ['Free-to-User Core', 'All Global Gamers', '$0 / Forever', 'Gamer Identity, Personal AI (daily quota), Post-Match summary, Network LFG, HTML5 Archive, Free Arena', 'AI cost <= $0.029/MAU/mo (Y1) -> $0.017 (Y5)'],
            ['Intelligence Pro', 'Competitive & Core Gamers', '$8.99 / mo ($89/yr)', 'Unlimited deep AI Coach VOD/drill plans, ad-free HTML5 Archive, priority Game Sub & voice assistant', '89.1% gross margin; 4.5% monthly churn target'],
            ['Studio Starter / Growth', 'Indie & AA Game Studios', '$900 – $1,450 / mo', 'Cross-game genre/churn benchmarks, patch sentiment monitor, 50k Game Sub API units', '84% gross margin; 30% annual prepay mix'],
            ['Enterprise Publisher', 'Publishers & Hardware OEMs', '$3,500+ / mo (Custom)', 'Multi-title telemetry, differential cohort exports, dedicated Quest campaigns, SLA', '115%+ Net Revenue Retention target'],
          ],
        },
        {
          type: 'subheading',
          title: '28.1 Purchasing-Power Parity (PPP) & Anti-Arbitrage Rules',
        },
        {
          type: 'table',
          caption: 'Table 28.2 — Regional Consumer Pro PPP Tiering Matrix (Phase 2+ Rollout)',
          headers: ['Region Group', 'Illustrative Pro Price', 'Effective Gross Margin', 'Anti-Arbitrage Controls'],
          rows: [
            ['Tier 1 (US, UK, EU5, JP, AU, CA)', '$8.99 / mo ($89 / yr)', '89.1%', 'Standard Stripe billing & local VAT/GST collection'],
            ['Tier 2 (Brazil, Mexico, Poland, TR)', '$4.99 / mo ($49 / yr)', '81.5%', 'BIN-matched local payment method + account region lock'],
            ['Tier 3 (SEA, India, broader LATAM)', '$2.99 / mo ($29 / yr)', '73.0%', 'SLM-prioritized inference cap; excludes high-cost frontier overuse'],
          ],
        },
      ],
    },
    {
      number: 29,
      title: 'Global Go-to-Market Strategy',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'PLANNED',
      summary: 'Global-by-design, staged beachhead strategy achieving worldwide digital reach without premature local entity sprawl.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Gaming is inherently borderless, yet attempting simultaneous physical offices, localized sales teams, and regional legal operations across 40 countries in Year 1 would exhaust capital. AIGAMERIA executes a Global-by-Design, Staged-Entry GTM: digital web/mobile infrastructure launches globally in English (with multi-language UI/Game Sub scaling in Year 2), while active growth investment targets three sequenced beachheads: (1) North America & UK/Western Europe (high Pro ARPU & B2B studio density), (2) LATAM & Southeast Asia (high organic community/HTML5 & mobile virality via PPP pricing), and (3) East Asia / MENA enterprise partnerships in Phases 3–4.',
        },
        {
          type: 'table',
          caption: 'Table 29.1 — Staged Global Go-to-Market Phases & Decision Gates (2027–2037)',
          headers: ['Phase', 'Geographic & Wedge Focus', 'Primary Channels', 'Measurable Objectives (Base)', 'Mandatory Decision Gate to Advance'],
          rows: [
            ['0–6 Months (2027 H1)', 'English-first Global (NA/EU/UK beachhead); Identity + Personal AI wedge', 'SEO game/patch guides, Reddit/Discord communities, founding creator seeding', '50k MAU; D30 >= 35%; >= 92% AI eval accuracy', 'Gate 1: D30 >= 32% & AI cost <= $0.032/MAU before paid UA'],
            ['6–12 Months (2027 H2)', 'PC/Console competitive titles + HTML5 Archive pilot + Indie B2B pilots', 'Programmatic SEO ("Best build/game for..."), creator clip embeds, founder-led B2B outbound', `${fmtNum(base.annual[0].endingMau)} MAU; ${base.annual[0].endingB2bCustomers} B2B studios; ${fmtUsd(base.annual[0].exitArr)} Exit ARR`, 'Gate 2: Pro LTV:CAC >= 3.0x & >= 6 B2B pilots retained -> Series A'],
            ['Year 2 (2028)', 'EU5, LATAM (PT/ES) & SEA localization via Game Sub; Creator Beta', 'Creator referral loops, HTML5 viral embeds, Discord Quest/bot integrations, GDC/Gamescom DevRel', `${fmtNum(base.annual[1].endingMau)} MAU; ${base.annual[1].endingB2bCustomers} B2B studios; ${fmtUsd(base.annual[1].exitArr)} Exit ARR`, 'Gate 3: B2B churn <= 1.5%/mo & SOC 2 Type I passed'],
            ['Years 3–5 (2029–2031)', 'Global Tier-1/Tier-2 expansion; Enterprise Publisher & API scale', 'Dedicated B2B AE/SDR pods, API DevRel, branded Arena circuits, OEM co-marketing', `${fmtNum(base.annual[4].endingMau)} MAU; ${base.annual[4].endingB2bCustomers} B2B studios; ${fmtUsd(base.annual[4].recognizedRevenue)} Rev; EBITDA+`, 'Gate 4: Positive Operating Cash Flow & NRR >= 115%'],
            ['Years 5–10 (2032–2037)', 'Global Intelligence Infrastructure (APAC/MENA hubs, hardware OEMs)', 'Platform/SDK distribution, institutional ecosystem alliances', `${fmtNum(base.annual[10].endingMau)} MAU; ${fmtUsd(base.annual[10].recognizedRevenue)} Rev; ${base.annual[10].ebitdaMarginPct.toFixed(1)}% EBITDA margin`, 'Continuous unit-margin & regulatory audit compliance'],
          ],
        },
        {
          type: 'subheading',
          title: '29.1 Capital-Efficient Entity Scaling & Anti-Sprawl Rule',
        },
        {
          type: 'paragraph',
          text: 'AIGAMERIA prohibits establishing physical foreign subsidiaries solely for marketing presence. Digital localization, tax compliance (via Stripe Tax / Merchant-of-Record), and remote DevRel operate globally from a single lean corporate hub during Years 1–2. Local commercial entities (e.g., EU GDPR subsidiary or APAC BD office) are incorporated only after regional ARR exceeds $1.5M/year or local regulatory presence becomes statutorily mandatory.',
        },
      ],
    },
    {
      number: 30,
      title: 'Marketing and Distribution',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'PLANNED',
      summary: 'Product-led growth (PLG), programmatic gaming SEO, creator referral loops, and low-CAC viral distribution.',
      blocks: [
        {
          type: 'paragraph',
          text: `Consumer gaming startups fail when they rely on expensive paid mobile/social ads against billion-dollar game publishers. AIGAMERIA keeps blended Consumer Pro CAC at $${bUE.consumerProCac.toFixed(2)} (Base) by engineering four compounding organic distribution loops: (1) Programmatic Intelligence SEO—auto-updated, RAG-verified pages answering high-intent queries (patch builds, co-op game matchers, console performance modes); (2) Shareable Gamer Identity Cards—rich visual play-profile cards shared naturally on Discord, X, and Reddit; (3) Instant HTML5 Play Links—zero-download browser experiences shared across group chats; and (4) Creator Attribution Loops—creators embed AIGAMERIA drills and guides directly beneath Twitch/YouTube streams.`,
        },
        {
          type: 'subheading',
          title: '30.1 B2B Studio Acquisition & Developer Relations Motion',
        },
        {
          type: 'paragraph',
          text: 'On the commercial B2B side, AIGAMERIA employs a bottom-up PLG-to-Enterprise funnel. Studios receive a complimentary "Public Community & Patch Sentiment Card" summarizing organic player questions and friction points observed across AIGAMERIA. Converting that free diagnostic into a Studio Starter subscription ($900–$1,450/mo) requires minimal outbound friction, achieving a modeled B2B CAC of $6,200 with a 4.5-month payback period.',
        },
        {
          type: 'table',
          caption: 'Table 30.1 — Four Organic Acquisition Loops & Attribution Mechanics',
          headers: ['Acquisition Engine', 'Trigger & User Action', 'Viral / Organic Payoff', 'CAC Compression Impact'],
          rows: [
            ['Programmatic Patch & Build SEO', 'Players search game-specific patch diffs, specs & co-op filters', 'High-intent search capture with 1-click Identity onboarding', 'Targets >55% of Year 1–2 top-of-funnel signups'],
            ['Shareable Identity Cards', 'Players export visual cross-platform play profiles to Discord/X', 'Social proof links friends to compare taste & co-op overlap', 'Target K-factor uplift >= 0.25 per activated user'],
            ['Instant HTML5 Play URLs', 'Users drop zero-install browser challenge links into group chats', 'Immediate play without app-store download friction', 'Lowers blended consumer trial cost < $0.25/visit'],
            ['Creator Clip & Guide Attribution', 'Mid-tier creators embed AIGAMERIA drills/guides under streams', 'Attributed clicks credit creator & convert competitive learners', 'Anchors Pro LTV:CAC at 9.4x (Base Case)'],
          ],
        },
      ],
    },
    {
      number: 31,
      title: 'Partnership Strategy',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'CONCEPT',
      summary: 'Target ecosystem alliance framework across indie developers, HTML5 creators, mid-tier streamers, and hardware/cloud partners—with zero fabricated existing partners.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Consistent with our source audit, AIGAMERIA claims zero existing signed commercial partnerships today. Future business development is structured around four mutual-value partner tracks: (1) Indie & AA Game Studios—offering free baseline community sentiment cards to convert studios into paid B2B & Game Sub partners; (2) HTML5 Game Developers—transparent 15%–16% ad revenue share plus instant Gamer Identity cloud-save SDKs; (3) Collegiate & Grassroots Esports Clubs—free Arena tournament infrastructure seeding competitive AI Coach adoption; and (4) Hardware/Peripheral & Cloud Gaming Providers (Phase 3+)—integrating AIGAMERIA’s neutral intelligence layer onto handhelds and smart TVs.',
        },
        {
          type: 'table',
          caption: 'Table 31.1 — Target Ecosystem Partner Tracks & Qualification Criteria (Zero Existing Signed Deals)',
          headers: ['Partner Track', 'What AIGAMERIA Offers', 'Reciprocal Value to AIGAMERIA', 'Launch Phase & Terms'],
          rows: [
            ['Indie & AA Game Studios', 'Free baseline Community Sentiment Card + Game Sub pilot', 'Paid B2B SaaS upgrades & Quest launch budgets', 'Y1 Q3+; 30-day pilot-to-paid conversion'],
            ['HTML5 Game Developers', '15%–16% ad rev-share + 4KB cloud-save & achievement SDK', 'Licensed instant browser content driving free DAU', 'Y1 Q3 Pilot; written non-exclusive license'],
            ['Mid-Tier Gaming Creators', 'Free AI highlight/guide workflow + affiliate tip links', 'Organic referral loops & RAG-attributed game guides', 'Y2 Q1+; 10%–13% marketplace facilitation'],
            ['Hardware OEMs & Cloud Carriers', 'White-label cross-platform taste & accessibility SDK', 'Pre-installed distribution across handhelds & smart TVs', 'Y4+ Upside; enterprise annual licensing'],
          ],
        },
      ],
    },
    {
      number: 32,
      title: 'Operations and Organization',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'PLANNED',
      summary: 'Lean operational design leveraging founders, specialist contractors, and AI automation before scaling fixed headcount.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Because no verified employee roster or founder biographies exist in the audited records [Missing Information Register MIR-006], the organizational design avoids inventing personnel and instead defines required functional capabilities across Phase 1–4. In Year 1 (10 ending FTEs in Base Case), leadership handles product architecture, core AI/full-stack engineering, and founder-led B2B pilot sales, while fractional/contractor specialists cover corporate legal, GDPR/AADC privacy counsel, finance/accounting, and initial HTML5 content curation. Automated CI/CD evals, RAG ingestion pipelines, and LLM-assisted moderation keep human operations lean as MAU scales.',
        },
        {
          type: 'table',
          caption: 'Table 32.1 — Phase 1 Build-vs.-Buy & Founder/Contractor Allocation Matrix',
          headers: ['Function', 'Phase 1 Execution Mode', 'Automation / Tooling Lever', 'Transition Trigger to Dedicated FTE'],
          rows: [
            ['AI Systems & Platform Engineering', 'Founding CTO + Core FTE Engineers (5 FTEs Y1)', 'Managed LLM gateways, pgvector, Terraform CI/CD', 'Day-1 core competency (never outsourced)'],
            ['Product, Design & Content QA', 'Founding Product Lead + Specialist Contractors', 'Automated patch-diff RAG scrapers & eval suites', 'D30 retention >= 35% & HTML5 catalog > 250 titles'],
            ['B2B Sales & Partnerships', 'Founder-led outbound + Fractional BD', 'Automated Studio Sentiment Card generator', '> 12 active B2B logos & $20k+ B2B MRR'],
            ['Legal, Privacy & Finance', 'External Gaming/GDPR Counsel + Fractional CFO', 'Merchant-of-Record (Stripe) tax/billing automation', 'Series A close ($6.5M) -> In-house General Counsel'],
          ],
        },
      ],
    },
    {
      number: 33,
      title: 'Hiring Strategy',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'PROJECTED',
      summary: 'Staged headcount plan (2027–2037) reconciled dollar-for-dollar with the financial model payroll schedule.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Headcount scales strictly behind validated milestone gates rather than ahead of revenue. Under the Base Case, ending headcount rises from 10 FTEs in 2027 to 72 FTEs in 2031 ($291k revenue per employee) and 225 FTEs by 2037 ($610k revenue per employee). Payroll is allocated across R&D/AI Engineering (48%), Product, Trust & Community Ops (18%), Sales & Marketing (22%), and G&A/Finance (12%), with blended starting compensation of $116,000/FTE (Base) inflating 3.5% annually.',
        },
        {
          type: 'table',
          caption: 'Table 33.1 — Staged Headcount & Functional Allocation Plan (Base Case, Year-End FTEs)',
          headers: ['Function', '2027 (Y1)', '2028 (Y2)', '2029 (Y3)', '2030 (Y4)', '2031 (Y5)', '2034 (Y8)', '2037 (Y11)'],
          numericColumns: [1, 2, 3, 4, 5, 6, 7],
          rows: [
            ['Engineering & AI Systems (48%)', 5, 10, 16, 25, 35, 71, 108],
            ['Product, Design & Trust Ops (18%)', 2, 4, 6, 9, 13, 27, 41],
            ['Growth, Partnerships & B2B Sales (22%)', 2, 4, 8, 12, 16, 32, 49],
            ['G&A, Legal Ops & Finance (12%)', 1, 2, 4, 6, 8, 18, 27],
            ['Total Ending Headcount (FTEs)', 10, 20, 34, 52, 72, 148, 225],
          ],
        },
      ],
    },
    {
      number: 34,
      title: 'Legal and Regulatory Strategy',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'PLANNED',
      summary: 'Jurisdictional risk analysis across IP, HTML5 licensing, minors protection, Arena skill-contest law, advertising transparency, and AI regulation.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Operating a global consumer and B2B gaming intelligence platform exposes AIGAMERIA to complex multi-jurisdictional legal obligations. This analysis identifies operational guardrails and legal decisions requiring qualified local counsel—it does not constitute formal legal advice, and AIGAMERIA makes no claim of pre-existing compliance certification.',
        },
        {
          type: 'table',
          caption: 'Table 34.1 — Legal & Regulatory Compliance Matrix and External Counsel Mandates',
          headers: ['Regulatory Domain', 'Applicable Regimes', 'Operational Guardrail in Business Plan', 'Mandatory Local Counsel Decision'],
          rows: [
            ['Corporate & IP Chain', 'US (DE) / UK / EU IP Law', 'Clean founder PIIA IP assignments; early trademark filings in US/EU/UK/APAC', 'Select holding domicile & file trademark classes 9, 41, 42'],
            ['Privacy & Data Transfers', 'GDPR, UK GDPR, CCPA/CPRA', 'Consent-first OAuth scopes; EU/US data residency; k-anonymized B2B aggregation', 'Sign Data Processing Agreements (DPAs) & complete formal DPIA'],
            ['Children & Minors', 'US COPPA, UK AADC, EU DSA', 'Strict age-gate; high-privacy defaults <18; zero behavioral ad targeting for minors', 'Verify age-assurance flow & parental consent thresholds per country'],
            ['HTML5 & Game Sub IP', 'US DMCA, EU Copyright Directive', 'Written dev license agreements for all HTML5 Archive titles; non-invasive Game Sub hooks', 'Approve standard HTML5 rev-share agreement & safe-harbor takedown SOP'],
            ['Arena & Economy OS', 'State/National Skill-Contest & FinTech Laws', 'Y1–Y2 Arena strictly 100% free-entry; Economy OS uses Stripe Connect MoR; no tokens', 'Obtain formal skill-contest & payment-intermediary opinion before cash prizes'],
            ['Advertising & AI Act', 'US FTC Guides, EU AI Act', 'Mandatory "Sponsored" labels separated from organic AI; AI content transparency notices', 'Validate EU AI Act risk classification & automated moderation appeals'],
          ],
        },
      ],
    },
    {
      number: 35,
      title: 'Privacy, Security and Governance',
      part: 'Part III — Competition, Customers, Business Model & GTM',
      evidenceClassification: 'PLANNED',
      summary: 'Cybersecurity posture, SOC 2 roadmap, moderation governance, and dedicated legal/compliance budget provisioning.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Trust failures in gaming—whether credential breaches, unmoderated minor harassment, or opaque AI recommendations—cause irreversible brand damage. Consequently, AIGAMERIA provisions $120,000 in Year 1 legal and governance OpEx (Base Case), scaling at 22% annually plus 1.5% of revenue ($622k/yr by Year 5) to fund SOC 2 Type I/II audits, external DPO/privacy counsel, automated + human UGC moderation, encryption key management, and bug bounty programs.',
        },
        {
          type: 'table',
          caption: 'Table 35.1 — Security, Privacy & Governance Certification Calendar (2027–2030)',
          headers: ['Governance Milestone', 'Target Window', 'Control Scope', 'Budget Provision Source'],
          rows: [
            ['GDPR / UK AADC / COPPA Baseline Audit', '2027 Q1 (Pre-Launch)', 'Consent OAuth, age-gating, EU/US data residency, DPA templates', '$120k Y1 Legal/Governance budget'],
            ['External Penetration Test & Bug Bounty', '2027 Q4', 'API auth, HTML5 CSP sandbox isolation, KMS secrets review', 'Included in Y1 Security & R&D OpEx'],
            ['SOC 2 Type I Attestation', '2028 Q3 (Post-Series A)', 'Security, Availability & Confidentiality trust criteria for B2B buyers', 'Y2 Governance budget ($166k)'],
            ['SOC 2 Type II & EU AI Act Assessment', '2029 Q3', '12-month operating effectiveness + AI transparency labeling audit', 'Y3 Governance budget ($249k)'],
          ],
        },
      ],
    },
  ];
}
