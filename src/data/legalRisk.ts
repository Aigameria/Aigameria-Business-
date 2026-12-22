export const LEGAL_RETRIEVAL_DATE = '2026-12-22';

export type LegalRiskSeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type LegalRiskProbability = 'Low' | 'Medium' | 'High';
export type LaunchBlockerStatus = 'Yes' | 'Conditional' | 'No';
export type LegalEvidenceClassification =
  | 'THIRD-PARTY EVIDENCE'
  | 'MANAGEMENT ASSUMPTION'
  | 'PENDING VALIDATION'
  | 'STRATEGIC HYPOTHESIS';

export interface LegalSource {
  id: string;
  authority: string;
  framework: string;
  url: string;
  retrievalDate: string;
  usage: string;
}

export const LEGAL_SOURCES: LegalSource[] = [
  {
    id: 'LAW-01',
    authority: 'European Commission',
    framework: 'GDPR and EU data protection framework',
    url: 'https://commission.europa.eu/law/law-topic/data-protection_en',
    retrievalDate: LEGAL_RETRIEVAL_DATE,
    usage: 'Consent, minimisation, portability, security and data-residency planning; local counsel required.',
  },
  {
    id: 'LAW-02',
    authority: 'UK Information Commissioner’s Office',
    framework: 'UK GDPR and Age Appropriate Design Code',
    url: 'https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/age-appropriate-design-code/',
    retrievalDate: LEGAL_RETRIEVAL_DATE,
    usage: 'High-privacy defaults for minors and age-appropriate design planning; not a compliance certification.',
  },
  {
    id: 'LAW-03',
    authority: 'US Federal Trade Commission',
    framework: 'COPPA and Endorsement Guides',
    url: 'https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides',
    retrievalDate: LEGAL_RETRIEVAL_DATE,
    usage: 'Parental consent, children’s data, clear affiliate/sponsored disclosure and substantiation planning.',
  },
  {
    id: 'LAW-04',
    authority: 'European Commission',
    framework: 'EU AI Act',
    url: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai',
    retrievalDate: LEGAL_RETRIEVAL_DATE,
    usage: 'AI transparency, risk classification and deployer/provider obligations; formal assessment required.',
  },
  {
    id: 'LAW-05',
    authority: 'US Copyright Office',
    framework: 'DMCA and copyright',
    url: 'https://www.copyright.gov/dmca/',
    retrievalDate: LEGAL_RETRIEVAL_DATE,
    usage: 'Notice-and-takedown process, licence records and copyright ownership; not legal clearance.',
  },
  {
    id: 'LAW-06',
    authority: 'European Commission',
    framework: 'Consumer protection and unfair commercial practices',
    url: 'https://commission.europa.eu/law/law-topic/consumer-protection-law_en',
    retrievalDate: LEGAL_RETRIEVAL_DATE,
    usage: 'Auto-renewal, cancellation, price transparency and dark-pattern review for paid tiers.',
  },
];

export interface ComplianceMatrixRow {
  id: string;
  domain: string;
  regimes: string;
  geographicScope: string;
  operationalGuardrail: string;
  qualifiedCounselRequired: string;
  launchBlockerStatus: LaunchBlockerStatus;
  complianceStatus: string;
  evidenceClassification: LegalEvidenceClassification;
  sourceIds: string[];
}

