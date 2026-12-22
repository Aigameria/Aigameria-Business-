import { REFERENCES } from './registers';
import { COMPETITIVE_MATRIX } from './registers';
import { PARTNER_TRACKS } from './cinematicContent';
import { runAllScenarios } from '../model/financialModel';

export const SOURCE_RETRIEVAL_DATE = '2026-12-22';

export interface MarketEvidenceRecord {
  id: string;
  publisher: string;
  title: string;
  publicationDate: string;
  geographicScope: string;
  metricCited: string;
  sourceUrl: string;
  retrievalDate: string;
  retrievalMethod: string;
  evidenceClassification: 'THIRD-PARTY EVIDENCE';
  usageNote: string;
}

const usageByRef: Record<string, string> = {
  'REF-01': 'Macro context only; excluded from AIGAMERIA TAM and revenue model.',
  'REF-02': 'Macro demand signal for AI gaming; not used as AIGAMERIA revenue.',
  'REF-03': 'Macro demand signal for cloud gaming; not used as AIGAMERIA revenue.',
  'REF-04': 'Anchor for the contestable B2B analytics and telemetry pool.',
  'REF-05': 'Esports context only; no paid-entry model is assumed.',
  'REF-06': 'Anchor for the localisation tooling pool and outsourced text benchmark.',
  'REF-07': 'Consumer UGC platform context; not a direct AIGAMERIA market share.',
  'REF-08': 'PC platform scale context; not treated as AIGAMERIA users.',
  'REF-09': 'Competitor scale context for social, streaming and stat-tracking.',
  'REF-10': 'Anchor for the HTML5 instant-play discovery pool.',
  'REF-11': 'Competitive context for hardware/OS AI copilots.',
  'REF-12': 'Regulatory context; legal compliance still requires qualified counsel.',
};

export const MARKET_EVIDENCE: MarketEvidenceRecord[] = REFERENCES.map((ref) => ({
  id: ref.id,
  publisher: ref.publisher,
  title: ref.title,
  publicationDate: ref.date,
  geographicScope: 'Global',
  metricCited: ref.keyMetricCited,
  sourceUrl: ref.url,
  retrievalDate: SOURCE_RETRIEVAL_DATE,
  retrievalMethod: 'Retrieved from the audited AIGAMERIA Reference Register v2.0; not a new live crawl in this execution.',
  evidenceClassification: 'THIRD-PARTY EVIDENCE',
  usageNote: usageByRef[ref.id] ?? 'Macro context only; not treated as AIGAMERIA revenue.',
}));

export interface MarketSizingModel {
  macroContext2026: number;
  tam2027: number;
  sam2027: number;
  sam2031: number;
  sam2032: number;
  baseSom2031: number;
  baseSomShareOfSam2031Pct: number;
  macroIsAddressable: false;
  method: string;
  limitation: string;
}

export function buildMarketSizingModel(): MarketSizingModel {
  const base = runAllScenarios().base;
  const baseSom2031 = base.annual[4].recognizedRevenue;
  return {
    macroContext2026: 216.9,
    tam2027: 15.5,
    sam2027: 6.4,
    sam2031: 15.1,
    sam2032: 18.9,
    baseSom2031,
    baseSomShareOfSam2031Pct: (baseSom2031 / 15_100) * 100,
    macroIsAddressable: false,
    method:
      'Bottom-up sum of five contestable pools: consumer AI/coaching, B2B telemetry/analytics, localisation tooling, HTML5 discovery/ethical ads and creator/economy marketplaces.',
    limitation:
      'The $216.9B consumer games software market is macro context, not AIGAMERIA TAM. SOM is a Base Case forecast, not captured share or booked revenue.',
  };
}

export interface MarketSegmentModel {
  id: string;
  name: string;
  tam2027: number;
  sam2027: number;
  sam2031: number;
  modeledSom2031: number | null;
  treatment: string;
  evidenceClassification: 'FORECAST';
}

