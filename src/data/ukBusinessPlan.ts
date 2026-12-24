import {
  COMPETITIVE_MATRIX,
  PRODUCT_PORTFOLIO,
  REFERENCES,
  RISK_REGISTER,
  ROADMAP_MILESTONES,
} from './registers';
import { AI_ROUTING_TIERS, TECH_LAYERS } from './cinematicContent';
import { runAllScenarios } from '../model/financialModel';
import { getEconomicImpactSummary } from './economicImpactEvidence';
import { UK_MILESTONE3_BASELINE, UK_VERIFICATION_DATE } from './ukOpportunities';

export type UkPlanEvidenceLabel = 'VERIFIED' | 'PLANNED' | 'CONCEPT' | 'PROJECTED' | 'MISSING';

export interface UkBusinessPlanSection {
  number: number;
  title: string;
  evidenceLabel: UkPlanEvidenceLabel;
  summary: string;
  paragraphs: string[];
  bullets: string[];
  evidenceRefs: string[];
  missingEvidence: string[];
}

export const UK_BUSINESS_PLAN_SECTIONS: UkBusinessPlanSection[] = [
  {
    number: 1,
    title: 'Executive summary',
    evidenceLabel: 'PLANNED',
    summary: 'AIGAMERIA is a pre-launch global gaming intelligence venture proposing a UK Innovator Founder application and a UK base.',
    paragraphs: [
      'AIGAMERIA is being planned as a Global Gaming Intelligence company: a cross-platform intelligence layer connecting players, games, creators, publishers and AI services. The approved Milestone 3 dossier describes 12 product pillars; 7 are PLANNED and 5 are CONCEPT, with 0 live-verified products in the source audit.',
      'The UK is the primary proposed market and immigration route. The main route is the Innovator Founder visa, which requires endorsement from an approved endorsing body and evidence that the business is new, innovative, viable and scalable. No endorsement, incorporation, revenue, users, funding, partners or registered IP are currently verified.',
      'Financial figures in this plan are projections from the preserved model. The proposed £250,000 investment is a milestone-gated request, not committed or received. This plan distinguishes evidence, plans, concepts, projections and missing evidence; it does not claim patent ownership, market leadership or traction.',
    ],
    bullets: [
      'Proposed UK route: Innovator Founder visa with an active GOV.UK-listed endorsing body.',
      'No UK entity, endorsement, employees, customers, revenue or verified funding exists in the approved dossier.',
      'The strongest evidence today is the documented plan, financial model, market references and economic evidence register — not product traction.',
    ],
    evidenceRefs: ['Milestone 3 baseline ' + UK_MILESTONE3_BASELINE, 'EV-010', 'EV-011', 'EV-012', 'MIR-001', 'MIR-002', 'MIR-003'],
    missingEvidence: ['Founder identity/CV/English/maintenance evidence', 'UK incorporation', 'Endorsing-body endorsement', 'Market validation, product repository, IP/R&D/TRL evidence'],
  },
  {
    number: 2,
    title: 'Product architecture and technology',
    evidenceLabel: 'CONCEPT',
    summary: 'A four-layer target architecture for cross-platform gaming intelligence; no production repository or independent technical review is verified.',
    paragraphs: [
      'The target architecture is documented in the approved business plan as four connected layers: identity and consent; AI intelligence; participant products; and infrastructure. The architecture is a target design, not a verified deployed system.',
      'AI routing is planned as a multi-model orchestration layer: lightweight routing for high-frequency tasks and frontier reasoning for complex coaching or analysis, supported by retrieval over versioned game knowledge. No live token-cost logs or production repository were supplied in the Milestone 3 audit.',
    ],
    bullets: TECH_LAYERS.map((layer) => `${layer.layer}: ${layer.components}`),
    evidenceRefs: ['EV-011', 'EV-013', 'MIR-002', 'MIR-009'],
    missingEvidence: ['Production repositories and commit history', 'Architecture/test documentation', 'Benchmark and AI evaluation results', 'Security/uptime telemetry'],
  },
  {
    number: 3,
    title: 'Gaming ecosystem and HTML5 game archive',
    evidenceLabel: 'PLANNED',
    summary: 'The Universal HTML5 Game Archive is a planned acquisition and accessibility wedge; no licensed catalogue or live runtime is verified.',
    paragraphs: [
      'The planned ecosystem includes a Universal HTML5 Game Archive for browser-based instant-play games with structured metadata, accessibility tags and transparent licensing provenance. The plan positions it as a discovery and retention entry point feeding the wider intelligence layer.',
      'The approved source audit lists no licensed HTML5 catalogue, signed developer agreements or live hosting telemetry. Any catalogue size or licensing claim remains a plan until contracts and product evidence exist.',
    ],
    bullets: [
      'Potential value: low-friction discovery, creator/developer distribution and identity linking.',
      'Planned monetization: transparent ad/rev-share support with Consumer Pro as an ad-free option.',
      'Evidence gap: licence agreements, catalogue, runtime performance and IP/DMCA process are not verified.',
    ],
    evidenceRefs: ['EV-011', 'MIR-007', 'PRODUCT-G'],
    missingEvidence: ['Signed HTML5 licences', 'Curated catalogue', 'Technical runtime performance evidence', 'DMCA/licensing policy and records'],
  },
  {
    number: 4,
    title: 'AI-powered services',
    evidenceLabel: 'PLANNED',
    summary: 'Personal AI, AI Coach and B2B intelligence are planned services grounded in cross-platform player context; implementation evidence is missing.',
    paragraphs: [
      'AIGAMERIA plans Personal AI Gaming Intelligence and AI Coach services that use a user-permissioned Gamer Intelligence Identity, versioned game knowledge retrieval and multi-model routing. The intended outcome is grounded discovery, patch-aware guidance and coaching rather than generic chat.',
      'The approved plan marks the product pillars as PLANNED or CONCEPT. There is no verified repository, evaluation set, live usage or independent accuracy benchmark; AI quality and cost must be demonstrated in a pilot.',
    ],
    bullets: [
      'Planned consumer services: discovery, spoiler-safe guidance, patch summaries, coaching diagnostics and drill plans.',
      'Planned B2B services: privacy-compliant player intelligence, playtest insight and API infrastructure.',
      'Evidence discipline: no model accuracy, user count or AI-cost saving is presented as achieved.',
    ],
    evidenceRefs: ['EV-011', 'EV-013', 'MIR-002', 'MIR-005', 'MIR-009'],
    missingEvidence: ['Repository and working demo', 'Evaluation benchmark and accuracy report', 'AI token-cost logs', 'User interviews and retention evidence'],
  },
  {
    number: 5,
    title: 'Universal Game Translator',
    evidenceLabel: 'CONCEPT',
    summary: 'Game Sub is a planned gaming translation and accessibility layer; no translation quality benchmark or live game integration is verified.',
    paragraphs: [
      'Game Sub is the planned AI-powered gaming translation and accessibility layer for game UI, dialogue, subtitles and real-time accessibility captions. It is positioned around gaming idioms, lore consistency and multilingual glossary control rather than general business translation.',
      'The product is labelled CONCEPT in the approved dossier. Translation quality, latency, game integrations and intellectual-property treatment of user/community content are not yet verified.',
    ],
    bullets: [
      'Target users: non-English gamers, language learners, deaf/hard-of-hearing players and indie studios.',
      'Planned delivery: HTML5/companion text beta followed by a studio SDK and API.',
      'Evidence gap: human evaluation, latency tests, licensed terminology and studio pilot agreements.',
    ],
    evidenceRefs: ['EV-011', 'PRODUCT-H', 'MIR-002', 'MIR-007'],
    missingEvidence: ['Translation quality evaluation', 'Latency benchmark', 'Studio pilot agreements', 'Glossary/IP compliance review'],
  },
  {
    number: 6,
    title: 'AIGAMERIA social and community ecosystem',
    evidenceLabel: 'PLANNED',
    summary: 'Connected Gaming Network and Arena are planned community and competition products; no live community, moderation data or event operations are verified.',
    paragraphs: [
      'The planned social ecosystem includes compatibility-based squad matching, creator/community spaces and free-entry community competitions. The design goal is to complement existing voice/chat platforms by adding gaming-context compatibility and structured community utilities.',
      'No live community, moderation metrics, tournament operations or event partnerships are verified in the approved dossier. Arena is a CONCEPT and must not be described as an operating competition platform.',
    ],
    bullets: [
      'Planned products: Connected Gaming Network, community hubs and free-entry Arena.',
      'Planned safety approach: moderation, age-appropriate defaults, trust and safety governance.',
      'Evidence gap: live community, moderation quality, event operations and sponsor agreements.',
    ],
    evidenceRefs: ['EV-011', 'PRODUCT-D', 'PRODUCT-E', 'MIR-005', 'MIR-007'],
    missingEvidence: ['Live community and retention data', 'Moderation policy and incident data', 'Event/sponsor contracts', 'Trust and safety review'],
  },
  {
    number: 7,
    title: 'Gaming economy and monetization',
    evidenceLabel: 'CONCEPT',
    summary: 'Economy OS is a planned fiat-native gaming opportunity and payout hub; no marketplace, transaction volume or payout licence is verified.',
    paragraphs: [
      'Economy OS is planned as a verified directory and workflow layer for legitimate gaming opportunities, creator services and playtesting, with transparent fiat payouts and no speculative token requirement. Creator Economy is a planned AI workflow suite for creators.',
      'No marketplace, payout rails, transaction history or partner agreements are verified. Any revenue or GMV figures are model assumptions, not actual transactions.',
    ],
    bullets: [
      'Planned model: marketplace commission and creator/studio service fees.',
      'Planned controls: partner vetting, scam-risk screening, tax records and payment compliance.',
      'Evidence gap: merchant-of-record/payout provider, partner supply, transaction history and regulatory review.',
    ],
    evidenceRefs: ['EV-011', 'PRODUCT-I', 'PRODUCT-J', 'MIR-007', 'MIR-008'],
    missingEvidence: ['Signed creators/studios', 'Payout provider and compliance review', 'Transaction history', 'Tax treatment advice'],
  },
  {
    number: 8,
    title: 'Business model',
    evidenceLabel: 'PROJECTED',
    summary: 'A free-to-user core with optional Pro, B2B SaaS, API, creator marketplace and advertising/affiliate streams; all revenue is projected.',
    paragraphs: [
      'The planned business model keeps the core user layer free and monetizes optional Pro features, B2B/studio intelligence, API access, creator marketplace fees and transparent advertising/sponsorship/affiliate. The model separates recognized revenue, Exit ARR, bookings and cash receipts.',
      'The preserved Base Case model contains five projected revenue streams for 2031 and 2037. No actual or contracted revenue is verified; the 2027–2029 three-year forecast in the companion financial model remains a forecast.',
    ],
    bullets: [
      'Free-to-user core: identity, discovery, personal AI and community utility.',
      'Planned paid streams: Consumer Pro; B2B SaaS; API infrastructure; creator marketplace; ads/sponsors/affiliate.',
      'Evidence gap: pricing tests, paying customers, signed contracts, actual invoices and bank receipts.',
    ],
    evidenceRefs: ['EV-012', 'MIR-003', 'MIR-005', 'REF-01', 'REF-02'],
    missingEvidence: ['Actual revenue and invoices', 'Pricing validation', 'Signed customer contracts', 'Bank receipts'],
  },
  {
    number: 9,
    title: 'Target UK customer segments',
    evidenceLabel: 'PLANNED',
    summary: 'Proposed UK segments are gamers, creators, indie/AA studios, HTML5 developers, universities and gaming communities; no UK customer research is verified.',
    paragraphs: [
      'The planned UK go-to-market focuses on cross-platform gamers, competitive players, gaming creators, indie and mid-size studios, HTML5 developers, universities/incubators and community organisers. The product is positioned as platform-neutral and free at the core.',
      'Specific UK customer interviews, segment sizing and willingness-to-pay tests are not yet verified. The plan does not claim existing UK users, logos or partnerships.',
    ],
    bullets: [
      'Consumer: cross-platform players seeking discovery, coaching, community and accessibility.',
      'Creator: emerging and mid-tier creators seeking workflow, sponsorship and audience insight.',
      'B2B: indie/mid-size studios, publishers, HTML5 developers and gaming service providers.',
      'Ecosystem: universities, incubators, accelerators and public innovation programmes.',
    ],
    evidenceRefs: ['EV-011', 'MIR-005', 'MIR-007', 'MIR-006'],
    missingEvidence: ['UK customer interviews', 'UK segment sizing', 'Pricing/willingness-to-pay tests', 'Signed UK pilot partners'],
  },
  {
    number: 10,
    title: 'Market size and market validation',
    evidenceLabel: 'VERIFIED',
    summary: 'Third-party market context is documented, but AIGAMERIA-specific market validation is missing.',
    paragraphs: [
      'The approved dossier cites third-party macro research: global consumer game software is estimated at approximately $201.6B in 2025 and $213.9B–$216.9B in 2026 across 3.70B players (Newzoo reference). AI in Gaming is estimated at $4.4B in 2025 and $5.8B in 2026, projected to $51.3B by 2033 (Grand View Research reference).',
      'The contestable market is defined more narrowly as gaming intelligence, coaching/analytics, localisation, HTML5 discovery and B2B player intelligence. AIGAMERIA has not yet verified UK market size or demand; market validation must come from real users, interviews or pilots.',
    ],
    bullets: [
      'Macro context is third-party data, not AIGAMERIA revenue or market share.',
      'TAM/SAM/SOM values are model/plan estimates and must be treated as projections.',
      'AIGAMERIA-specific validation is currently missing.',
    ],
    evidenceRefs: ['REF-01', 'REF-02', 'EV-002', 'EV-004', 'EV-014', 'MIR-005'],
    missingEvidence: ['UK market sizing', 'Customer discovery interviews', 'Pilot demand evidence', 'Competitor pricing research'],
  },
  {
    number: 11,
    title: 'Competitive landscape',
    evidenceLabel: 'VERIFIED',
    summary: 'Major incumbents are documented from public benchmarks; no AIGAMERIA competitive win/loss data exists.',
    paragraphs: [
      'The approved dossier documents established competitors across gaming communities, storefronts, overlays, analytics, HTML5 portals, streaming and backend services. Public scale benchmarks are third-party disclosures and not AIGAMERIA results.',
      'AIGAMERIA has not yet tested differentiation against real users or paid competitors.',
    ],
    bullets: COMPETITIVE_MATRIX.map((item) => `${item.name} (${item.category}): strength — ${item.strengths}; gap — ${item.weaknesses}`),
    evidenceRefs: ['REF-01', 'REF-02', 'REF-07', 'REF-08', 'REF-09', 'REF-10', 'EV-008'],
    missingEvidence: ['Competitor pricing validation', 'User win/loss research', 'Independent differentiation review'],
  },
  {
    number: 12,
    title: 'Competitive differentiation',
    evidenceLabel: 'PLANNED',
    summary: 'Proposed differentiation is a platform-neutral, consent-based gaming intelligence layer with persistent identity and cross-ecosystem context; proof is missing.',
    paragraphs: [
      'The intended differentiation is structural: one cross-platform identity and intelligence layer spanning PC, console, mobile, browser/HTML5 and creator/B2B workflows, rather than a single-storefront or single-game overlay. The free-to-user core is intended to compound longitudinal context and switching costs.',
      'Differentiation is currently a hypothesis. No product benchmark, user retention data, technical moat evidence or patent/IP right is verified.',
    ],
    bullets: [
      'Platform neutrality versus storefront/hardware-locked competitors.',
      'Persistent user-permissioned identity and cross-game context.',
      'AI routing and RAG grounded in versioned game knowledge.',
      'Free core plus optional Pro/B2B/creator streams.',
    ],
    evidenceRefs: ['EV-011', 'EV-013', 'MIR-002', 'MIR-005', 'MIR-001'],
    missingEvidence: ['Working prototype and benchmark', 'User retention evidence', 'IP ownership/patent strategy', 'Independent competitive review'],
  },
  {
    number: 13,
    title: 'Innovation claims and supporting evidence',
    evidenceLabel: 'CONCEPT',
    summary: 'Innovation statements are separated into documented hypotheses and missing proof; no patent, proprietary code or market-leadership claim is made.',
    paragraphs: [
      'Innovation claim: a consent-driven cross-platform gaming identity graph and intelligence layer that connects player context, game knowledge and multiple participants. Supporting evidence today is the written architecture and product plan, not a verified production implementation.',
      'The plan must be assessed as a pre-launch innovation hypothesis. No patent has been granted, no registered IP is verified, no proprietary code repository was supplied and no independent validation exists.',
    ],
    bullets: [
      'Claim — cross-platform gaming identity: PLANNED; evidence requires repository, schema, consent design and working demo.',
      'Claim — grounded multi-model AI/RAG: CONCEPT; evidence requires evaluation set, accuracy/cost benchmark and live test.',
      'Claim — Game Sub localisation/accessibility: CONCEPT; evidence requires quality evaluation and pilot agreement.',
      'Claim — B2B intelligence network: PLANNED; evidence requires studio pilot and privacy/security review.',
    ],
    evidenceRefs: ['EV-011', 'EV-013', 'MIR-002', 'MIR-008', 'MIR-009'],
    missingEvidence: ['Patent filings or IP assignments', 'Repository/commit evidence', 'Technical benchmark', 'Independent validation'],
  },
  {
    number: 14,
    title: 'Technology readiness',
    evidenceLabel: 'MISSING',
    summary: 'No verified TRL, repository, production architecture or benchmark exists; TRL must be confirmed by the founder with evidence.',
    paragraphs: [
      'The approved dossier does not contain a verified product repository, technical benchmark or deployment telemetry. Product pillars are classified as PLANNED or CONCEPT rather than implemented.',
      'A Technology Readiness Level should not be claimed until the founder supplies the current product stage, code/demo evidence, tests and technical review. This plan records TRL as missing rather than inventing a level.',
    ],
    bullets: [
      'Unknown: whether any MVP, prototype, demo or code repository exists outside the approved dossier.',
      'Required: founder fact pack update, repository/demo link, test evidence, architecture diagram and independent review.',
    ],
    evidenceRefs: ['MIR-002', 'MIR-009', 'EV-011'],
    missingEvidence: ['TRL assessment', 'Code repository', 'Working demo', 'Test/benchmark results', 'Technical review'],
  },
  {
    number: 15,
    title: 'Product roadmap',
    evidenceLabel: 'PLANNED',
    summary: 'A staged roadmap exists from the approved plan; no milestone is verified complete.',
    paragraphs: [
      'The approved roadmap phases move from identity/personal AI/crowd pilot foundations to network/localisation, creator/economy/API scale and longer-term intelligence infrastructure. Dates and milestones are planned and conditional on funding and validation gates.',
      'No roadmap phase is presented as completed. The funding proposal is intended to create the first evidence milestones.',
    ],
    bullets: ROADMAP_MILESTONES.map((item) => `${item.phase} (${item.horizon}): ${item.deliverable} — ${item.commitmentType}`),
    evidenceRefs: ['EV-011', 'EV-012', 'MIR-002', 'MIR-005'],
    missingEvidence: ['Completed milestones', 'Pilot metrics', 'Actual hiring/contracts', 'Repository and release evidence'],
  },
  {
    number: 16,
    title: 'UK market entry',
    evidenceLabel: 'PLANNED',
    summary: 'The proposed UK entry uses the Innovator Founder route with a UK entity and active endorsing body; no UK entity, endorsement or customer exists.',
    paragraphs: [
      'The UK entry plan is to incorporate a UK business, obtain endorsement from an active GOV.UK-listed endorsing body (UK Endorsing Services, Innovator International or Envestors Limited, or GEP if invited), and build product/market evidence in the UK. The Start-up visa is closed to new applicants.',
      'No UK company, registered address, UK bank account, UK employee, UK customer or UK endorsement is verified. The UK entry section must be completed with founder facts and professional UK legal/tax advice.',
    ],
    bullets: [
      'Primary route: Innovator Founder visa; alternatives: Global Talent (digital technology), HPI if degree-eligible, Skilled Worker only as sponsored employment.',
      'Active endorsing bodies verified: UKES, Innovator International, Envestors; GEP is invitation-based.',
      'UK entry evidence still required: incorporation, registered address, funding evidence, market validation, CV, English/maintenance evidence, endorsement.',
    ],
    evidenceRefs: ['UK opportunity track', 'MIR-001', 'MIR-003', 'MIR-006', 'MIR-007'],
    missingEvidence: ['UK incorporation', 'UK bank/funding evidence', 'UK market validation', 'Endorsing-body application/endorsement', 'UK legal/tax advice'],
  },
  {
    number: 17,
    title: 'Marketing and customer acquisition',
    evidenceLabel: 'PLANNED',
    summary: 'Community-led acquisition, creators, HTML5 SEO/discovery and B2B pilots are planned; no live campaign, CAC or conversion data exists.',
    paragraphs: [
      'Planned acquisition combines a free product core, community/creator distribution, search/discovery around games and guides, and direct B2B studio pilots. Model CAC and conversion assumptions are projections, not measured results.',
      'No paid or organic campaign has been verified, and no actual CAC, conversion rate, waitlist or user cohort exists in the approved dossier.',
    ],
    bullets: [
      'Consumer: community-led, creator content, HTML5/SEO discovery and referrals.',
      'B2B: targeted studio/publisher outreach, pilot scopes and trade/accelerator networks.',
      'Measurement: actual analytics, waitlist and cohort data are missing.',
    ],
    evidenceRefs: ['EV-012', 'MIR-005', 'REF-08', 'REF-09', 'REF-10'],
    missingEvidence: ['Live campaign data', 'Actual CAC/conversion', 'Waitlist/community evidence', 'Analytics instrumentation'],
  },
  {
    number: 18,
    title: 'Partnerships',
    evidenceLabel: 'MISSING',
    summary: 'No signed partnerships, publisher API agreements or HTML5 content licences are verified; partnership tracks are planned.',
    paragraphs: [
      'The plan identifies potential partnerships across game publishers/studios, platform API providers, HTML5 developers, creators, universities and accelerators. No signed partner, LOI or contract is in the approved dossier.',
      'Any partnership claim must be accompanied by an executed agreement or verifiable LOI; currently there are no signed partners.',
    ],
    bullets: [
      'Planned publisher/studio: API/data access and B2B pilot scopes.',
      'Planned HTML5: content licensing and revenue-share agreements.',
      'Planned ecosystem: universities, incubators and accelerators.',
    ],
    evidenceRefs: ['MIR-007', 'EV-010'],
    missingEvidence: ['Signed partner agreements', 'LOIs/pilot scopes', 'Publisher API terms', 'HTML5 licences'],
  },
  {
    number: 19,
    title: 'Operational structure',
    evidenceLabel: 'PLANNED',
    summary: 'A lean staged operating model is planned; no named team, payroll, legal entity or operating history is verified.',
    paragraphs: [
      'The approved plan assumes a lean staged operating structure with starting headcount in the model and gradual hiring linked to validation gates. The Base Case model assumes five starting team members in 2027; this is a planning assumption, not verified employment.',
      'No founder employment contracts, payroll, UK entity, governance policies or operating history are verified. Operations must be described as planned until founder facts and legal documents are supplied.',
    ],
    bullets: [
      'Planned functions: product/AI engineering, creator/community, partnerships/sales, legal/privacy and finance.',
      'UK governance/legal/tax structure must be established with professional advice.',
      'No employees or payroll are claimed as current.',
    ],
    evidenceRefs: ['EV-012', 'MIR-001', 'MIR-006', 'MIR-008'],
    missingEvidence: ['Named team and contracts', 'Payroll records', 'UK entity/governance', 'Privacy/security policies'],
  },
  {
    number: 20,
    title: 'Founder responsibilities',
    evidenceLabel: 'MISSING',
    summary: 'Founder role, full-time commitment and responsibilities are not supplied; they must be completed in the Founder Fact Pack.',
    paragraphs: [
      'The endorsing body will assess whether the founder has the skills, experience and day-to-day role to deliver the business. AIGAMERIA currently has no approved founder fact pack or CV in the repository.',
      'The founder must confirm identity, CV, full-time commitment, decision rights, product/technical responsibilities, commercial responsibilities and UK residence/relocation plan. No founder details are invented here.',
    ],
    bullets: [
      'Role title and full-time commitment: UNKNOWN.',
      'Product/technical leadership: UNKNOWN.',
      'Commercial/partnerships/fundraising responsibility: UNKNOWN.',
      'UK relocation and operating presence: UNKNOWN.',
    ],
    evidenceRefs: ['MIR-006', 'UK founder fact pack'],
    missingEvidence: ['Founder identity/CV', 'Full-time commitment', 'Role description', 'Relocation plan'],
  },
  {
    number: 21,
    title: 'Risks and mitigation',
    evidenceLabel: 'PLANNED',
    summary: 'Key product, AI, legal, privacy, platform, funding and execution risks are documented; evidence gaps remain.',
    paragraphs: [
      'The approved risk register identifies AI reliability, inference cost, platform dependency, privacy, minors protection, competition, licensing/IP, legal classification, monetization, cybersecurity, execution scope, funding and retention risks.',
      'UK-specific risks include obtaining endorsement without verified funds/IP/validation, failing to evidence founder skills, and overstating product readiness. Mitigation requires real evidence and staged gates, not claims.',
    ],
    bullets: RISK_REGISTER.map((risk) => `${risk.id} ${risk.riskTitle} — mitigation: ${risk.mitigation}`),
    evidenceRefs: ['RISK_REGISTER', 'MIR-008', 'MIR-009'],
    missingEvidence: ['Risk mitigation evidence', 'Legal/privacy review', 'Security/pen-test evidence', 'Pilot results'],
  },
  {
    number: 22,
    title: 'Scalability and international expansion',
    evidenceLabel: 'PROJECTED',
    summary: 'The model projects long-term scale and international expansion, but no actual operating scale, local entity or export revenue is verified.',
    paragraphs: [
      'The approved financial model extends from a 5-year forecast to 2037 and assumes international expansion. Revenue figures are projections and do not represent actual export sales, local entities or customers.',
      'Scalability must be demonstrated through product retention, repeatable acquisition, B2B contracts and unit economics. None of these is currently verified.',
    ],
    bullets: [
      'Projected Base Case: recognized revenue in 2031 and 2037 is model-derived; no actual revenue exists.',
      'International expansion assumption: global revenue forecast without a verified country-level split.',
      'Evidence required: retention, unit economics, local partnerships and export records.',
    ],
    evidenceRefs: ['EV-012', 'EV-014', 'MIR-005', 'MIR-007'],
    missingEvidence: ['Actual unit economics', 'Retention/cohort data', 'Country-level revenue', 'Local partnerships/entities'],
  },
  {
    number: 23,
    title: 'Financial projections',
    evidenceLabel: 'PROJECTED',
    summary: 'Three-year forecast uses the preserved financial model; projections, proposed funding and actual results are kept separate.',
    paragraphs: [
      'The approved financial model provides a 2027–2037 projection with 2027–2029 as the first three years. The companion UK three-year financial model exposes editable assumptions traceable to the model, with best/base/worst scenarios, P&L, cash flow, simplified balance-sheet derivation, break-even and funding requirements.',
      'The £250,000 investment ask is proposed, milestone-gated and not secured. No actual revenue, funding, bank balance or historical financial statement is claimed. USD values remain separate from the GBP proposal; no exchange-rate conversion is assumed.',
    ],
    bullets: [
      'Revenue streams are projected across consumer Pro, B2B SaaS, API infrastructure, creator marketplace and ads/sponsors/affiliate.',
      'Costs include infrastructure/AI, personnel, marketing, legal/compliance and G&A assumptions from the model.',
      'Missing: audited accounts, bank statements, signed contracts, actual costs and secured funding evidence.',
    ],
    evidenceRefs: ['EV-012', 'MIR-003', 'MIR-005', 'UK financial model'],
    missingEvidence: ['Actual financial statements', 'Bank statements', 'Signed customer contracts', 'Secured funding evidence'],
  },
];