export const COMPLIANCE_MATRIX: ComplianceMatrixRow[] = [
  {
    id: 'CMP-01',
    domain: 'Corporate structure and IP chain',
    regimes: 'US (DE), UK and EU corporate/IP law; local formation rules',
    geographicScope: 'Global',
    operationalGuardrail: 'Clean founder PIIA/IP assignments, trademark filings and contract chain before external launch.',
    qualifiedCounselRequired: 'Select holding domicile, employment/IP assignment form and trademark classes 9, 41 and 42.',
    launchBlockerStatus: 'Conditional',
    complianceStatus: 'Pending legal review — no incorporation or ownership verification in source audit.',
    evidenceClassification: 'PENDING VALIDATION',
    sourceIds: [],
  },
  {
    id: 'CMP-02',
    domain: 'Privacy and cross-border data transfers',
    regimes: 'GDPR, UK GDPR, CCPA/CPRA, international transfer mechanisms',
    geographicScope: 'EU/UK/US/global',
    operationalGuardrail: 'Explicit consent, data minimisation, export/deletion, DPAs and regional data-residency partitioning.',
    qualifiedCounselRequired: 'Complete DPIA, transfer-impact assessment, DPA templates and data-residency design.',
    launchBlockerStatus: 'Yes',
    complianceStatus: 'Requires qualified legal advice — no DPIA or DPA is claimed complete.',
    evidenceClassification: 'PENDING VALIDATION',
    sourceIds: ['LAW-01', 'LAW-02'],
  },
  {
    id: 'CMP-03',
    domain: 'Children and minors',
    regimes: 'US COPPA, UK AADC, EU DSA, local age-assurance rules',
    geographicScope: 'Global',
    operationalGuardrail: 'Age-gate, high-privacy defaults under 18, no behavioural ads to minors and no unsolicited adult DMs.',
    qualifiedCounselRequired: 'Verify age-assurance flow, parental consent standard and per-country child-safety obligations.',
    launchBlockerStatus: 'Yes',
    complianceStatus: 'Requires qualified legal advice — not certified compliant.',
    evidenceClassification: 'PENDING VALIDATION',
    sourceIds: ['LAW-02', 'LAW-03'],
  },
  {
    id: 'CMP-04',
    domain: 'HTML5 archive and game content licensing',
    regimes: 'US DMCA, EU Copyright Directive, publisher/developer terms',
    geographicScope: 'Global',
    operationalGuardrail: 'Written non-exclusive licence for every archived title, provenance badge and takedown workflow; no unauthorised ROMs.',
    qualifiedCounselRequired: 'Approve standard HTML5 licence, rev-share terms, CSP sandbox policy and takedown SOP.',
    launchBlockerStatus: 'Yes',
    complianceStatus: 'Pilot cannot launch until every title is licensed; no licence exists today.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    sourceIds: ['LAW-05'],
  },
  {
    id: 'CMP-05',
    domain: 'Game Sub translation and accessibility',
    regimes: 'Copyright, anti-circumvention, accessibility and platform terms',
    geographicScope: 'Global',
    operationalGuardrail: 'Out-of-band APIs, official replay/video uploads, opt-in OCR; no invasive memory hooks without approval.',
    qualifiedCounselRequired: 'Review anti-circumvention risk, accessibility standards and publisher anti-cheat terms.',
    launchBlockerStatus: 'Conditional',
    complianceStatus: 'Pending technical and legal validation; no integration is verified.',
    evidenceClassification: 'STRATEGIC HYPOTHESIS',
    sourceIds: ['LAW-05'],
  },
  {
    id: 'CMP-06',
    domain: 'Arena and paid-entry competition',
    regimes: 'State/national skill-contest, sweepstakes and gaming laws',
    geographicScope: 'Jurisdiction-by-jurisdiction',
    operationalGuardrail: 'Free-entry ladders in Base Case; no rake, cash prize or paid entry without opinion and licensing.',
    qualifiedCounselRequired: 'Formal skill-contest, prize-promotion and payment-intermediary opinion before any paid-entry product.',
    launchBlockerStatus: 'No',
    complianceStatus: 'Free entry can proceed subject to contest rules; paid-entry is excluded from Base Case and pending validation.',
    evidenceClassification: 'PENDING VALIDATION',
    sourceIds: [],
  },
  {
    id: 'CMP-07',
    domain: 'Advertising, affiliate and sponsorship disclosure',
    regimes: 'US FTC Endorsement Guides, EU UCPD/DSA, UK CAP/ASA rules',
    geographicScope: 'US/UK/EU',
    operationalGuardrail: 'Mandatory “Sponsored” labels separated from organic recommendations; clear affiliate disclosure and no fake endorsements.',
    qualifiedCounselRequired: 'Review ad-label placement, substantiation files and minor-targeting limits.',
    launchBlockerStatus: 'Yes',
    complianceStatus: 'Required before ad/affiliate revenue switches on; no campaigns exist.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    sourceIds: ['LAW-03', 'LAW-06'],
  },
  {
    id: 'CMP-08',
    domain: 'AI transparency and model governance',
    regimes: 'EU AI Act, UK AI principles, US FTC Section 5, platform terms',
    geographicScope: 'EU/UK/US',
    operationalGuardrail: 'AI-content notices, human review path, evaluation records, hallucination/latency SLOs and provider DPAs.',
    qualifiedCounselRequired: 'Complete risk classification, transparency notice and vendor DPA review before EU launch.',
    launchBlockerStatus: 'Conditional',
    complianceStatus: 'Target assessment only — no EU AI Act compliance claim.',
    evidenceClassification: 'PENDING VALIDATION',
    sourceIds: ['LAW-04'],
  },
  {
    id: 'CMP-09',
    domain: 'Payments, KYC/AML and tax',
    regimes: 'PSD2/PSR, card-network rules, KYC/AML, VAT/GST/sales tax',
    geographicScope: 'Global',
    operationalGuardrail: 'Use regulated Merchant-of-Record/Stripe Connect rails, tokenisation, tax collection and sanctions screening.',
    qualifiedCounselRequired: 'Confirm marketplace-intermediary, money-transmission, payout and tax obligations for each launch country.',
    launchBlockerStatus: 'Yes',
    complianceStatus: 'Required before paid subscriptions or marketplace payouts; no payment account is connected.',
    evidenceClassification: 'PENDING VALIDATION',
    sourceIds: ['LAW-06'],
  },
  {
    id: 'CMP-10',
    domain: 'Consumer protection and subscriptions',
    regimes: 'EU consumer law, UK DMCCA, US FTC negative-option rules and state auto-renew laws',
    geographicScope: 'EU/UK/US',
    operationalGuardrail: 'Clear price, billing period, cancellation, renewal reminder and consent records; no dark-pattern cancellation.',
    qualifiedCounselRequired: 'Review checkout, renewal and cancellation flows before Consumer Pro launch.',
    launchBlockerStatus: 'Yes',
    complianceStatus: 'Required before paid subscriptions; no live checkout exists.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    sourceIds: ['LAW-06'],
  },
  {
    id: 'CMP-11',
    domain: 'Platform and storefront terms',
    regimes: 'Steam, PlayStation, Xbox, Nintendo, Discord, Riot, Epic, mobile-store terms',
    geographicScope: 'Global',
    operationalGuardrail: 'Use public OAuth/APIs only within terms; no scraping or collection of private data; no console OS modification.',
    qualifiedCounselRequired: 'Review each platform developer/API agreement and data-use restriction before integration.',
    launchBlockerStatus: 'Conditional',
    complianceStatus: 'Dependencies only; no platform agreement, certification or partnership is asserted.',
    evidenceClassification: 'PENDING VALIDATION',
    sourceIds: [],
  },
  {
    id: 'CMP-12',
    domain: 'Creator, UGC and music rights',
    regimes: 'Copyright, music synchronisation, personality/publicity and UGC platform terms',
    geographicScope: 'Global',
    operationalGuardrail: 'Creators warrant ownership or licence; clip/audio claims cleared; transparent attribution and takedown process.',
    qualifiedCounselRequired: 'Approve creator terms, music/audio clip policy and UGC complaint workflow before creator marketplace launch.',
    launchBlockerStatus: 'Conditional',
    complianceStatus: 'Required before Creator Economy beta; no creators or marketplace are live.',
    evidenceClassification: 'MANAGEMENT ASSUMPTION',
    sourceIds: ['LAW-05'],
  },
];