export function buildSegmentModels(): MarketSegmentModel[] {
  const y5 = runAllScenarios().base.annual[4];
  return [
    {
      id: 'consumer',
      name: 'Consumer AI Gaming Intelligence & Coaching',
      tam2027: 3.2,
      sam2027: 1.6,
      sam2031: 4.8,
      modeledSom2031: y5.revConsumerPro,
      treatment: 'Independent Consumer Pro bucket in financialModel.ts.',
      evidenceClassification: 'FORECAST',
    },
    {
      id: 'b2b',
      name: 'B2B Player Telemetry, Analytics & Live-Ops SaaS',
      tam2027: 3.1,
      sam2027: 1.85,
      sam2031: 3.9,
      modeledSom2031: y5.revB2bSaas + y5.revApiInfra,
      treatment: 'Independent B2B Studio SaaS plus API/data infrastructure buckets.',
      evidenceClassification: 'FORECAST',
    },
    {
      id: 'localization',
      name: 'Game Translation, Subtitles & Accessibility Tooling',
      tam2027: 2.65,
      sam2027: 0.75,
      sam2031: 1.65,
      modeledSom2031: null,
      treatment: 'Bundled inside Pro and B2B/API value; no separate revenue line to avoid double counting.',
      evidenceClassification: 'FORECAST',
    },
    {
      id: 'html5',
      name: 'HTML5 Instant Discovery, Ethical Ads & Affiliate',
      tam2027: 4.4,
      sam2027: 1.5,
      sam2031: 2.95,
      modeledSom2031: y5.revAdsSponsorsAffiliate,
      treatment: 'Independent ethical ads/sponsors/affiliate bucket; includes branded Arena and publisher discovery.',
      evidenceClassification: 'FORECAST',
    },
    {
      id: 'creator',
      name: 'Creator Tools & Verified Economy Marketplaces',
      tam2027: 2.15,
      sam2027: 0.7,
      sam2031: 1.8,
      modeledSom2031: y5.revCreatorMarketplace,
      treatment: 'Independent creator/marketplace take-rate bucket.',
      evidenceClassification: 'FORECAST',
    },
  ];
}

export interface CompetitorProfile {
  name: string;
  category: string;
  positioning: string;
  verifiedPublicScale: string;
  businessModel: string;
  strengths: string;
  weaknesses: string;
  whereAigameriaCompetes: string;
  whereAigameriaPartners: string;
  threat: string;
}

const competitiveNotes: Record<
  string,
  { whereAigameriaCompetes: string; whereAigameriaPartners: string }
> = {
  Discord: {
    whereAigameriaCompetes: 'Persistent player intelligence, cross-game taste and skill context, and AI coaching beyond server chat.',
    whereAigameriaPartners: 'Voice and community distribution; AIGAMERIA should hand off into Discord rather than replace it.',
  },
  'Steam (Valve)': {
    whereAigameriaCompetes: 'Cross-platform intelligence and multi-store discovery outside the PC storefront.',
    whereAigameriaPartners: 'PC library/value context and eventual API distribution; never compete as a storefront.',
  },
  'Overwolf / Mobalytics / Blitz.gg': {
    whereAigameriaCompetes: 'Lightweight, hardware-neutral, multi-genre web/mobile coaching without desktop overlay bloat.',
    whereAigameriaPartners: 'Creator and PC companion distribution where anti-cheat safety is proven.',
  },
  'Tracker.gg (Tracker Network)': {
    whereAigameriaCompetes: 'Prescriptive AI coaching, discovery, localisation and identity beyond backward-looking stat tables.',
    whereAigameriaPartners: 'Potential stats-data integration only if terms permit; no partnership exists.',
  },
  'NVIDIA Project G-Assist / Razer Project Ava / MS Gaming Copilot': {
    whereAigameriaCompetes: 'Vendor-neutral cross-platform intelligence and community context, not GPU/OS-tuned system control.',
    whereAigameriaPartners: 'Hardware OEM SDK licensing is an upside; no integration or partnership exists.',
  },
  'Poki & CrazyGames': {
    whereAigameriaCompetes: 'Persistent identity, AI discovery and cross-ecosystem context around instant HTML5 play.',
    whereAigameriaPartners: 'Licensed HTML5 catalogue and developer rev-share distribution; no content licence exists.',
  },
  'Twitch & YouTube Gaming': {
    whereAigameriaCompetes: 'Not a streaming destination; competes for creator intelligence, highlight workflow and attribution.',
    whereAigameriaPartners: 'Creator distribution and audience-growth channel; no platform partnership exists.',
  },
  'Unity Gaming Services / MS PlayFab / Epic Online Services': {
    whereAigameriaCompetes: 'Cross-game player intent, churn context and external discovery rather than game-server telemetry.',
    whereAigameriaPartners: 'Potential SDK/API coexistence and data integration; no signed agreement exists.',
  },
};

export const COMPETITOR_PROFILES: CompetitorProfile[] = COMPETITIVE_MATRIX.map((competitor) => ({
  name: competitor.name,
  category: competitor.category,
  positioning: competitor.positioning,
  verifiedPublicScale: competitor.publicMetrics,
  businessModel: competitor.businessModel,
  strengths: competitor.strengths,
  weaknesses: competitor.weaknesses,
  whereAigameriaCompetes:
    competitiveNotes[competitor.name]?.whereAigameriaCompetes ??
    'Compete only where AIGAMERIA has a distinct context or cross-ecosystem advantage.',
  whereAigameriaPartners:
    competitiveNotes[competitor.name]?.whereAigameriaPartners ??
    'Partner where distribution or infrastructure is stronger than building a substitute.',
  threat: competitor.strategicThreat,
}));

export interface PositioningPoint {
  name: string;
  platformNeutrality: number;
  persistentPlayerIntelligence: number;
  evidenceClassification: 'MANAGEMENT ASSESSMENT';
}