export function getUkBusinessPlanSummary() {
  const sections = UK_BUSINESS_PLAN_SECTIONS;
  const counts = sections.reduce(
    (acc, section) => {
      acc[section.evidenceLabel] = (acc[section.evidenceLabel] ?? 0) + 1;
      return acc;
    },
    {} as Record<UkPlanEvidenceLabel, number>
  );
  return {
    sectionCount: sections.length,
    counts,
    missingEvidenceCount: sections.reduce((total, section) => total + section.missingEvidence.length, 0),
    evidenceRefsCount: new Set(sections.flatMap((section) => section.evidenceRefs)).size,
    status: 'Generated — requires founder review and evidence approval',
    approved: false,
  };
}

export function validateUkBusinessPlan(): string[] {
  const issues: string[] = [];
  if (UK_BUSINESS_PLAN_SECTIONS.length !== 23) issues.push('UK business plan must contain 23 sections');
  const numbers = new Set<number>();
  for (const section of UK_BUSINESS_PLAN_SECTIONS) {
    if (numbers.has(section.number)) issues.push(`Duplicate business plan section ${section.number}`);
    numbers.add(section.number);
    if (!section.title || !section.summary) issues.push(`Section ${section.number} is incomplete`);
    if (section.paragraphs.length === 0 && section.bullets.length === 0) {
      issues.push(`Section ${section.number} has no substantive content`);
    }
    if (!section.evidenceRefs.length) issues.push(`Section ${section.number} has no evidence references`);
    if (!section.missingEvidence.length) issues.push(`Section ${section.number} does not identify missing evidence`);
  }
  for (let number = 1; number <= 23; number += 1) {
    if (!numbers.has(number)) issues.push(`Missing UK business plan section ${number}`);
  }
  const combined = JSON.stringify(UK_BUSINESS_PLAN_SECTIONS);
  if (/patent granted/i.test(combined)) issues.push('Plan claims a granted patent without evidence');
  if (/\bmarket leader\b/i.test(combined)) issues.push('Plan claims market leadership without evidence');
  if (/we have [0-9]|our users|our revenue is/i.test(combined)) {
    issues.push('Plan makes unsupported actual traction/revenue claim');
  }
  return issues;
}

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export function buildUkBusinessPlanHtml(
  generatedAt = new Date().toISOString()
): string {
  const summary = getUkBusinessPlanSummary();
  const econ = getEconomicImpactSummary();
  const scenarios = runAllScenarios();
  const base = scenarios.base;
  const sectionsHtml = UK_BUSINESS_PLAN_SECTIONS.map(
    (section) => `
    <section class="section" id="section-${section.number}">
      <div class="section-meta"><span>Section ${section.number}</span><span class="badge badge-${section.evidenceLabel.toLowerCase()}">${section.evidenceLabel}</span></div>
      <h2>${escapeHtml(section.title)}</h2>
      <p class="summary">${escapeHtml(section.summary)}</p>
      ${section.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}
      ${section.bullets.length ? `<ul>${section.bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : ''}
      <p class="fine"><strong>Evidence references:</strong> ${escapeHtml(section.evidenceRefs.join(', '))}</p>
      <p class="fine"><strong>Missing evidence:</strong> ${escapeHtml(section.missingEvidence.join('; '))}</p>
    </section>`
  ).join('');
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AIGAMERIA UK Business Plan 2027–2029</title>
<style>
:root{--bg:#050914;--panel:#0d162b;--text:#f0f5ff;--muted:#9aa9c4;--line:rgba(148,180,255,.2);--orange:#ffb15c;--blue:#6fc7ff;--green:#5fe0a0;--red:#ff9d9d;--font:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;--mono:ui-monospace,SFMono-Regular,Menlo,monospace}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font-family:var(--font);line-height:1.6}
.wrap{max-width:1100px;margin:0 auto;padding:28px}
.cover{padding:36px;border:1px solid var(--line);border-radius:22px;background:var(--panel)}
.eyebrow{font-family:var(--mono);font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;color:var(--orange);margin:0 0 8px}
h1{font-size:clamp(2rem,5vw,3.4rem);line-height:1.05;margin:0 0 12px;letter-spacing:-.04em}
.lede{max-width:820px;color:var(--muted)}
.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:18px}
.metrics>div,.section{padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--panel)}
.metrics span{display:block;font-family:var(--mono);font-size:.55rem;text-transform:uppercase;letter-spacing:.08em;color:var(--orange)}.metrics strong{display:block;font-size:1rem;margin-top:4px}
.toc{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:6px;margin:18px 0}
.toc a{display:block;padding:7px 10px;border:1px solid var(--line);border-radius:9px;color:var(--blue);text-decoration:none;font-size:.74rem}
.section{margin-top:14px}.section-meta{display:flex;gap:8px;align-items:center;font-family:var(--mono);font-size:.58rem;text-transform:uppercase;color:var(--orange)}
h2{font-size:1.3rem;margin:6px 0 8px}.summary{color:var(--text);font-weight:600}
p,li{color:var(--muted);font-size:.82rem}.fine{font-size:.72rem;color:var(--muted)}
.badge{display:inline-flex;padding:3px 8px;border:1px solid var(--line);border-radius:999px;font-size:.55rem}.badge-verified{color:var(--green)}.badge-planned{color:var(--blue)}.badge-concept{color:#c9bcff}.badge-projected{color:var(--orange)}.badge-missing{color:var(--red)}
.notice{margin-top:14px;padding:12px 14px;border:1px solid rgba(255,177,92,.35);border-radius:12px;background:rgba(255,177,92,.06);color:var(--text);font-size:.8rem}
@page{size:A4;margin:16mm 14mm}
@media print{body{background:#fff;color:#111}.wrap{padding:0}.cover,.section,.metrics>div{background:#fff;border-color:#bbb;color:#111}h1,h2,.summary{color:#111}p,li,.lede,.fine{color:#333}.toc{display:none}.section{break-inside:avoid}.badge{border-color:#999;color:#111}}
@media(max-width:600px){.wrap{padding:14px}.cover{padding:18px}.section{padding:12px}}
</style>
</head>
<body><div class="wrap">
<header class="cover">
<p class="eyebrow">AIGAMERIA · UK Innovator Founder submission plan</p>
<h1>AIGAMERIA UK Business Plan 2027–2029</h1>
<p class="lede">Evidence-backed UK-focused business plan for the Innovator Founder endorsement and visa process. This document describes AIGAMERIA as a technology and gaming ecosystem, separates verified facts, plans, concepts, projections and missing evidence, and avoids unsupported claims about patents, users, revenue or market leadership.</p>
<div class="metrics">
<div><span>Sections</span><strong>${summary.sectionCount}</strong><small>23 sections</small></div>
<div><span>Evidence references</span><strong>${summary.evidenceRefsCount}</strong><small>Model, market and audit references</small></div>
<div><span>Missing evidence items</span><strong>${summary.missingEvidenceCount}</strong><small>Explicitly listed</small></div>
<div><span>Economic register</span><strong>${econ.totalItems}</strong><small>${econ.coveredCategories}/${econ.categoryCount} categories · actual verified ${econ.actualVerifiedContributionCount}</small></div>
<div><span>Base Case projections</span><strong>USD ${Math.round(base.annual[4].recognizedRevenue).toLocaleString('en-US')}</strong><small>2031 recognized revenue projection; not actual</small></div>
<div><span>Milestone 3 baseline</span><strong>${UK_MILESTONE3_BASELINE}</strong><small>Preserved approved dossier · verified ${UK_VERIFICATION_DATE}</small></div>
</div>
<p class="notice">No actual users, revenue, signed partners, funding, employees, registered IP or patent rights are claimed. The £250,000 investment ask is proposed and not secured. Financial projections are forecasts. Generated ${escapeHtml(generatedAt)}. References in the approved dossier: ${REFERENCES.length}; risk register items: ${RISK_REGISTER.length}; product pillars: ${PRODUCT_PORTFOLIO.length}; AI routing tiers: ${AI_ROUTING_TIERS.length}; technology layers: ${TECH_LAYERS.length}.</p>
</header>
<nav class="toc" aria-label="Business plan sections">${UK_BUSINESS_PLAN_SECTIONS.map((section) => `<a href="#section-${section.number}">${section.number}. ${escapeHtml(section.title)}</a>`).join('')}</nav>
<main>${sectionsHtml}</main>
</div></body></html>`;
}