export interface LegalRiskRecord {
  id: string;
  category: string;
  description: string;
  probability: LegalRiskProbability;
  financialImpact: 'Low' | 'Medium' | 'High' | 'Severe';
  operationalImpact: 'Low' | 'Medium' | 'High' | 'Severe';
  severity: LegalRiskSeverity;
  mitigation: string;
  owner: string;
  monitoringFrequency: string;
  launchBlocker: LaunchBlockerStatus;
  requiresQualifiedCounsel: boolean;
  relatedComplianceId: string | null;
}

export const LEGAL_RISK_REGISTER: LegalRiskRecord[] = [
  {
    id: 'LGL-01',
    category: 'Privacy',
    description: 'Cross-border player data transfers or consent design fails GDPR/UK requirements or platform terms.',
    probability: 'Medium',
    financialImpact: 'High',
    operationalImpact: 'High',
    severity: 'High',
    mitigation: 'Data minimisation, granular consent, DPIA, regional residency and deletion/export controls before launch.',
    owner: 'Founder / Privacy counsel',
    monitoringFrequency: 'Monthly during build; weekly during launch',
    launchBlocker: 'Yes',
    requiresQualifiedCounsel: true,
    relatedComplianceId: 'CMP-02',
  },
  {
    id: 'LGL-02',
    category: 'Minors',
    description: 'Age-gating or child-data defaults fail COPPA, UK AADC or local requirements; behavioural ads reach minors.',
    probability: 'Medium',
    financialImpact: 'High',
    operationalImpact: 'High',
    severity: 'Critical',
    mitigation: 'High-privacy defaults, separate minor pools, no behavioral ads and verified parental-consent flow.',
    owner: 'Trust & Safety lead',
    monitoringFrequency: 'Monthly; pre-launch review',
    launchBlocker: 'Yes',
    requiresQualifiedCounsel: true,
    relatedComplianceId: 'CMP-03',
  },
  {
    id: 'LGL-03',
    category: 'Copyright / HTML5',
    description: 'Archive title is unlicensed, mis-attributed or exposed to takedown after ad revenue begins.',
    probability: 'High',
    financialImpact: 'Medium',
    operationalImpact: 'High',
    severity: 'High',
    mitigation: 'Written licence per title, provenance badge, rev-share ledger and rapid takedown process before listing.',
    owner: 'Archive content lead',
    monitoringFrequency: 'Every title on ingest; monthly audit',
    launchBlocker: 'Yes',
    requiresQualifiedCounsel: true,
    relatedComplianceId: 'CMP-04',
  },
  {
    id: 'LGL-04',
    category: 'Anti-cheat / Game Sub',
    description: 'Invasive translation or screen-capture hooks trigger anti-cheat bans or publisher terms disputes.',
    probability: 'Medium',
    financialImpact: 'Medium',
    operationalImpact: 'High',
    severity: 'High',
    mitigation: 'Out-of-band APIs, user-uploaded video, official SDKs and zero DLL injection in Phases 1–2.',
    owner: 'Product/AI engineering lead',
    monitoringFrequency: 'Per release; monthly legal check',
    launchBlocker: 'Conditional',
    requiresQualifiedCounsel: true,
    relatedComplianceId: 'CMP-05',
  },
  {
    id: 'LGL-05',
    category: 'Arena / Gaming law',
    description: 'Paid-entry or cash-prize Arena is reclassified as regulated gaming or sweepstakes without a licence.',
    probability: 'Medium',
    financialImpact: 'High',
    operationalImpact: 'High',
    severity: 'High',
    mitigation: 'Keep base Arena free-entry; defer paid-entry until jurisdiction-specific legal opinion and licensing gate.',
    owner: 'General counsel / Arena lead',
    monitoringFrequency: 'Quarterly before paid-entry; per jurisdiction',
    launchBlocker: 'No',
    requiresQualifiedCounsel: true,
    relatedComplianceId: 'CMP-06',
  },
  {
    id: 'LGL-06',
    category: 'Advertising disclosure',
    description: 'Sponsored or affiliate placement is not clearly labelled, or endorsement claims are unsubstantiated.',
    probability: 'Medium',
    financialImpact: 'Medium',
    operationalImpact: 'Medium',
    severity: 'Medium',
    mitigation: 'Mandatory label in UI, editorial separation, written disclosure and substantiation file per campaign.',
    owner: 'Growth lead',
    monitoringFrequency: 'Every campaign; monthly audit',
    launchBlocker: 'Yes',
    requiresQualifiedCounsel: true,
    relatedComplianceId: 'CMP-07',
  },
  {
    id: 'LGL-07',
    category: 'AI governance',
    description: 'AI advice hallucination, undisclosed AI interaction or model-provider data use fails EU AI Act or consumer-law expectations.',
    probability: 'Medium',
    financialImpact: 'Medium',
    operationalImpact: 'High',
    severity: 'High',
    mitigation: 'Evaluation gates, citations, human-review path, AI notice, vendor DPAs and incident rollback.',
    owner: 'AI governance lead',
    monitoringFrequency: 'Weekly during beta; monthly thereafter',
    launchBlocker: 'Conditional',
    requiresQualifiedCounsel: true,
    relatedComplianceId: 'CMP-08',
  },
  {
    id: 'LGL-08',
    category: 'Payments / KYC',
    description: 'Creator payouts or marketplace transactions trigger unlicensed money transmission, KYC/AML or tax-collection obligations.',
    probability: 'Medium',
    financialImpact: 'High',
    operationalImpact: 'High',
    severity: 'High',
    mitigation: 'Use regulated Merchant-of-Record rails, tax forms, sanctions screening and no stored card data.',
    owner: 'Finance lead / CFO',
    monitoringFrequency: 'Monthly; per new country',
    launchBlocker: 'Yes',
    requiresQualifiedCounsel: true,
    relatedComplianceId: 'CMP-09',
  },
  {
    id: 'LGL-09',
    category: 'Consumer subscriptions',
    description: 'Auto-renewal, cancellation, trial or pricing display fails consumer-protection or negative-option rules.',
    probability: 'Medium',
    financialImpact: 'Medium',
    operationalImpact: 'Medium',
    severity: 'Medium',
    mitigation: 'Clear renewal terms, cancellation path, consent records and regional review before Pro checkout.',
    owner: 'Product lead',
    monitoringFrequency: 'Pre-launch; monthly complaint review',
    launchBlocker: 'Yes',
    requiresQualifiedCounsel: true,
    relatedComplianceId: 'CMP-10',
  },
  {
    id: 'LGL-10',
    category: 'Platform dependency',
    description: 'Platform API, storefront or publisher terms change, limit data access or block companion functionality.',
    probability: 'High',
    financialImpact: 'Medium',
    operationalImpact: 'High',
    severity: 'High',
    mitigation: 'OAuth/public APIs, multi-platform adapters, graceful degradation and legal review of every term.',
    owner: 'Platform partnerships lead',
    monitoringFrequency: 'Monthly; per platform release',
    launchBlocker: 'Conditional',
    requiresQualifiedCounsel: true,
    relatedComplianceId: 'CMP-11',
  },
  {
    id: 'LGL-11',
    category: 'Creator / UGC rights',
    description: 'Creators upload clips, music or guides without adequate rights, creating takedown and compensation disputes.',
    probability: 'Medium',
    financialImpact: 'Medium',
    operationalImpact: 'Medium',
    severity: 'Medium',
    mitigation: 'Creator warranties, licence terms, attribution, takedown process and music/audio review before marketplace launch.',
    owner: 'Creator ecosystem lead',
    monitoringFrequency: 'Every upload challenge; monthly audit',
    launchBlocker: 'Conditional',
    requiresQualifiedCounsel: true,
    relatedComplianceId: 'CMP-12',
  },
  {
    id: 'LGL-12',
    category: 'Corporate / financing',
    description: 'Unverified incorporation, IP ownership or contractor agreements create diligence blockers for future investors.',
    probability: 'High',
    financialImpact: 'High',
    operationalImpact: 'Medium',
    severity: 'High',
    mitigation: 'Close MIR-001 through MIR-009; clean IP assignments, cap table, contractor terms and data-room evidence before Seed closing.',
    owner: 'Founder / external corporate counsel',
    monitoringFrequency: 'Monthly until Seed close',
    launchBlocker: 'Yes',
    requiresQualifiedCounsel: true,
    relatedComplianceId: 'CMP-01',
  },
];