export const POSITIONING_MAP: PositioningPoint[] = [
  { name: 'Discord', platformNeutrality: 0.72, persistentPlayerIntelligence: 0.1, evidenceClassification: 'MANAGEMENT ASSESSMENT' },
  { name: 'Steam', platformNeutrality: 0.08, persistentPlayerIntelligence: 0.32, evidenceClassification: 'MANAGEMENT ASSESSMENT' },
  { name: 'Overwolf / Blitz', platformNeutrality: 0.22, persistentPlayerIntelligence: 0.28, evidenceClassification: 'MANAGEMENT ASSESSMENT' },
  { name: 'Tracker.gg', platformNeutrality: 0.62, persistentPlayerIntelligence: 0.22, evidenceClassification: 'MANAGEMENT ASSESSMENT' },
  { name: 'Hardware/OS copilots', platformNeutrality: 0.05, persistentPlayerIntelligence: 0.34, evidenceClassification: 'MANAGEMENT ASSESSMENT' },
  { name: 'Poki / CrazyGames', platformNeutrality: 0.87, persistentPlayerIntelligence: 0.08, evidenceClassification: 'MANAGEMENT ASSESSMENT' },
  { name: 'Twitch / YouTube', platformNeutrality: 0.92, persistentPlayerIntelligence: 0.12, evidenceClassification: 'MANAGEMENT ASSESSMENT' },
  { name: 'AIGAMERIA target', platformNeutrality: 1, persistentPlayerIntelligence: 1, evidenceClassification: 'MANAGEMENT ASSESSMENT' },
];

export interface PartnershipTarget {
  id: string;
  track: string;
  targetProfile: string;
  offer: string;
  reciprocalValue: string;
  priority: string;
  validationStep: string;
  status: 'Not Connected — target category only';
}

const partnershipPriority = [
  'Priority 1 — near-term pilot',
  'Priority 1 — near-term supply',
  'Priority 2 — medium-term distribution',
  'Priority 3 — long-term infrastructure',
];

export const PARTNERSHIP_TARGETS: PartnershipTarget[] = PARTNER_TRACKS.map((track, index) => ({
  id: `PARTNER-${String(index + 1).padStart(2, '0')}`,
  track: track.track,
  targetProfile: track.track,
  offer: track.offer,
  reciprocalValue: track.reciprocal,
  priority: partnershipPriority[index] ?? 'Priority 3 — long-term infrastructure',
  validationStep:
    index === 0
      ? 'Secure one 30-day pilot with a documented success metric; no pilot exists today.'
      : index === 1
        ? 'Obtain a written non-exclusive content licence before any HTML5 title is listed.'
        : index === 2
          ? 'Run a small creator attribution test with disclosed affiliate terms.'
          : 'Qualify a hardware/cloud OEM through security, privacy and commercial review.',
  status: 'Not Connected — target category only',
}));

export interface EntryRecommendation {
  stage: string;
  timing: string;
  recommendation: string;
  gate: string;
  evidenceClassification: 'MANAGEMENT ASSUMPTION';
}

export const MARKET_ENTRY_RECOMMENDATIONS: EntryRecommendation[] = [
  {
    stage: 'Beachhead 1 — North America and UK/Western Europe',
    timing: '2027',
    recommendation: 'Launch English-first globally and concentrate creator, SEO and B2B pilot effort in high-ARPU English markets.',
    gate: 'D30 retention ≥ 32%, AI cost ≤ $0.032/MAU, clean privacy audit before paid UA.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
  },
  {
    stage: 'Beachhead 2 — LATAM and Southeast Asia',
    timing: '2028',
    recommendation: 'Expand through Portuguese/Spanish Game Sub packs, PPP Pro pricing and mobile HTML5 instant play.',
    gate: 'Localisation quality ≥ 90%, payment/tax setup and support coverage.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
  },
  {
    stage: 'Beachhead 3 — APAC ex-China, MENA and OEMs',
    timing: '2029–2032',
    recommendation: 'Enter through regional hub partnerships, Arabic/Asian localisation and hardware/cloud OEM SDK licensing.',
    gate: 'Local legal entity or partner only after regional ARR exceeds ~$1.5M/year or law requires it.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
  },
];

export const MARKET_INTELLIGENCE_SUMMARY = {
  headline: 'Gaming is large; the contestable intelligence layer is smaller and more honest.',
  verifiedMacro: '$216.9B 2026E consumer game software is context, not AIGAMERIA TAM.',
  contestablePool: '2027 TAM $15.50B → 2031 SAM $15.10B; Base SOM $20.96M (0.14% of 2031 SAM).',
  competitiveConclusion:
    'AIGAMERIA competes on cross-platform intelligence and context, and partners on distribution, hardware, content and communications.',
  evidenceCaveat:
    'Macro and competitor scale figures are third-party estimates/disclosures. AIGAMERIA SOM is a forecast. Positioning-map coordinates are management assessments, not measured market share.',
} as const;