export interface LicensingDependency {
  id: string;
  dependency: string;
  purpose: string;
  status: 'Not Connected' | 'Not Signed' | 'Planned' | 'Pending Validation';
  owner: string;
  launchGate: string;
}

export const LICENSING_DEPENDENCIES: LicensingDependency[] = [
  { id: 'LIC-01', dependency: 'Game publisher/developer HTML5 licence', purpose: 'Archive instant-play titles and ad rev-share', status: 'Not Signed', owner: 'Archive content lead', launchGate: 'Written licence per title before listing.' },
  { id: 'LIC-02', dependency: 'Platform APIs and OAuth terms', purpose: 'Library, match and public profile linking', status: 'Not Connected', owner: 'Platform partnerships lead', launchGate: 'Compliant API/OAuth approval and rate-limit plan.' },
  { id: 'LIC-03', dependency: 'LLM/model provider DPAs', purpose: 'Personal AI, Coach, Game Sub inference and data processing', status: 'Planned', owner: 'AI governance lead', launchGate: 'Subprocessor list, DPA, region and retention review.' },
  { id: 'LIC-04', dependency: 'Merchant-of-Record / Stripe Connect', purpose: 'Subscription billing, tax and creator payouts', status: 'Planned', owner: 'Finance lead', launchGate: 'KYC/AML onboarding, tax setup and payout dry run.' },
  { id: 'LIC-05', dependency: 'Game localisation and accessibility rights', purpose: 'Game Sub translation/subtitles and accessibility captions', status: 'Pending Validation', owner: 'Game Sub lead', launchGate: 'Content terms and non-invasive integration review.' },
  { id: 'LIC-06', dependency: 'Creator content, music and sponsorship disclosure', purpose: 'Creator Economy, guide attribution and brand Quests', status: 'Planned', owner: 'Creator lead', launchGate: 'Creator terms, music policy and FTC/DSA disclosure review.' },
  { id: 'LIC-07', dependency: 'Console platform data use approval', purpose: 'Console Intelligence companion', status: 'Pending Validation', owner: 'Console lead', launchGate: 'Confirm public data rights and no OS modification.' },
];

export const DATA_GOVERNANCE_POLICY = {
  version: '1.0',
  status: 'PLANNED — not certified',
  principles: [
    'Explicit granular consent for each linked storefront, platform or telemetry stream.',
    'Data minimisation: no raw personal data resale; B2B receives k-anonymised, differentially private cohorts (k ≥ 50 target).',
    'Regional data residency partitioning across EU/UK/US/APAC where required.',
    'One-click export and deletion; cryptographic erasure on account deletion; OAuth token revocation.',
    'Role-based access and tenant isolation between consumer PII and B2B analytics.',
    'Retention schedule: active preference graph retained while active; deletion completed within 30 days of request.',
    'Age-appropriate defaults for minors under 18; no behavioural advertising to minors by default.',
    'Audit log for administrative access, data exports and model-training use.',
  ],
  openItems: [
    'Complete DPIA and transfer-impact assessments.',
    'Sign DPAs with every subprocessor.',
    'Verify deletion propagation across caches, backups and model-provider logs.',
    'Obtain qualified counsel opinion on minor-age assurance and data residency.',
  ],
} as const;

export const SECURITY_PRIVACY_REQUIREMENTS = [
  'OAuth2/OIDC with short-lived tokens; no password storage or scraping of private account data.',
  'AES-256 at rest, TLS 1.3 in transit and hardware KMS envelope encryption for restricted tokens.',
  'RBAC, least privilege and separate tenant boundaries between consumer and B2B stores.',
  'CSP sandbox for HTML5 Archive and Content Security Policy headers for all surfaces.',
  'Rate limiting, WAF, anomaly alerts and audit logging for APIs.',
  'Vulnerability management: dependency scanning, external penetration test and bug-bounty path.',
  'Documented 72-hour GDPR breach-notification workflow.',
  'SOC 2 Type I target 2028 Q3 and Type II target 2029 Q3; ISO 27001 not claimed.',
  'No production compliance certification is asserted; legal and security validation is pending.',
] as const;

export interface ExpansionRisk {
  region: string;
  legalRisk: string;
  licensingDependency: string;
  recommendation: string;
  launchBlocker: LaunchBlockerStatus;
  evidenceClassification: LegalEvidenceClassification;
}

export const INTERNATIONAL_EXPANSION_RISKS: ExpansionRisk[] = [
  {
    region: 'North America',
    legalRisk: 'State privacy laws, COPPA, FTC endorsement/negative-option rules and state skill-contest variation.',
    licensingDependency: 'Platform terms, COPPA parental consent and ad-disclosure process.',
    recommendation: 'Launch English-first subject to minors, privacy and ad-disclosure gates; obtain US counsel before paid subscriptions.',
    launchBlocker: 'Conditional',
    evidenceClassification: 'PENDING VALIDATION',
  },
  {
    region: 'UK / EU5',
    legalRisk: 'GDPR/UK GDPR, UK AADC, EU AI Act, DSA, consumer and copyright rules.',
    licensingDependency: 'DPAs, residency, age assurance and AI transparency assessment.',
    recommendation: 'No EU/UK launch claim until DPIA, AI Act classification and child-safety review are signed off.',
    launchBlocker: 'Yes',
    evidenceClassification: 'PENDING VALIDATION',
  },
  {
    region: 'LATAM',
    legalRisk: 'LGPD, local consumer/payment rules, tax and Spanish/Portuguese disclosure.',
    licensingDependency: 'Local payment methods, tax and Merchant-of-Record coverage.',
    recommendation: 'Enter after EU/UK practices are stable; localise legal notices and use PPP billing.',
    launchBlocker: 'Conditional',
    evidenceClassification: 'PENDING VALIDATION',
  },
  {
    region: 'Asia-Pacific ex-China',
    legalRisk: 'APPI, PDPA, privacy and payment rules, anti-cheat/platform terms and local age rules.',
    licensingDependency: 'Regional billing, localisation and platform API terms.',
    recommendation: 'Enter through Game Sub/HTML5 and regional partners after local counsel review.',
    launchBlocker: 'Conditional',
    evidenceClassification: 'PENDING VALIDATION',
  },
  {
    region: 'China',
    legalRisk: 'Licensing, data localisation, content approval, gaming rules and separate platform ecosystem.',
    licensingDependency: 'Domestic publishing/licensing partner and local data infrastructure.',
    recommendation: 'Exclude from Y1–Y5 Base Case; pursue B2B licensing only after local partner/legal clearance.',
    launchBlocker: 'Conditional',
    evidenceClassification: 'PENDING VALIDATION',
  },
  {
    region: 'MENA',
    legalRisk: 'Arabic localisation, payment/tax, contest and data rules across differing jurisdictions.',
    licensingDependency: 'Local payment, localisation and sponsor/partner agreements.',
    recommendation: 'Phase 3–4 entry through UAE/Saudi partners after legal and localisation quality review.',
    launchBlocker: 'Conditional',
    evidenceClassification: 'PENDING VALIDATION',
  },
];

export const LEGAL_CONCLUSION =
  'This is a planning and risk register, not legal advice or a compliance certification. AIGAMERIA must obtain qualified local counsel before launch, paid subscriptions, ad monetisation, creator payouts, paid-entry Arena or any enterprise data deal.';
