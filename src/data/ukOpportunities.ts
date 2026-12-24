import {
  ECONOMIC_IMPACT_EVIDENCE,
  getEconomicImpactSummary,
} from './economicImpactEvidence';
import { MISSING_INFORMATION_REGISTER, REFERENCES } from './registers';
import { STARTUP_VISA_PROFILES } from './startupVisaProfiles';
import { runAllScenarios } from '../model/financialModel';

export const UK_VERIFICATION_DATE = '2026-12-24';
export const UK_MILESTONE3_BASELINE = '1768bc0';

export type UkOpportunityCategory =
  | 'Founder visa pathway'
  | 'Alternative immigration pathway'
  | 'Closed pathway'
  | 'Approved endorsing body'
  | 'Government programme'
  | 'University incubator'
  | 'Accelerator'
  | 'Talent investor'
  | 'Games / technology support programme';

export type UkEligibilityStatus =
  | 'Eligible'
  | 'Potentially Eligible'
  | 'Not Eligible'
  | 'Insufficient Information';

export type UkPriority = 'Highest' | 'High' | 'Medium' | 'Reference — excluded';

export interface UkOpportunity {
  id: string;
  country: 'United Kingdom';
  organizationName: string;
  officialWebsite: string;
  programName: string;
  category: UkOpportunityCategory;
  immigrationPathway: string;
  endorsementAuthority: string;
  eligibilityRequirements: string[];
  acceptedStartupStages: string[];
  requiredDocuments: string[];
  applicationPortal: string;
  officialContactEmail: string | null;
  officialContactUrl: string;
  officialContactPhone?: string;
  applicationFees: string[];
  equityRequirements: string;
  fundingOpportunities: string;
  applicationDeadlines: string;
  expectedResponseTimes: string;
  currentApplicationStatus: string;
  lastVerificationDate: string;
  officialSourceUrls: string[];
  missingFields: string[];
  verificationNotes: string;
  priority: UkPriority;
  outreachFocus: string;
}

export interface UkLegacyEndorsingBody {
  id: string;
  name: string;
  status: 'Legacy — existing endorsees only';
  sourceUrl: string;
  note: string;
}

export interface UkEligibilityAssessment {
  eligibility: UkEligibilityStatus;
  rationale: string;
  missingDocuments: string[];
  requiredBusinessChanges: string[];
  financialRequirements: string[];
  innovationRequirements: string[];
  founderRequirements: string[];
  endorsementRequirements: string[];
  estimatedApplicationCost: string;
  nextAction: string;
  evidenceAvailable: string[];
  evidenceMissing: string[];
}

export interface UkOutreachDraft {
  opportunityId: string;
  to: string;
  channel: string;
  subject: string;
  body: string;
  status: 'EMAIL_PREPARED';
  preparedAt: string;
  sentAt: null;
  deliveryConfirmed: false;
  replyReceived: false;
  recipientVerified: boolean;
  recipientVerificationNote: string;
  attachments: string[];
  followUpAfterDays: number;
  followUpSchedule: string;
  replyClassificationRules: string[];
  contactHistory: string[];
  personalizationBasis: string[];
  safetyNote: string;
}

export interface UkMissingChecklistItem {
  id: string;
  requirement: string;
  appliesTo: string;
  status: 'Missing — not supplied';
  evidenceNeeded: string;
}

export interface UkEmailIntegrationRequirement {
  id: string;
  requirement: string;
  why: string;
  currentStatus: string;
}

export interface UkDossierArtifact {
  id: string;
  label: string;
  status: string;
  evidenceNote: string;
}

export const AIGAMERIA_DOSSIER_ARTIFACTS: UkDossierArtifact[] = [
  {
    id: 'M3-HTML',
    label: '22-chapter standalone offline HTML dossier',
    status: 'Approved Milestone 3 artifact',
    evidenceNote: 'Contains all 22 chapters, 6 visa profiles, 30 economic evidence items across 12 categories, financial chart/tables, references and evidence index.',
  },
  {
    id: 'M3-BP',
    label: 'Complete business plan and executive summary',
    status: 'Approved Milestone 3 artifact',
    evidenceNote: '22 submission chapters derived from 48 source chapters; evidence labels preserved; projections remain labeled.',
  },
  {
    id: 'M3-VISA',
    label: 'Six official-source visa profiles',
    status: 'Approved Milestone 3 artifact',
    evidenceNote: 'UK, Canada, Netherlands, Spain, US and Australia; the UK Innovator Founder profile is the primary UK route.',
  },
  {
    id: 'M3-FIN',
    label: 'Financial model 2027–2037 and interactive scenario panel',
    status: 'Approved Milestone 3 artifact',
    evidenceNote: 'Base Case 2031 recognized revenue and 2037 projections; projections are not actual results; USD preserved separately from GBP.',
  },
  {
    id: 'M3-ECON',
    label: 'Economic Impact Evidence Register (30 items, 12 categories)',
    status: 'Approved Milestone 3 artifact',
    evidenceNote: 'Actual verified AIGAMERIA economic contribution is currently zero; missing evidence is explicitly identified.',
  },
  {
    id: 'M3-PDF-1',
    label: 'Full Business Plan PDF',
    status: 'Approved Milestone 3 PDF',
    evidenceNote: 'Generated from the same submission chapters.',
  },
  {
    id: 'M3-PDF-2',
    label: 'Executive Summary PDF',
    status: 'Approved Milestone 3 PDF',
    evidenceNote: 'Submission brief with financial reconciliation and £250,000 proposition.',
  },
  {
    id: 'M3-PDF-3',
    label: 'Six country-specific Visa Annex PDFs',
    status: 'Approved Milestone 3 PDFs',
    evidenceNote: 'Official-source profiles with fees, processing times, required evidence, missing requirements and disclaimers.',
  },
  {
    id: 'M3-PDF-4',
    label: 'Evidence & References Index PDF',
    status: 'Approved Milestone 3 PDF',
    evidenceNote: 'References, evidence register, missing information and economic sources.',
  },
  {
    id: 'M3-PDF-5',
    label: 'Economic Impact Evidence Register PDF',
    status: 'Approved Milestone 3 PDF',
    evidenceNote: 'All 30 evidence records and traceability.',
  },
  {
    id: 'M3-PACKAGE',
    label: 'Offline submission package (HTML, 10 PDFs, evidence index, manifest, checksums, README)',
    status: 'Approved Milestone 3 artifact',
    evidenceNote: 'Deterministic ZIP with SHA-256 manifest; opens without network.',
  },
  {
    id: 'M3-INDEX',
    label: 'Evidence index and references',
    status: 'Approved Milestone 3 artifact',
    evidenceNote: `${REFERENCES.length} references, ${ECONOMIC_IMPACT_EVIDENCE.length} economic evidence items, ${MISSING_INFORMATION_REGISTER.length} missing-information entries.`,
  },
  {
    id: 'M3-MISSING',
    label: 'Missing-information register',
    status: 'Approved Milestone 3 artifact',
    evidenceNote: 'Founder, corporate, financial, technical, traction, team, commercial and regulatory evidence gaps explicitly listed.',
  },
];

const REPO_URL = 'https://github.com/Aigameria/Aigameria-Business-';

export const UK_OPPORTUNITIES: UkOpportunity[] = [
  {
    id: 'uk-innovator-founder-visa',
    country: 'United Kingdom',
    organizationName: 'UK Visas and Immigration / Home Office',
    officialWebsite: 'https://www.gov.uk/innovator-founder-visa',
    programName: 'Innovator Founder visa',
    category: 'Founder visa pathway',
    immigrationPathway:
      'Innovator Founder visa — 3-year initial stay; extension with a new endorsement; settlement may be possible after 3 years.',
    endorsementAuthority:
      'Approved endorsing body from the official GOV.UK Innovator Founder and Scale-up endorsing bodies list.',
    eligibilityRequirements: [
      'Applicant must be at least 18.',
      'Business or business idea must be new, innovative, viable with growth potential, and scalable with evidence of planning for job creation and national/international markets.',
      'Endorsement from an approved endorsing body is required.',
      'English language requirement usually B2 or an accepted qualification/exemption.',
      'Maintenance funds of at least £1,270 held for 28 consecutive days where required.',
      'For a new business, prove to the endorsing body that funding is sufficient and traceable; no universal minimum investment amount is stated on the official overview.',
    ],
    acceptedStartupStages: [
      'New business or business idea not yet trading in the UK.',
      'Same business as a previous Innovator/Start-up endorsement (extension).',
      'Settlement after 3 years if requirements are met.',
    ],
    requiredDocuments: [
      'Online visa application and identity/travel document.',
      'Endorsement letter from an approved endorsing body.',
      'Evidence of English language or exemption.',
      'Personal savings/maintenance evidence (£1,270 for 28 consecutive days where required).',
      'Funding-source evidence required by the endorsing body.',
      'Documents requested by the endorsing body at assessment.',
    ],
    applicationPortal: 'https://www.gov.uk/innovator-founder-visa/apply-from-outside-the-uk',
    officialContactEmail: null,
    officialContactUrl: 'https://www.gov.uk/contact-ukvi-inside-outside-uk',
    applicationFees: [
      '£1,357 per person applying outside the UK.',
      '£1,693 per person applying to extend or switch inside the UK.',
      '£1,000 endorsement fee paid to the endorsing body.',
      '£500 per mandatory contact-point meeting; at least two meetings are required.',
      'Healthcare surcharge applies separately.',
    ],
    equityRequirements: 'No equity requirement; no universal minimum investment amount on the official overview.',
    fundingOpportunities: 'No government funding is provided by the visa itself; funding must be evidenced to the endorsing body.',
    applicationDeadlines: 'Rolling online applications once endorsement is obtained; no published visa deadline.',
    expectedResponseTimes: 'Usually 3 weeks outside the UK or 8 weeks inside the UK after online application, identity and documents.',
    currentApplicationStatus: 'Active — online applications accepted; endorsement must be obtained first.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://www.gov.uk/innovator-founder-visa',
      'https://www.gov.uk/innovator-founder-visa/eligibility',
      'https://www.gov.uk/innovator-founder-visa/knowledge-of-english',
      'https://www.gov.uk/government/publications/endorsing-bodies-innovator-founder-and-scale-up-visas',
      'https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-innovator-founder',
    ],
    missingFields: ['Official visa overview does not publish a direct contact email; use the GOV.UK UKVI contact page.'],
    verificationNotes:
      'Official GOV.UK overview and eligibility pages verified; no Start-up visa is treated as available. Visa fees (£1,357 outside UK; £1,693 extend/switch), £1,000 endorsement fee and £500 per mandatory contact-point meeting revalidated 24 December 2026; healthcare surcharge is additional.',
    priority: 'Highest',
    outreachFocus:
      'Innovator Founder visa eligibility, endorsement sequencing, maintenance/funding evidence and English requirement.',
  },
  {
    id: 'uk-global-talent-digital-technology',
    country: 'United Kingdom',
    organizationName: 'UK Visas and Immigration / Home Office',
    officialWebsite: 'https://www.gov.uk/global-talent-digital-technology',
    programName: 'Global Talent visa — digital technology endorsement',
    category: 'Alternative immigration pathway',
    immigrationPathway:
      'Global Talent visa for leaders or potential leaders in digital technology; up to 5 years per grant; extension possible; settlement after 3 years as a leader or 5 years as a potential leader.',
    endorsementAuthority: 'Tech Nation, as stated on the official GOV.UK digital technology guide, or an eligible prestigious prize.',
    eligibilityRequirements: [
      'Leader or potential leader in digital technology, including gaming, artificial intelligence, fintech or cyber security.',
      'Endorsement application required unless the applicant has won an eligible prestigious prize.',
      'At least 18 years old.',
      'No job offer, English language or minimum salary requirement stated on the digital technology guide.',
    ],
    acceptedStartupStages: [
      'Established leader or potential leader in digital technology; not a startup-specific route.',
    ],
    requiredDocuments: [
      'Global Talent endorsement application and evidence of leadership in digital technology; or eligible prize evidence.',
      'Identity/travel document and visa application.',
      'Documents requested in the official GOV.UK Global Talent guide.',
    ],
    applicationPortal: 'https://www.gov.uk/global-talent/apply-from-outside-the-uk',
    officialContactEmail: null,
    officialContactUrl: 'https://www.gov.uk/contact-ukvi-inside-outside-uk',
    applicationFees: [
      '£766 total for the visa application.',
      'If applying by endorsement: £561 for endorsement and £205 for the visa.',
      'Healthcare surcharge usually £1,035 per year per person.',
    ],
    equityRequirements: 'No equity requirement; not a startup investment route.',
    fundingOpportunities: 'No funding is provided by the visa; it is a talent-based immigration route.',
    applicationDeadlines: 'Rolling applications; visa can be applied for from 3 months before travel; endorsement usually 5 to 8 weeks.',
    expectedResponseTimes: 'Endorsement usually 5 to 8 weeks; visa usually 3 weeks outside the UK or 8 weeks inside the UK.',
    currentApplicationStatus: 'Active — alternative route, not startup-specific.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://www.gov.uk/global-talent-digital-technology',
      'https://www.gov.uk/global-talent',
      'https://www.gov.uk/government/publications/global-talent-endorsing-bodies',
    ],
    missingFields: ['Official guide does not publish a direct contact email; use the GOV.UK UKVI contact page.'],
    verificationNotes:
      'Official GOV.UK digital technology and overview pages verified. It is an alternative talent route, not a substitute for an Innovator Founder endorsement.',
    priority: 'High',
    outreachFocus:
      'Whether the founder profile can evidence leader/potential-leader status in gaming/AI and how the Tech Nation endorsement process works.',
  },
  {
    id: 'uk-high-potential-individual-visa',
    country: 'United Kingdom',
    organizationName: 'UK Visas and Immigration / Home Office',
    officialWebsite: 'https://www.gov.uk/high-potential-individual-visa',
    programName: 'High Potential Individual (HPI) visa',
    category: 'Alternative immigration pathway',
    immigrationPathway:
      'HPI visa — 2 years (3 years with a PhD/doctoral qualification); self-employment permitted; cannot be extended; does not count toward settlement.',
    endorsementAuthority: 'No endorsement; requires a qualification from an eligible university awarded in the last 5 years.',
    eligibilityRequirements: [
      'Awarded a qualification by an eligible university in the last 5 years.',
      'Yearly application limit runs from 1 November to 31 October.',
      'Meet identity, personal savings and Healthcare Surcharge requirements.',
    ],
    acceptedStartupStages: ['Graduate founder with an eligible university qualification; not a startup-specific route.'],
    requiredDocuments: [
      'Ecctis qualification validation.',
      'Passport/identity and online application.',
      'Personal savings evidence of at least £1,270 for 28 days where required.',
    ],
    applicationPortal: 'https://www.gov.uk/high-potential-individual-visa/apply-from-outside-the-uk',
    officialContactEmail: null,
    officialContactUrl: 'https://www.gov.uk/contact-ukvi-inside-outside-uk',
    applicationFees: [
      '£252 Ecctis qualification check (including VAT).',
      '£880 application fee.',
      'Healthcare surcharge usually £1,035 per year (e.g. £2,070 for 2 years or £3,105 for 3 years).',
      'At least £1,270 personal savings available for 28 days where required.',
    ],
    equityRequirements: 'No equity requirement; self-employment is permitted.',
    fundingOpportunities: 'No funding is provided by the visa.',
    applicationDeadlines: 'Yearly application limit between 1 November and 31 October; apply after eligible qualification and within 5 years of award.',
    expectedResponseTimes: 'Usually 3 weeks outside the UK or 8 weeks inside the UK.',
    currentApplicationStatus: 'Active — alternative route, not a founder/startup visa.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://www.gov.uk/high-potential-individual-visa',
      'https://www.gov.uk/high-potential-individual-visa/how-much-it-costs',
      'https://www.gov.uk/high-potential-individual-visa/eligibility',
    ],
    missingFields: ['Founder education/university award details are missing from the AIGAMERIA dossier; contact email is on GOV.UK contact page.'],
    verificationNotes:
      'Official GOV.UK overview and cost pages verified. AIGAMERIA eligibility depends entirely on the founder’s degree and eligible-university status, which are not supplied.',
    priority: 'Medium',
    outreachFocus: 'Qualification eligibility and whether an HPI holder can build a UK startup while preparing an Innovator Founder application.',
  },
  {
    id: 'uk-skilled-worker-visa',
    country: 'United Kingdom',
    organizationName: 'UK Visas and Immigration / Home Office',
    officialWebsite: 'https://www.gov.uk/skilled-worker-visa',
    programName: 'Skilled Worker visa',
    category: 'Alternative immigration pathway',
    immigrationPathway:
      'Skilled Worker visa — sponsored employment with an approved UK employer; up to 5 years; extension possible; settlement after 5 years if requirements are met.',
    endorsementAuthority: 'Approved UK employer sponsor licence and Certificate of Sponsorship.',
    eligibilityRequirements: [
      'Work for a UK employer approved by the Home Office.',
      'Have a Certificate of Sponsorship for an eligible occupation.',
      'Meet the minimum salary and English language requirements.',
    ],
    acceptedStartupStages: ['Sponsored employment; not a founder or startup visa.'],
    requiredDocuments: [
      'Certificate of Sponsorship and identity/travel document.',
      'English language evidence.',
      'Personal savings evidence where required.',
    ],
    applicationPortal: 'https://www.gov.uk/skilled-worker-visa/apply-from-outside-the-uk',
    officialContactEmail: null,
    officialContactUrl: 'https://www.gov.uk/contact-ukvi-inside-outside-uk',
    applicationFees: ['Application fee, healthcare surcharge and personal savings depend on the role and duration; see official GOV.UK cost page.'],
    equityRequirements: 'No equity requirement; not a founder route.',
    fundingOpportunities: 'No funding is provided by the visa.',
    applicationDeadlines: 'Apply up to 3 months before the employment start date stated on the Certificate of Sponsorship.',
    expectedResponseTimes: 'Usually 3 weeks outside the UK or 8 weeks inside the UK.',
    currentApplicationStatus: 'Active — alternative sponsored-employment route, not a founder route.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://www.gov.uk/skilled-worker-visa',
      'https://www.gov.uk/skilled-worker-visa/your-job',
      'https://www.gov.uk/skilled-worker-visa/how-much-it-costs',
    ],
    missingFields: ['No UK sponsor or job offer is in the AIGAMERIA dossier; contact email is on GOV.UK contact page.'],
    verificationNotes:
      'Official GOV.UK overview verified. Included only as an alternative route; it does not provide founder/endorsement status.',
    priority: 'Medium',
    outreachFocus: 'Whether a UK incorporated AIGAMERIA entity could sponsor a founder role after incorporation.',
  },
  {
    id: 'uk-start-up-visa-closed',
    country: 'United Kingdom',
    organizationName: 'UK Visas and Immigration / Home Office',
    officialWebsite: 'https://www.gov.uk/start-up-visa',
    programName: 'Start-up visa (closed to new applicants)',
    category: 'Closed pathway',
    immigrationPathway: 'Start-up visa — closed to new applicants; existing holders may apply for dependants or switch to Innovator Founder if eligible.',
    endorsementAuthority: 'Legacy endorsing bodies only for existing Start-up visa holders; no new Start-up visa endorsements.',
    eligibilityRequirements: [
      'No longer open to new applicants.',
      'Existing Start-up visa holders may be able to switch to Innovator Founder when their visa is ending.',
    ],
    acceptedStartupStages: ['Existing Start-up visa holders only.'],
    requiredDocuments: ['Existing Start-up visa evidence and any dependant/switch documents requested by GOV.UK.'],
    applicationPortal: 'https://www.gov.uk/start-up-visa',
    officialContactEmail: null,
    officialContactUrl: 'https://www.gov.uk/contact-ukvi-inside-outside-uk',
    applicationFees: ['No new application fee schedule is relevant because the route is closed to new applicants.'],
    equityRequirements: 'Not applicable to new applicants.',
    fundingOpportunities: 'Not applicable to new applicants.',
    applicationDeadlines: 'Closed to new applicants.',
    expectedResponseTimes: 'Not applicable to new applicants.',
    currentApplicationStatus: 'Closed — explicitly excluded as an available application route.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: ['https://www.gov.uk/start-up-visa'],
    missingFields: [
      'No new-applicant route; retained in the database only to prevent misclassification.',
      'Direct contact email is published only on the GOV.UK UKVI contact page; no email is stated on the Start-up visa page.',
    ],
    verificationNotes:
      'Official GOV.UK Start-up visa page states: "You can no longer apply for a Start-up visa." Do not treat as an available route.',
    priority: 'Reference — excluded',
    outreachFocus: 'Reference only — do not include in new outreach as an available route.',
  },
  {
    id: 'ukes',
    country: 'United Kingdom',
    organizationName: 'UK Endorsing Services (UKES)',
    officialWebsite: 'https://www.ukesapp.co.uk/',
    programName: 'UKES Innovator Founder endorsement',
    category: 'Approved endorsing body',
    immigrationPathway:
      'Home Office-approved Innovator Founder endorsement for new business, same-business extension, and settlement; also Scale-up endorsement.',
    endorsementAuthority: 'UK Endorsing Services — listed as a Business Endorsing Body on the official GOV.UK list updated 7 August 2026.',
    eligibilityRequirements: [
      'Innovative, viable and scalable business proposal.',
      'Innovation driven internally, with clear USP, barriers to entry, IP protection strategy, Technology Readiness Level (TRL) and R&D evidence.',
      'Founder skills/experience demonstrated in CV and business plan.',
      'Business plan must include an index with page numbers and not exceed 100 pages.',
    ],
    acceptedStartupStages: ['New business', 'Same business as previous endorsement', 'Settlement in the UK'],
    requiredDocuments: [
      'Complete Business Plan (maximum 100 pages, with index and page numbers).',
      'Up-to-date CV.',
      '3-year financial forecasts including P&L, Balance Sheet and Cashflow.',
      'Identity documents: passport, second ID, selfie with passport, proof of address not older than 3 months.',
      'Any additional due-diligence documents requested in the portal.',
    ],
    applicationPortal: 'https://ukes.powerappsportals.com/',
    officialContactEmail: 'info@ukesapp.co.uk',
    officialContactUrl: 'https://www.ukesapp.co.uk/contact-us',
    applicationFees: [
      'Home Office endorsement fee: £1,000 paid directly to the endorsing body.',
      'UKES assessment fee: amount not published on the captured How to Apply page; verify in the portal.',
      'Home Office contact-point meetings: £500 per meeting, at least two required.',
    ],
    equityRequirements: 'No equity requirement; UKES is an endorsing body, not an investor.',
    fundingOpportunities: 'No direct funding stated on the captured UKES pages; application requires funding/forecast evidence.',
    applicationDeadlines: 'Rolling applications through the UKES portal; no published cohort deadline.',
    expectedResponseTimes: 'Not published on captured UKES pages; assessment includes document, business-plan, shadow-review and interview stages.',
    currentApplicationStatus: 'Active — listed on official GOV.UK endorsing-body list updated 7 August 2026.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://www.ukesapp.co.uk/',
      'https://www.ukesapp.co.uk/how-to-apply',
      'https://www.ukesapp.co.uk/contact-us',
      'https://www.gov.uk/government/publications/endorsing-bodies-innovator-founder-and-scale-up-visas/innovator-founder-and-scale-up-visas-endorsing-bodies',
    ],
    missingFields: [
      'UKES assessment fee amount not published on captured page.',
      'Expected assessment response time not published on captured page.',
    ],
    verificationNotes:
      'Official GOV.UK list confirms UKES as a Business Endorsing Body (list last updated 7 August 2026); official UKES pages confirm contact email, criteria, documents, portal and the 100-page indexed plan limit. Revalidated 24 December 2026; assessment fee and response time remain unpublished on the captured page.',
    priority: 'Highest',
    outreachFocus:
      'UKES assessment criteria, TRL/R&D/IP expectations, 100-page plan format, fee amount, timeline and whether a pre-launch international founder can apply remotely.',
  },
  {
    id: 'innovator-international',
    country: 'United Kingdom',
    organizationName: 'Innovator International',
    officialWebsite: 'https://www.innovatorinternational.com/',
    programName: 'Innovator International Innovator Founder endorsement and UK Growth Accelerator',
    category: 'Approved endorsing body',
    immigrationPathway:
      'Home Office-approved Innovator Founder and Scale-up endorsement; successful applicants join the Innovator International UK Growth Accelerator community.',
    endorsementAuthority:
      'Innovator International (Geminus Innovation Ltd) — listed as a Business Endorsing Body on the official GOV.UK list updated 7 August 2026.',
    eligibilityRequirements: [
      'Innovative, viable and scalable business proposition with clear USP and barriers to entry.',
      'Innovation core to the business and primarily delivered internally.',
      'Founder has or is developing the necessary skills, experience and market awareness.',
      'Sufficient financial resources to fund the business and achieve its goals; projections based on credible research.',
    ],
    acceptedStartupStages: ['New business', 'Same business extension', 'Settlement/extension', 'Scale-up (separate route)'],
    requiredDocuments: [
      'Online application form and documents listed in the Innovator Founder Application Pack.',
      'Business plan and financial plan.',
      'Evidence supporting innovation, viability and scalability.',
      'Payment of assessment fee before formal assessment.',
    ],
    applicationPortal: 'https://www.innovatorinternational.com/apply-online/',
    officialContactEmail: 'info@innovatorinternational.com',
    officialContactUrl: 'https://www.innovatorinternational.com/contact-us/',
    officialContactPhone: '+44 (0)1772 440777',
    applicationFees: [
      'Assessment fee: £1,000 plus VAT where applicable.',
      'Monitoring fee after 12 months: £1,000 plus VAT where applicable.',
      'Final assessment fee for ILR or same-business extension: £1,000 plus VAT where applicable.',
      'Home Office endorsement fee is included within the stated assessment structure; verify VAT and current invoice before paying.',
    ],
    equityRequirements: 'No equity requirement; UK Growth Accelerator support is part of the endorsement community.',
    fundingOpportunities:
      'Business support and investment support services are offered; no guaranteed funding. Successful applicants join the UK Growth Accelerator community.',
    applicationDeadlines: 'Rolling online applications; no published cohort deadline.',
    expectedResponseTimes: 'Average about 4 weeks from first contact to endorsement, as stated on the official Application Process page.',
    currentApplicationStatus: 'Active — listed on official GOV.UK endorsing-body list updated 7 August 2026.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://www.innovatorinternational.com/',
      'https://www.innovatorinternational.com/innovator-founder-visa-uk-endorsing-body/innovator/',
      'https://www.innovatorinternational.com/application-process/',
      'https://www.innovatorinternational.com/apply-online/',
      'https://www.innovatorinternational.com/contact-us/',
      'https://www.innovatorinternational.com/privacy-policy/',
      'https://www.innovatorinternational.com/wp-content/uploads/2026/01/II-Innovator-Founder-Application-Packv3.7.pdf.pdf',
      'https://www.gov.uk/government/publications/endorsing-bodies-innovator-founder-and-scale-up-visas/innovator-founder-and-scale-up-visas-endorsing-bodies',
    ],
    missingFields: [
      'Full application document checklist is inside the downloadable Application Pack; not all items are repeated on captured pages.',
    ],
    verificationNotes:
      'Official GOV.UK list confirms Innovator International; official site confirms fees, process, contact page, phone, privacy-policy email info@innovatorinternational.com and the current Application Pack v3.7 link. Revalidated 24 December 2026.',
    priority: 'Highest',
    outreachFocus:
      'Application Pack requirements, £1,000 + VAT assessment fee, 4-week average timeline, financial-resource evidence and remote application for an international pre-launch founder.',
  },
  {
    id: 'envestors',
    country: 'United Kingdom',
    organizationName: 'Envestors Limited',
    officialWebsite: 'https://envestors-visa-endorsement.co.uk/',
    programName: 'Envestors Innovator Founder visa endorsement',
    category: 'Approved endorsing body',
    immigrationPathway:
      'Home Office-approved Innovator Founder endorsement with 12- and 24-month checkpoint reviews and 36-month settlement/extension endorsement; Scale-up endorsement also offered.',
    endorsementAuthority:
      'Envestors Limited — listed as a Business Endorsing Body on the official GOV.UK list updated 7 August 2026.',
    eligibilityRequirements: [
      'New, proprietary business idea that is innovative, viable and scalable.',
      'Sufficient start-up capital for at least the first three years; evidence of the source of at least the first 12 months’ capital and evidence that funds have been held for 3 months.',
      'English language ability and identity/AML/KYC checks.',
      'Founder must have developed the business idea and plan themselves; Envestors does not write plans or give pre-application advice.',
    ],
    acceptedStartupStages: ['New business', 'Switch from Start-up visa', 'Extension/settlement for existing endorsed businesses', 'Scale-up (separate route)'],
    requiredDocuments: [
      'Online registration and signed terms of endorsement engagement.',
      'Mandatory consideration fee before formal evaluation.',
      'Passport, proof of address, education degrees if applicable, two professional/academic character references and AML/KYC information.',
      'Online business plan covering proposition, competition, market, financial history/forecasts and innovation/viability/scalability evidence.',
      '30-minute presentation and Q&A with the assessor.',
      'Evidence of 3-year capital requirement, source of first 12 months’ funding and funds held for 3 months.',
    ],
    applicationPortal: 'https://envestors-visa-endorsement.co.uk/apply',
    officialContactEmail: 'oliver@envestors.co.uk',
    officialContactUrl: 'https://envestors-visa-endorsement.co.uk/about',
    officialContactPhone: '+44 (0)20 7240 0202',
    applicationFees: [
      'Initial endorsement evaluation: £1,000 plus VAT where applicable.',
      '12-month checkpoint review: £500 plus VAT where applicable.',
      '24-month checkpoint review: £500 plus VAT where applicable.',
      '36-month settlement or extension endorsement: £1,000 plus VAT where applicable.',
      'Total mandatory endorsement fees across the full process: £3,000 plus VAT where applicable; fees are non-refundable.',
    ],
    equityRequirements: 'No equity requirement for endorsement; optional support packages are separate paid services.',
    fundingOpportunities:
      'Optional support packages and access to Envestors’ investment-readiness support and angel/investor network are described; no guaranteed funding.',
    applicationDeadlines: 'Rolling online applications; no published cohort deadline.',
    expectedResponseTimes: 'Typically 4–6 weeks for the endorsement evaluation process, as stated in the official FAQ and How We Help pages.',
    currentApplicationStatus: 'Active — listed on official GOV.UK endorsing-body list updated 7 August 2026.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://envestors-visa-endorsement.co.uk/',
      'https://envestors-visa-endorsement.co.uk/apply',
      'https://envestors-visa-endorsement.co.uk/how-we-help',
      'https://envestors-visa-endorsement.co.uk/faq',
      'https://envestors-visa-endorsement.co.uk/about',
      'https://envestors-visa-endorsement.co.uk/regulated-entity',
      'https://envestors-visa-endorsement.co.uk/terms',
      'https://www.gov.uk/government/publications/endorsing-bodies-innovator-founder-and-scale-up-visas/innovator-founder-and-scale-up-visas-endorsing-bodies',
    ],
    missingFields: [
      'Contact email oliver@envestors.co.uk is published on the official regulated-entity page for the regulated individual/company; confirm it is the endorsement-team inbox before sending.',
      'Official pages list different postcode details (SE1 8DP on About, SE1 8EE in Privacy Policy) — verify postal address before correspondence.',
      'General contact page returned HTTP 403 on capture; phone/address are published on About page.',
    ],
    verificationNotes:
      'Official GOV.UK list confirms Envestors Limited; official FAQ and pages confirm fees (£1,000 + £500 + £500 + £1,000), 4–6 week timeframe, capital/funds evidence, requirements and phone/address. Revalidated 24 December 2026; contact email remains from the official regulated-entity page and must be confirmed before sending.',
    priority: 'Highest',
    outreachFocus:
      '3-year capital evidence, source of first 12 months’ funding, 3-month held-funds evidence, £3,000 total endorsement fees, 4–6 week assessment and remote application.',
  },
  {
    id: 'gep',
    country: 'United Kingdom',
    organizationName: 'Global Entrepreneur Programme (GEP) — Department for Business and Trade',
    officialWebsite: 'https://www.business.gov.uk/campaign/gep/',
    programName: 'Global Entrepreneur Programme (GEP)',
    category: 'Government programme',
    immigrationPathway:
      'Government programme for international scaleups establishing a UK HQ/R&D presence; GEP can issue Innovator Founder endorsements only for founders already invited to participate.',
    endorsementAuthority:
      'GEP — listed on the official GOV.UK endorsing-body list as able to issue Innovator Founder endorsements only; government programme run by the Department for Business and Trade.',
    eligibilityRequirements: [
      'Not currently based in the UK and looking to establish an international HQ, subsidiary or R&D centre in the UK.',
      'Growing revenue from £250,000 (sector dependent) to over £10 million.',
      'High growth potential: over 20% growth over 3 years or OECD high-growth definition.',
      'Successful equity raise and highly innovative with registered IP.',
      'Founders are also assessed against Innovator Founder visa criteria.',
      'Strong organisational growth/scaling capacity with founder/co-founder relocating or a senior strategic role created in the UK.',
    ],
    acceptedStartupStages: ['Scaling companies with revenue and equity-raise evidence; not pre-revenue startups.'],
    requiredDocuments: [
      'Email registering interest with company details, sector and evidence against location, revenue and headcount criteria.',
      'Evidence of revenue growth, equity raise, registered IP and UK expansion plan.',
      'Endorsement application only after GEP invitation.',
    ],
    applicationPortal: 'https://www.business.gov.uk/campaign/gep/how-we-work?lang=en-gb',
    officialContactEmail: 'global.entrepreneurs@businessandtrade.gov.uk',
    officialContactUrl: 'https://www.business.gov.uk/campaign/gep/how-we-work?lang=en-gb',
    applicationFees: [
      'GEP programme participation fee is not published on the captured official pages.',
      'If applying for Innovator Founder endorsement after GEP invitation, GOV.UK states a £1,000 endorsement fee paid to the endorsing body.',
    ],
    equityRequirements: 'No equity requirement stated; successful equity raise is an eligibility criterion.',
    fundingOpportunities:
      'GEP provides dealmaker-led mentorship, UK market integration and visa support; it is not a direct investment fund. AIGAMERIA has no verified equity raise.',
    applicationDeadlines: 'Rolling enquiries; GEP responds only to founders whose businesses meet eligibility criteria.',
    expectedResponseTimes: 'Not published; GEP states it reviews all enquiries and responds only to businesses meeting its eligibility requirements.',
    currentApplicationStatus: 'Active — official GOV.UK list updated 16 March 2026 states GEP can only issue endorsements for the Innovator Founder visa.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://www.business.gov.uk/campaign/gep/',
      'https://www.business.gov.uk/campaign/gep/how-we-work?lang=en-gb',
      'https://www.business.gov.uk/campaign/gep/dealmakers-c20b99d8/',
      'https://www.gov.uk/government/publications/endorsing-bodies-innovator-founder-and-scale-up-visas/innovator-founder-and-scale-up-visas-endorsing-bodies',
    ],
    missingFields: [
      'GEP programme fee not stated on captured pages.',
      'Expected response time not stated on captured pages.',
      'No GEP sector-specific revenue exception is published for pre-revenue gaming/AI companies; verify with GEP.',
    ],
    verificationNotes:
      'Official business.gov.uk and GOV.UK endorsing-body pages verified. GEP requires invited participation before it can issue an Innovator Founder endorsement.',
    priority: 'High',
    outreachFocus:
      'Whether a pre-revenue gaming-intelligence company with a £250,000 funding proposal but no verified revenue, equity raise or registered IP can be considered; GEP invitation process, fees and timelines.',
  },
  {
    id: 'setsquared',
    country: 'United Kingdom',
    organizationName: 'SETsquared Partnership',
    officialWebsite: 'https://www.setsquared.co.uk/',
    programName: 'SETsquared business acceleration centres and programmes',
    category: 'University incubator',
    immigrationPathway: 'Not an immigration pathway; startup incubator/support partnership of six research-led UK universities.',
    endorsementAuthority: 'None for new initial Innovator Founder applications; SETsquared Bristol appears on the legacy endorsing-body list only.',
    eligibilityRequirements: [
      'Early-stage businesses and university spin-outs supported through six specialist business acceleration centres.',
      'Specific programme eligibility varies; captured homepage does not publish full criteria for every programme.',
    ],
    acceptedStartupStages: ['Early-stage companies, spin-outs and entrepreneurs seeking incubation/programmes.'],
    requiredDocuments: [
      'Programme-specific application; not published in detail on captured homepage/contact page.',
      'Official contact form or phone enquiry recommended before applying.',
    ],
    applicationPortal: 'https://www.setsquared.co.uk/support-programmes/',
    officialContactEmail: null,
    officialContactUrl: 'https://www.setsquared.co.uk/contact-us/',
    officialContactPhone: '01225 388734',
    applicationFees: ['Not published on captured pages; verify per programme.'],
    equityRequirements: 'Not published on captured pages; verify per programme.',
    fundingOpportunities:
      'Business support, incubation and investment readiness programmes; no guaranteed funding. Captured site cites investment raised with SETsquared help but no direct grant fund.',
    applicationDeadlines: 'Programme-specific; not published on captured homepage.',
    expectedResponseTimes: 'Not published on captured page.',
    currentApplicationStatus: 'Active — official site lists programmes and six university centres.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://www.setsquared.co.uk/',
      'https://www.setsquared.co.uk/about-setsquared/',
      'https://www.setsquared.co.uk/support-programmes/',
      'https://www.setsquared.co.uk/contact-us/',
    ],
    missingFields: [
      'General enquiry email is obfuscated on official page; phone 01225 388734 and contact form are published.',
      'Programme eligibility, fees, equity terms, deadlines and response times not captured for each programme; verify before applying.',
    ],
    verificationNotes:
      'Official SETsquared site verified; do not treat SETsquared Bristol legacy endorsing-body listing as active new endorsement. It is a university incubator/support partner.',
    priority: 'Medium',
    outreachFocus:
      'Whether an international pre-launch gaming-intelligence founder can join a SETsquared programme, eligibility criteria, fees, remote support and location requirements.',
  },
  {
    id: 'cambridge-enterprise',
    country: 'United Kingdom',
    organizationName: 'Cambridge Enterprise',
    officialWebsite: 'https://www.enterprise.cam.ac.uk/',
    programName: 'Cambridge Enterprise venture building, ideaSpace and Founders at Cambridge',
    category: 'University incubator',
    immigrationPathway: 'Not an immigration pathway; University of Cambridge innovation arm and venture-building/incubation support.',
    endorsementAuthority: 'None for Innovator Founder initial endorsement; legacy list includes University of Cambridge-linked bodies only as legacy.',
    eligibilityRequirements: [
      'Primarily supports members of the University of Cambridge and Cambridge research translation.',
      'Contact page notes University of Cambridge members can request informal conversations; international outreach enquiries are invited via contact form.',
    ],
    acceptedStartupStages: ['Idea development, research commercialisation, spin-outs and early-stage ventures.'],
    requiredDocuments: [
      'Idea/opportunity enquiry via official form; programme-specific documentation not published on captured page.',
    ],
    applicationPortal: 'https://www.enterprise.cam.ac.uk/contact/',
    officialContactEmail: null,
    officialContactUrl: 'https://www.enterprise.cam.ac.uk/contact/',
    applicationFees: ['Not published on captured pages; verify with Cambridge Enterprise.'],
    equityRequirements: 'Not published on captured pages; venture-building/investment activity exists but terms are not stated.',
    fundingOpportunities:
      'Cambridge Enterprise venture building and investment activity; ideaSpace and Founders at the University of Cambridge support; no guaranteed funding.',
    applicationDeadlines: 'No universal deadline published on captured pages; programmes have their own processes.',
    expectedResponseTimes: 'Not published on captured page.',
    currentApplicationStatus: 'Active — official site lists ideaSpace and Founders at the University of Cambridge.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://www.enterprise.cam.ac.uk/',
      'https://www.enterprise.cam.ac.uk/contact/',
      'https://www.enterprise.cam.ac.uk/connecting-cambridge-innovation/ideaspace/',
      'https://www.enterprise.cam.ac.uk/venture-building-investment/founders-at-the-university-of-cambridge/',
    ],
    missingFields: [
      'No general contact email published on captured contact page; contact form is official.',
      'Eligibility for non-University-of-Cambridge international founders, fees, equity terms and deadlines not published.',
    ],
    verificationNotes:
      'Official Cambridge Enterprise pages verified. Membership of the University of Cambridge is central; AIGAMERIA has no verified Cambridge affiliation.',
    priority: 'Medium',
    outreachFocus:
      'Whether an international founder without a University of Cambridge affiliation can use ideaSpace or international outreach support, and what fees/eligibility apply.',
  },
  {
    id: 'founders-factory',
    country: 'United Kingdom',
    organizationName: 'Founders Factory',
    officialWebsite: 'https://foundersfactory.com/',
    programName: 'Founders Factory accelerator and venture studio',
    category: 'Accelerator',
    immigrationPathway: 'Not an immigration pathway; venture studio and accelerator providing capital and operational support.',
    endorsementAuthority: 'None for initial Innovator Founder endorsement; Founders Factory appears on the legacy endorsing-body list only.',
    eligibilityRequirements: [
      'Early-stage founders building companies with corporate partners; apply through official form.',
      'Current open programmes listed on captured homepage are sector-specific (health, industrials, nature tech, neurological care); no gaming/AI-specific programme listed.',
    ],
    acceptedStartupStages: ['Idea, pre-seed and seed-stage startups.'],
    requiredDocuments: ['Official application form; chosen programme may request additional information.'],
    applicationPortal: 'https://form.typeform.com/to/XdvluIs5',
    officialContactEmail: null,
    officialContactUrl: 'https://foundersfactory.com/',
    applicationFees: ['Not published on captured page; verify per programme.'],
    equityRequirements: 'Not published on captured homepage; accelerator/venture studio investments typically involve equity — verify programme terms.',
    fundingOpportunities:
      'Provides capital at idea, pre-seed and seed stages plus operational support and corporate partner access; specific amounts/terms not published on captured homepage.',
    applicationDeadlines: 'Programme-specific; current open programmes listed on captured homepage but no universal deadline published.',
    expectedResponseTimes: 'Not published on captured page.',
    currentApplicationStatus: 'Active — official site lists open accelerator programmes; no gaming/AI-specific programme listed on captured page.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://foundersfactory.com/',
      'https://foundersfactory.com/accelerator/',
      'https://foundersfactory.com/studio/',
    ],
    missingFields: [
      'Official contact email not published on captured page; application form is official.',
      'Funding amounts, equity terms, deadlines and gaming/AI programme fit not published.',
    ],
    verificationNotes:
      'Official Founders Factory site verified. Legacy endorsing-body status does not permit new Innovator Founder initial endorsements; it is included as an accelerator only.',
    priority: 'Medium',
    outreachFocus:
      'Whether Founders Factory has a gaming/AI programme or venture-studio track suitable for a pre-launch international founder, funding/equity terms and remote application.',
  },
  {
    id: 'entrepreneur-first',
    country: 'United Kingdom',
    organizationName: 'Entrepreneur First (EF)',
    officialWebsite: 'https://www.joinef.com/',
    programName: 'Entrepreneur First talent investor programme',
    category: 'Talent investor',
    immigrationPathway: 'Not an immigration pathway; talent investor helping individuals find cofounders and build funded companies.',
    endorsementAuthority: 'None for initial Innovator Founder endorsement; Entrepreneur First appears on the legacy endorsing-body list only.',
    eligibilityRequirements: [
      'Individuals with high potential, early ideas or cofounder-search stage; the captured page says EF is most interested in the individual and potential.',
      'Captured page states ambition to build a company in the U.S.; offices mentioned include London, Bangalore and San Francisco.',
    ],
    acceptedStartupStages: ['Pre-idea, cofounder matching and pre-seed founders.'],
    requiredDocuments: ['Application through apply.joinef.com; selection process details not fully published on captured page.'],
    applicationPortal: 'https://apply.joinef.com',
    officialContactEmail: null,
    officialContactUrl: 'https://www.joinef.com/',
    applicationFees: ['No application fee published on captured page; verify current cohort terms.'],
    equityRequirements:
      'Captured page describes equity-free grant while ideating, up to $250K investment once a company is formed and up to $5M follow-on; exact equity terms not stated.',
    fundingOpportunities:
      'Equity-free grant, up to $250K investment once a company is formed, up to $5M follow-on support and over $600K in credits; no guarantee of selection.',
    applicationDeadlines: 'Cohort deadlines not published on captured homepage; apply portal is official.',
    expectedResponseTimes: 'Not published on captured page.',
    currentApplicationStatus: 'Active — official site describes current programme and application portal; current London cohort dates not captured.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: ['https://www.joinef.com/', 'https://apply.joinef.com'],
    missingFields: [
      'Official contact email not published on captured page; application portal is official.',
      'Current London cohort dates, application deadlines and exact equity terms not published on captured page.',
      'Founder personal profile/cofounder status missing from AIGAMERIA dossier.',
    ],
    verificationNotes:
      'Official Entrepreneur First site verified. Legacy endorsing-body status only; included as talent investor, not as an endorsing body for new Innovator Founder applications.',
    priority: 'Medium',
    outreachFocus:
      'Whether EF London accepts a solo international founder with a pre-launch gaming-intelligence concept, cofounder-matching options, funding terms and current cohort timing.',
  },
  {
    id: 'techstars-london',
    country: 'United Kingdom',
    organizationName: 'Techstars London',
    officialWebsite: 'https://www.techstars.com/accelerators/london',
    programName: 'Techstars London Accelerator',
    category: 'Accelerator',
    immigrationPathway: 'Not an immigration pathway; three-month mentorship-driven accelerator.',
    endorsementAuthority: 'None for initial Innovator Founder endorsement; Techstars London appears on the legacy endorsing-body list only.',
    eligibilityRequirements: [
      'Early-stage founders across all verticals; London programme welcomes founders from around the world.',
      'Official application through Techstars application portal.',
    ],
    acceptedStartupStages: ['Early-stage startups across all verticals.'],
    requiredDocuments: ['Techstars online application and programme due-diligence; details are in the official application portal.'],
    applicationPortal: 'https://apply.techstars.com',
    officialContactEmail: null,
    officialContactUrl: 'https://www.techstars.com/contact',
    applicationFees: ['No application fee published on captured page; verify current terms.'],
    equityRequirements: 'Not stated on captured Techstars London page; verify current accelerator investment terms.',
    fundingOpportunities:
      'Three months of mentorship-driven support and access to Techstars network/capital; exact funding/terms not stated on captured page.',
    applicationDeadlines:
      'Captured 2026–27 cycle dates: applications opened 24 August 2026; final deadline 18 November 2026; accelerator starts 8 March 2027; Demo Day 3 June 2027. Deadline has passed as of verification date; next cycle not published on captured page.',
    expectedResponseTimes: 'Not published on captured page.',
    currentApplicationStatus: 'Active accelerator; 2026–27 application deadline passed (18 November 2026), next cycle status to verify.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://www.techstars.com/accelerators/london',
      'https://www.techstars.com/contact',
      'https://apply.techstars.com',
    ],
    missingFields: [
      'General contact email not published on captured contact page (privacy@techstars.com is a privacy contact only).',
      'Current accelerator funding amount, equity terms and next-cycle deadline not published on captured page.',
    ],
    verificationNotes:
      'Official Techstars London and contact pages verified. Dates are from the captured page and are now in the past; do not present the 2026 deadline as open.',
    priority: 'Medium',
    outreachFocus:
      'Next Techstars London application window, whether a pre-launch international founder can apply remotely, funding/equity terms and gaming/AI suitability.',
  },
  {
    id: 'uk-games-fund',
    country: 'United Kingdom',
    organizationName: 'UK Games Fund / UK Games Talent and Finance CIC',
    officialWebsite: 'https://www.ukgamesfund.com/',
    programName: 'UK Games Fund prototype and content funding',
    category: 'Games / technology support programme',
    immigrationPathway: 'Not an immigration pathway; government-backed games funding and talent support.',
    endorsementAuthority: 'None for Innovator Founder endorsement.',
    eligibilityRequirements: [
      'UK early-stage games development and digital interactive businesses; run by UK Games Talent and Finance CIC.',
      'Prototype Fund runs regular rounds for games projects; Content Fund offers £100,000–£250,000 commercial games-for-entertainment grants and is open for EOIs.',
    ],
    acceptedStartupStages: ['Early-stage UK games development companies and teams.'],
    requiredDocuments: ['Project application through official fund portal; specific document checklist not fully captured on homepage.'],
    applicationPortal: 'https://contentfund.ukgamesfund.com/',
    officialContactEmail: null,
    officialContactUrl: 'https://www.ukgamesfund.com/',
    applicationFees: ['No application fee published on captured page.'],
    equityRequirements: 'Grant funding; no equity requirement stated on captured page.',
    fundingOpportunities:
      'Prototype Fund regular rounds; Content Fund £100,000–£250,000 grants, currently open for EOIs according to captured homepage.',
    applicationDeadlines: 'Content Fund open for EOIs at verification date; Prototype Fund rounds vary and are not dated on captured homepage.',
    expectedResponseTimes: 'Not published on captured page.',
    currentApplicationStatus: 'Active — Content Fund open for EOIs on captured page; Prototype Fund runs regular rounds.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: [
      'https://www.ukgamesfund.com/',
      'https://www.ukgamesfund.com/about-ukgf/',
      'https://contentfund.ukgamesfund.com/',
    ],
    missingFields: [
      'Official contact email not captured (contact URL returned 404); verify via official site.',
      'Full eligibility, application documents, round deadlines and response times not captured on homepage.',
    ],
    verificationNotes:
      'Official UK Games Fund homepage verified. Funding is aimed at UK companies; AIGAMERIA has no verified UK entity or playable prototype.',
    priority: 'High',
    outreachFocus:
      'Whether an international founder intending to incorporate a UK games/AI company can apply to the Content Fund or Prototype Fund, and what prototype/company evidence is required.',
  },
  {
    id: 'tranzfuser',
    country: 'United Kingdom',
    organizationName: 'Tranzfuser / The Starter Fund',
    officialWebsite: 'https://tranzfuser.com/',
    programName: 'Tranzfuser (evolving into The Starter Fund)',
    category: 'Games / technology support programme',
    immigrationPathway: 'Not an immigration pathway; graduate games development talent programme.',
    endorsementAuthority: 'None for Innovator Founder endorsement.',
    eligibilityRequirements: [
      'Historically supported UK university graduate games development teams.',
      'Captured homepage states Tranzfuser has evolved to support UK university graduate games development companies and points to The Starter Fund; applications opening soon.',
    ],
    acceptedStartupStages: ['UK university graduate games teams / early-stage studios.'],
    requiredDocuments: ['Not published while The Starter Fund applications are not open.'],
    applicationPortal: 'https://ukgamesfund.com/',
    officialContactEmail: null,
    officialContactUrl: 'https://tranzfuser.com/',
    applicationFees: ['Not published on captured page.'],
    equityRequirements: 'Not published on captured page.',
    fundingOpportunities: 'Evolving programme; funding details not published on captured page.',
    applicationDeadlines: 'Captured homepage says applications for The Starter Fund are opening soon; no date published.',
    expectedResponseTimes: 'Not published on captured page.',
    currentApplicationStatus: 'Applications not currently open — evolving to The Starter Fund; verify before outreach/application.',
    lastVerificationDate: UK_VERIFICATION_DATE,
    officialSourceUrls: ['https://tranzfuser.com/', 'https://ukgamesfund.com/'],
    missingFields: [
      'Contact email, current eligibility, application dates, fees and funding terms not published while programme is relaunching.',
    ],
    verificationNotes:
      'Official Tranzfuser homepage verified. Do not present Tranzfuser as currently open; The Starter Fund is the successor programme.',
    priority: 'Medium',
    outreachFocus:
      'Whether The Starter Fund will accept an international graduate founder intending to incorporate in the UK, application dates and eligibility requirements.',
  },
];

export const UK_LEGACY_ENDORSING_BODIES: UkLegacyEndorsingBody[] = [
  'The Bakery',
  'Bethnal Green Ventures',
  'Blue Orchid Enterprise Solutions Ltd',
  'Boardroom Advisors',
  'Britbots',
  'Capital Enterprise (IDEA London)',
  'Cardiff Metropolitan University',
  'Consilium Consulting',
  'CyLon',
  'Deep Science Ventures',
  'DRS Business Solutions',
  'Edinburgh University / Edinburgh Innovations',
  'Emerge Education',
  'Emsworth Corporate Planning (ECP)',
  'Entrepreneur First (EF)',
  'Fashion Angel',
  'First Corporate Finance',
  'Fortunis Capital Ltd',
  'Founders Factory',
  'Glasgow Caledonian University',
  'Heriot-Watt University',
  'Ignite',
  'International Innovation Hub Ltd',
  'Invest Northern Ireland',
  'King’s College London',
  'Kingston University',
  'Kollider',
  'Level 39',
  'MDR LAB',
  'Middlesex University London',
  'Nexus',
  'North East Business and Innovation Centre (BIC)',
  'Oxford Brookes University',
  'Pall Mall Investments International',
  'Panacea',
  'Primus Capital',
  'Queensbury Consulting',
  'Regent’s University London',
  'Royal Bank of Scotland Entrepreneur Accelerator',
  'The Royal Society of Edinburgh',
  'Sapphire Capital Partners LLP',
  'Schoolgate Accounting Services',
  'Scottish EDGE',
  'Seedcamp',
  'SETsquared Bristol',
  'Seven Seed Finance (SSF)',
  'Startup Giants plc',
  'The Start-up Race',
  'Techstars London',
  'Tech X',
  'The Shropshire Incubator (Operated by European Innovation Ltd)',
  'Ulster Bank Accelerator',
  'University of the Arts London',
  'University of Bradford',
  'University of Central Lancashire',
  'University College London',
  'University of Glasgow',
  'University of St Andrews',
  'University of Stirling',
  'University of the West of England',
  'Wayra',
  'Warwick University',
  'Zinc',
].map((name, index) => ({
  id: `uk-legacy-endorser-${String(index + 1).padStart(2, '0')}`,
  name,
  status: 'Legacy — existing endorsees only',
  sourceUrl:
    'https://www.gov.uk/government/publications/endorsing-bodies-innovator-founder-and-scale-up-visas/innovator-founder-and-scale-up-visas-endorsing-bodies',
  note: 'Listed by GOV.UK as a Legacy Innovator Endorsing Body; no longer accepts new Start-up/Innovator applications. Do not approach unless an existing endorsee.',
}));

export const UK_MISSING_DOCUMENT_CHECKLIST: UkMissingChecklistItem[] = [
  {
    id: 'UK-DOC-01',
    requirement: 'Founder legal identity: full name, date of birth, nationality, residence and passport/travel document',
    appliesTo: 'All UK applications',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Passport bio page, second ID, selfie with passport, proof of address not older than 3 months.',
  },
  {
    id: 'UK-DOC-02',
    requirement: 'English language evidence',
    appliesTo: 'Innovator Founder and Skilled Worker; check exemption',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Approved B2 SELT result, accepted UK degree/qualification, Ecctis assessment or nationality exemption evidence.',
  },
  {
    id: 'UK-DOC-03',
    requirement: 'Maintenance funds evidence',
    appliesTo: 'Innovator Founder and other routes where required',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Bank statements showing at least £1,270 held for 28 consecutive days within the allowed period.',
  },
  {
    id: 'UK-DOC-04',
    requirement: 'Business funding source and sufficiency evidence',
    appliesTo: 'Innovator Founder endorsement and visa application',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Verified bank/funding documents, source of funds and 3-year capital requirement evidence (Envestors requests evidence of first 12 months funding source and funds held for 3 months).',
  },
  {
    id: 'UK-DOC-05',
    requirement: 'UK incorporation and corporate structure evidence',
    appliesTo: 'UK business, bank account, sponsorship and funding programmes',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Company registration, registered address, share structure, director records and UK tax/IP advice.',
  },
  {
    id: 'UK-DOC-06',
    requirement: 'Founder CV, skills and experience evidence',
    appliesTo: 'Innovator Founder endorsement and accelerator applications',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Current CV, education certificates, employment history and evidence of ability to run the business.',
  },
  {
    id: 'UK-DOC-07',
    requirement: 'Endorsement-ready business plan (UKES requires maximum 100 pages with index)',
    appliesTo: 'UKES, Innovator International and Envestors',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Condensed endorsement business plan and financial plan formatted for the chosen endorsing body.',
  },
  {
    id: 'UK-DOC-08',
    requirement: '3-year financial forecasts: P&L, balance sheet and cash flow',
    appliesTo: 'UKES and endorsing-body assessment',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Three-year forecast P&L, balance sheet and cash-flow statement; the Milestone 3 model is a 2027–2037 projection, not audited accounts.',
  },
  {
    id: 'UK-DOC-09',
    requirement: 'Market validation and customer feedback',
    appliesTo: 'Innovator Founder endorsement and accelerators',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Customer interviews, letters of intent, pilot feedback and other evidence of demand; no users/revenue are currently verified.',
  },
  {
    id: 'UK-DOC-10',
    requirement: 'IP protection strategy, R&D and Technology Readiness Level evidence',
    appliesTo: 'UKES and Innovator Founder innovation assessment',
    status: 'Missing — not supplied',
    evidenceNeeded: 'IP ownership/assignment, patent/trademark strategy, R&D plan/expenditure and TRL assessment; no registered IP is verified.',
  },
  {
    id: 'UK-DOC-11',
    requirement: 'GEP revenue, growth, equity-raise and registered-IP evidence',
    appliesTo: 'Global Entrepreneur Programme only',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Revenue from £250,000, over 20% growth or OECD high-growth definition, successful equity raise and registered IP.',
  },
  {
    id: 'UK-DOC-12',
    requirement: 'UK Games Fund UK company and playable prototype evidence',
    appliesTo: 'UK Games Fund / games funding programmes',
    status: 'Missing — not supplied',
    evidenceNeeded: 'UK-registered company and playable prototype/project plan as requested by the relevant fund round.',
  },
  {
    id: 'UK-DOC-13',
    requirement: 'Application budget, fees and Healthcare Surcharge evidence',
    appliesTo: 'All UK visa applications',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Budget covering visa fee, endorsement/assessment fees, contact-point fees and Healthcare Surcharge; permit no invented funding.',
  },
  {
    id: 'UK-DOC-14',
    requirement: 'Endorsing-body selection and application submission evidence',
    appliesTo: 'Innovator Founder applications',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Selected active endorsing body, completed application and endorsement letter; no endorsement exists today.',
  },
  {
    id: 'UK-DOC-15',
    requirement: 'Verified contact email for organisations where not published',
    appliesTo: 'SETsquared, Cambridge Enterprise, Founders Factory, Entrepreneur First, Techstars London, UK Games Fund, Tranzfuser, government pathways',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Confirm the official contact inbox or use the official contact form before outreach; do not guess email addresses.',
  },
  {
    id: 'UK-DOC-16',
    requirement: 'Email provider integration and explicit approval before sending',
    appliesTo: 'UK outreach campaign',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Connected email provider/API credentials, verified sender domain, delivery webhook and inbound reply tracking; explicit founder approval of each email.',
  },
  {
    id: 'UK-DOC-17',
    requirement: 'Explicit founder approval before application submission',
    appliesTo: 'All UK applications',
    status: 'Missing — not supplied',
    evidenceNeeded: 'Final review and approval of completed application, declarations and any financial/legal representations before portal submission.',
  },
];

export const UK_EMAIL_INTEGRATION_REQUIREMENTS: UkEmailIntegrationRequirement[] = [
  {
    id: 'UK-EMAIL-01',
    requirement: 'Authenticated email provider API (for example a transactional/mailbox provider with API sending)',
    why: 'The current app is a browser-based static site; sending requires a server-side provider or connected integration so the API key is not exposed in client code.',
    currentStatus: 'Not connected — no email provider API key or mailbox integration is registered in this project.',
  },
  {
    id: 'UK-EMAIL-02',
    requirement: 'Verified sender domain with SPF, DKIM and DMARC; from-address and reply-to mailbox',
    why: 'Improves deliverability and ensures replies return to a monitored inbox instead of an unverified sender.',
    currentStatus: 'Missing — no sending domain or sender mailbox is configured.',
  },
  {
    id: 'UK-EMAIL-03',
    requirement: 'Delivery webhook or provider event tracking (delivered, bounced, complained, opened where available)',
    why: 'Required to report an email as actually sent/delivered only after provider confirmation.',
    currentStatus: 'Missing — no webhook endpoint or provider event store exists.',
  },
  {
    id: 'UK-EMAIL-04',
    requirement: 'Inbound reply webhook or monitored mailbox/IMAP/Gmail/Outlook connection',
    why: 'Required to link responses to the opportunity, extract deadlines/document requests and schedule follow-ups.',
    currentStatus: 'Missing — no inbound mailbox connection or reply parser exists.',
  },
  {
    id: 'UK-EMAIL-05',
    requirement: 'Approval gate, idempotency key and duplicate-email prevention',
    why: 'Each personalized email must be reviewed and explicitly approved before sending; retries must not create duplicate messages.',
    currentStatus: 'Designed in data model — status EMAIL_PREPARED; no provider send action exists yet.',
  },
  {
    id: 'UK-EMAIL-06',
    requirement: 'Secure credential storage outside client bundle and immutable send/reply audit log',
    why: 'Protects API credentials and preserves a truthful record of prepared, approved, sent, delivered and replied states.',
    currentStatus: 'Missing — no server/secret store is configured; no emails have been sent.',
  },
];

export function validateUkOpportunity(opportunity: UkOpportunity): string[] {
  const issues: string[] = [];
  const requiredStrings: [string, string][] = [
    ['id', opportunity.id],
    ['organizationName', opportunity.organizationName],
    ['officialWebsite', opportunity.officialWebsite],
    ['programName', opportunity.programName],
    ['immigrationPathway', opportunity.immigrationPathway],
    ['endorsementAuthority', opportunity.endorsementAuthority],
    ['applicationPortal', opportunity.applicationPortal],
    ['officialContactUrl', opportunity.officialContactUrl],
    ['equityRequirements', opportunity.equityRequirements],
    ['fundingOpportunities', opportunity.fundingOpportunities],
    ['applicationDeadlines', opportunity.applicationDeadlines],
    ['expectedResponseTimes', opportunity.expectedResponseTimes],
    ['currentApplicationStatus', opportunity.currentApplicationStatus],
    ['lastVerificationDate', opportunity.lastVerificationDate],
    ['verificationNotes', opportunity.verificationNotes],
    ['outreachFocus', opportunity.outreachFocus],
  ];
  for (const [field, value] of requiredStrings) {
    if (!value || value.trim().length < 2) issues.push(`${opportunity.id}: ${field} is missing`);
  }
  const requiredArrays: [string, string[]][] = [
    ['eligibilityRequirements', opportunity.eligibilityRequirements],
    ['acceptedStartupStages', opportunity.acceptedStartupStages],
    ['requiredDocuments', opportunity.requiredDocuments],
    ['applicationFees', opportunity.applicationFees],
    ['officialSourceUrls', opportunity.officialSourceUrls],
    ['missingFields', opportunity.missingFields],
  ];
  for (const [field, values] of requiredArrays) {
    if (!Array.isArray(values) || values.length === 0) {
      issues.push(`${opportunity.id}: ${field} is missing`);
    }
  }
  for (const url of [opportunity.officialWebsite, opportunity.applicationPortal, opportunity.officialContactUrl, ...opportunity.officialSourceUrls]) {
    if (!url.startsWith('https://')) issues.push(`${opportunity.id}: URL must be https (${url})`);
  }
  if (opportunity.officialContactEmail !== null) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(opportunity.officialContactEmail)) {
      issues.push(`${opportunity.id}: invalid official contact email`);
    }
  } else if (!opportunity.missingFields.some((field) => /email/i.test(field))) {
    issues.push(`${opportunity.id}: missing contact email must be declared in missingFields`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(opportunity.lastVerificationDate)) {
    issues.push(`${opportunity.id}: lastVerificationDate must be YYYY-MM-DD`);
  }
  if (opportunity.lastVerificationDate > UK_VERIFICATION_DATE) {
    issues.push(`${opportunity.id}: lastVerificationDate cannot be after ${UK_VERIFICATION_DATE}`);
  }
  return issues;
}

export function validateUkOpportunities(
  opportunities: UkOpportunity[] = UK_OPPORTUNITIES
): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  for (const opportunity of opportunities) {
    if (ids.has(opportunity.id)) issues.push(`Duplicate UK opportunity id: ${opportunity.id}`);
    ids.add(opportunity.id);
    issues.push(...validateUkOpportunity(opportunity));
  }
  const activeEndorsers = opportunities.filter(
    (item) => item.category === 'Approved endorsing body' || item.id === 'gep'
  );
  for (const required of ['ukes', 'innovator-international', 'envestors', 'gep']) {
    if (!ids.has(required)) issues.push(`Missing active UK endorsing body: ${required}`);
  }
  if (activeEndorsers.length < 4) issues.push('Active UK endorsing-body coverage is incomplete');
  const startUp = opportunities.find((item) => item.id === 'uk-start-up-visa-closed');
  if (!startUp || !/closed/i.test(startUp.currentApplicationStatus)) {
    issues.push('Closed Start-up visa must be explicitly marked closed');
  }
  if (!opportunities.some((item) => item.id === 'uk-innovator-founder-visa')) {
    issues.push('Innovator Founder visa pathway is missing');
  }
  if (UK_LEGACY_ENDORSING_BODIES.length < 50) {
    issues.push('Official legacy endorsing-body list is incomplete');
  }
  if (UK_MISSING_DOCUMENT_CHECKLIST.length === 0) {
    issues.push('Missing-document checklist is empty');
  }
  if (UK_EMAIL_INTEGRATION_REQUIREMENTS.length === 0) {
    issues.push('Email integration requirements are missing');
  }
  return issues;
}

export function getUkOpportunitySummary(
  opportunities: UkOpportunity[] = UK_OPPORTUNITIES
) {
  const assessments = opportunities.map((opportunity) => ({
    opportunity,
    assessment: assessUkOpportunity(opportunity),
  }));
  const activeOpportunities = opportunities.filter((item) => item.category !== 'Closed pathway');
  const qualified = assessments.filter(
    ({ assessment }) => assessment.eligibility === 'Potentially Eligible' || assessment.eligibility === 'Eligible'
  );
  const outreachDrafts = activeOpportunities.map((opportunity) => buildUkOutreachDraft(opportunity));
  const verifiedEmails = activeOpportunities.filter((item) => item.officialContactEmail !== null);
  return {
    totalDiscovered: opportunities.length,
    activeOpportunities: activeOpportunities.length,
    closedRoutes: opportunities.length - activeOpportunities.length,
    legacyEndorsingBodies: UK_LEGACY_ENDORSING_BODIES.length,
    activeEndorsingBodies: activeOpportunities.filter(
      (item) => item.category === 'Approved endorsing body' || item.id === 'gep'
    ).length,
    activePathways: activeOpportunities.filter(
      (item) => item.category === 'Founder visa pathway' || item.category === 'Alternative immigration pathway'
    ).length,
    incubatorsAndAccelerators: activeOpportunities.filter((item) =>
      ['University incubator', 'Accelerator', 'Talent investor', 'Games / technology support programme'].includes(item.category)
    ).length,
    qualified: qualified.length,
    qualifiedIds: qualified.map(({ opportunity }) => opportunity.id),
    insufficientInformation: assessments.filter(
      ({ assessment }) => assessment.eligibility === 'Insufficient Information'
    ).length,
    notEligible: assessments.filter(
      ({ assessment }) => assessment.eligibility === 'Not Eligible'
    ).length,
    verifiedContactEmailCount: verifiedEmails.length,
    missingContactEmailCount: activeOpportunities.length - verifiedEmails.length,
    emailDraftsPrepared: outreachDrafts.length,
    emailsActuallySent: 0,
    repliesReceived: 0,
    applicationsPrepared: 0,
    applicationsSubmitted: 0,
    acceptancesReceived: 0,
    missingChecklistItems: UK_MISSING_DOCUMENT_CHECKLIST.length,
    emailIntegrationStatus: 'Not connected — no email provider/API key or mailbox integration exists in this workspace.',
    validationIssues: validateUkOpportunities(opportunities),
  };
}

const COMMON_EVIDENCE_AVAILABLE = [
  '22-chapter standalone offline HTML submission dossier (approved M3).',
  'Financial model 2027–2037 and interactive scenario panel; 2031 and 2037 projections are labeled forecasts.',
  'Economic Impact Evidence Register with 30 evidence items across 12 categories; actual verified contribution is zero.',
  '10 PDFs including Full Business Plan, Executive Summary, six Visa Annexes, Evidence & References Index and Economic Impact Evidence Register.',
  'Evidence index, 12 references, missing-information register and standalone offline package with SHA-256 manifest.',
  'UK visa profile already researched with official GOV.UK sources; Innovator Founder is the primary route.',
];

const COMMON_EVIDENCE_MISSING = [
  'Founder legal name, date of birth, nationality, residence, passport/identity and proof of address.',
  'English language evidence and maintenance funds (£1,270 held 28 days where required).',
  'Verified funding-source evidence and bank statements; the £250,000 ask is proposed, not committed or received.',
  'UK incorporation/company structure, registered address and corporate/tax/IP advice.',
  'Founder CV, skills evidence, full-time commitment and named team/employees.',
  'Market validation/customer feedback, product repository/benchmark and independent technical validation.',
  'IP ownership/assignment, patent/trademark strategy, R&D plan/expenditure and TRL evidence.',
  'Signed commercial partners, actual revenue/users, tax records and audited financial statements.',
];

export function assessUkOpportunity(opportunity: UkOpportunity): UkEligibilityAssessment {
  const commonMissingDocuments = opportunity.requiredDocuments.map(
    (document) => `Opportunity requirement to verify/provide: ${document}`
  );
  const baseFounderRequirements = [
    'Founder identity, age (18+) and right-to-apply facts are not in the dossier.',
    'English language evidence is missing for Innovator Founder/Skilled Worker routes.',
    'Founder CV and ability to run the business are not supplied.',
    'No named founder/team or verified full-time commitment exists in Milestone 3 artifacts.',
  ];
  const baseEndorsementRequirements = [
    'No UK endorsing-body endorsement exists today.',
    'Choose an active endorsing body from the GOV.UK list (UKES, Innovator International, Envestors or GEP if invited).',
    'Endorsement requires a Home Office-compliant innovative, viable and scalable proposal; no eligibility claim is made without endorsement evidence.',
  ];

  if (opportunity.id === 'uk-start-up-visa-closed') {
    return {
      eligibility: 'Not Eligible',
      rationale:
        'Closed to new applicants according to GOV.UK: "You can no longer apply for a Start-up visa." Existing Start-up visa holders may apply to switch to Innovator Founder when eligible. It must not be presented as an available route.',
      missingDocuments: ['Evidence of existing Start-up visa status only if the founder already holds one (not in dossier).'],
      requiredBusinessChanges: ['Use Innovator Founder route instead of Start-up visa for any new UK application.'],
      financialRequirements: ['No new Start-up visa fee applies because the route is closed to new applicants.'],
      innovationRequirements: ['Not applicable to new applicants; Innovator Founder criteria apply to any switch.'],
      founderRequirements: baseFounderRequirements,
      endorsementRequirements: ['Innovator Founder endorsement required for a switch; Start-up visa endorsements are legacy only.'],
      estimatedApplicationCost: 'Not applicable as a new route; Innovator Founder costs apply if switching.',
      nextAction: 'Exclude Start-up visa from new applications; plan around Innovator Founder visa only.',
      evidenceAvailable: COMMON_EVIDENCE_AVAILABLE,
      evidenceMissing: COMMON_EVIDENCE_MISSING,
    };
  }

  if (opportunity.id === 'gep') {
    return {
      eligibility: 'Not Eligible',
      rationale:
        'GEP is for internationally scaling companies with growing revenue (from £250,000, sector dependent, to over £10 million), high growth (>20% over 3 years or OECD high-growth definition), a successful equity raise and registered IP. AIGAMERIA is pre-launch with no verified revenue, equity raise or registered IP, so it does not currently evidence these criteria; reassess after milestones.',
      missingDocuments: [
        'Revenue evidence from £250,000 or sector-dependent threshold.',
        '3-year growth evidence (>20% or OECD high-growth definition).',
        'Successful equity-raise evidence.',
        'Registered IP evidence.',
        'UK HQ/R&D expansion plan and founder/senior strategic role evidence.',
      ],
      requiredBusinessChanges: [
        'Convert the plan into a scaling company with verified revenue above the GEP threshold.',
        'Complete a successful equity raise and register IP.',
        'Establish UK HQ/subsidiary/R&D plan and founder relocation plan.',
      ],
      financialRequirements: [
        'Revenue from £250,000 (sector dependent) to over £10 million; successful equity raise; AIGAMERIA has only projected revenue and an uncommitted £250,000 proposal.',
      ],
      innovationRequirements: [
        'Highly innovative company with registered IP; AIGAMERIA has an innovation narrative but no verified IP or product repository.',
      ],
      founderRequirements: baseFounderRequirements,
      endorsementRequirements: [
        'GEP can only issue Innovator Founder endorsements for founders already invited to participate; no GEP invitation exists.',
      ],
      estimatedApplicationCost: 'GEP programme fee not published; Innovator Founder applications later require the £1,000 endorsement fee and visa costs.',
      nextAction:
        'Do not apply to GEP yet. Reassess after revenue, equity-raise and registered-IP milestones; meanwhile ask GEP whether any sector-dependent exception applies.',
      evidenceAvailable: COMMON_EVIDENCE_AVAILABLE,
      evidenceMissing: [...COMMON_EVIDENCE_MISSING, 'Revenue, growth, equity raise and registered IP are absent.'],
    };
  }

  if (
    opportunity.category === 'Founder visa pathway' ||
    opportunity.category === 'Approved endorsing body'
  ) {
    return {
      eligibility: 'Potentially Eligible',
      rationale:
        'The Milestone 3 dossier presents an original cross-platform gaming intelligence concept with a 22-chapter plan, financial model and economic evidence register, which is relevant to the Innovator Founder innovation/viability/scalability criteria. Eligibility is not established: there is no endorsement, no verified founder identity/CV/English/maintenance evidence, no market validation or customer feedback, no IP/TRL evidence and no verified UK funding source.',
      missingDocuments: [
        ...commonMissingDocuments,
        'UK endorsing-body application and endorsement letter.',
        'UK-compliant business plan (UKES maximum 100 pages with index).',
        '3-year P&L, balance sheet and cash flow for endorsement assessment.',
        'Founder identity documents, CV, English evidence and maintenance funds.',
        ...(opportunity.id === 'envestors'
          ? [
              'Evidence of 3-year start-up capital requirement.',
              'Evidence of source of at least first 12 months’ capital.',
              'Evidence that funds have been held for 3 months.',
            ]
          : []),
        ...(opportunity.id === 'ukes'
          ? [
              'TRL assessment, R&D plan/expenditure and IP protection strategy.',
              'Identification of board/non-executive support milestone.',
            ]
          : []),
      ],
      requiredBusinessChanges: [
        'Condense the 22-chapter dossier into the chosen endorsing body’s application format (UKES maximum 100 pages with index).',
        'Add verified customer/market validation and evidence of demand; current product status is 0 live-verified.',
        'Define a UK incorporation and 3-year funding plan with verifiable source of funds.',
        'Add IP ownership/protection, R&D and Technology Readiness Level evidence.',
        'Recruit or identify board/non-executive capability where required by the endorsing body.',
      ],
      financialRequirements: [
        'Maintenance: at least £1,270 held for 28 consecutive days where required (not verified).',
        'Funding-source evidence for a new business; no universal minimum investment amount is published, but endorsing bodies assess sufficiency.',
        'Envestors requests a 3-year capital requirement, evidence of the first 12 months’ funding source and evidence funds were held for 3 months.',
        'AIGAMERIA has no verified funds, bank statements or committed investment; the £250,000 proposal is not committed.',
      ],
      innovationRequirements: [
        'Business must be new, innovative, viable and scalable, with original USP and potential for job creation and international growth.',
        'UKES specifically expects internally driven innovation, IP-protection strategy, TRL evidence and core R&D.',
        'AIGAMERIA has a detailed innovation thesis but no product repository, technical benchmark, IP filing or customer validation evidence.',
      ],
      founderRequirements: baseFounderRequirements,
      endorsementRequirements: baseEndorsementRequirements,
      estimatedApplicationCost:
        opportunity.id === 'ukes'
          ? 'Home Office £1,000 endorsement fee + £500 per contact-point meeting (at least two) + UKES assessment fee (amount to verify) + visa fee £1,357 outside UK or £1,693 inside UK + Healthcare Surcharge. No cost is committed.'
          : opportunity.id === 'innovator-international'
            ? '£1,000 + VAT assessment fee; £1,000 + VAT monitoring after 12 months; £1,000 + VAT final ILR/extension assessment; plus Home Office visa fee £1,357 outside UK or £1,693 inside UK and Healthcare Surcharge. No cost is committed.'
            : opportunity.id === 'envestors'
              ? '£1,000 initial evaluation + £500 at 12 months + £500 at 24 months + £1,000 at 36 months = £3,000 + VAT where applicable (non-refundable) plus visa fee £1,357 outside UK or £1,693 inside UK and Healthcare Surcharge.'
              : 'Visa application £1,357 per person outside the UK or £1,693 inside the UK; £1,000 endorsement fee; £500 per mandatory contact-point meeting (at least twice); Healthcare Surcharge. All figures are current official costs, not committed spend.',
      nextAction:
        opportunity.id === 'uk-innovator-founder-visa'
          ? 'Assemble founder identity, English, maintenance and CV evidence; prepare an endorsement-ready business plan and financial statements; then approach one active endorsing body from the GOV.UK list.'
          : `Prepare founder/identity, English, maintenance, funding-source, IP/R&D and market-validation evidence, then apply to ${opportunity.programName} through the official portal. Do not email or submit until the founder approves.`,
      evidenceAvailable: COMMON_EVIDENCE_AVAILABLE,
      evidenceMissing: COMMON_EVIDENCE_MISSING,
    };
  }

  if (opportunity.id === 'uk-games-fund') {
    return {
      eligibility: 'Potentially Eligible',
      rationale:
        'AIGAMERIA is a gaming/games-adjacent AI venture and the UK Games Fund supports early-stage UK games development, so there is a potential fit once a UK entity and playable project exist. Current gaps: no verified UK company, no playable prototype/project plan and no captured contact email/full round rules.',
      missingDocuments: [
        ...commonMissingDocuments,
        'UK-registered company evidence.',
        'Playable prototype and project plan for the relevant fund round.',
      ],
      requiredBusinessChanges: [
        'Incorporate a UK entity and prepare a playable prototype/project plan.',
        'Confirm whether Content Fund/Prototype Fund accepts AI platform/gaming-intelligence products rather than game development only.',
      ],
      financialRequirements: [
        'UK Games Fund offers grants (Content Fund £100,000–£250,000, open for EOIs at verification); no equity requirement stated.',
        'AIGAMERIA has no verified UK company or matching project funding evidence.',
      ],
      innovationRequirements: [
        'Early-stage UK games development and digital interactive business; AIGAMERIA product is planned/concept with 0 live-verified and no playable build verified.',
      ],
      founderRequirements: baseFounderRequirements,
      endorsementRequirements: ['No endorsement required for UK Games Fund; this is not an immigration route.'],
      estimatedApplicationCost: 'No application fee published on captured page; UK incorporation and prototype costs are not yet funded.',
      nextAction:
        'Confirm eligibility for AI/gaming-intelligence products and current round rules; incorporate UK entity and prepare a playable prototype after founder approval.',
      evidenceAvailable: COMMON_EVIDENCE_AVAILABLE,
      evidenceMissing: [...COMMON_EVIDENCE_MISSING, 'UK entity and playable prototype are missing.'],
    };
  }

  return {
    eligibility: 'Insufficient Information',
    rationale:
      'The official source confirms an active route/programme, but AIGAMERIA’s fit cannot be determined without missing founder personal facts, education/recognition evidence, affiliation, stage/traction evidence or programme-specific acceptance criteria. No eligibility is claimed.',
    missingDocuments: [
      ...commonMissingDocuments,
      'Programme-specific application criteria and current deadlines where not published on captured pages.',
      'Evidence of founder eligibility for this specific pathway (for example degree/university award for HPI, leader recognition for Global Talent, UK sponsor/job offer for Skilled Worker, or university affiliation for Cambridge Enterprise).',
    ],
    requiredBusinessChanges: [
      'Obtain the missing founder/eligibility facts and confirm the programme’s current open intake before investing effort.',
      'If pursuing an incubator or accelerator, prepare a concise application narrative, prototype/traction evidence and programme-fit explanation.',
    ],
    financialRequirements: [
      'Check route/programme-specific fees and funding; AIGAMERIA has no verified bank funds, actual revenue or committed investment.',
      ...opportunity.applicationFees,
    ],
    innovationRequirements: [
      'AIGAMERIA has an innovation narrative and financial projection, but no live product, verified users, revenue, technical benchmark or registered IP.',
    ],
    founderRequirements: baseFounderRequirements,
    endorsementRequirements: [
      opportunity.endorsementAuthority,
      'No endorsement or support-programme acceptance exists today.',
    ],
    estimatedApplicationCost:
      opportunity.applicationFees.length > 0
        ? `${opportunity.applicationFees.join(' ')} (estimated official costs; verify current amount and any VAT; no cost committed).`
        : 'Not published on captured official pages; verify before applying. No cost committed.',
    nextAction:
      opportunity.officialContactEmail
        ? `Verify current criteria/deadlines and request the official procedure from ${opportunity.organizationName}; do not send until the founder approves.`
        : `Use the official contact form/portal for ${opportunity.organizationName} to confirm eligibility, deadlines and fees; do not guess contact details or send until the founder approves.`,
    evidenceAvailable: COMMON_EVIDENCE_AVAILABLE,
    evidenceMissing: COMMON_EVIDENCE_MISSING,
  };
}

const summarizeDossierForEmail = () => {
  const econ = getEconomicImpactSummary();
  const base = runAllScenarios().base;
  const y5 = base.annual[4];
  const y11 = base.annual[10];
  return {
    summary: `AIGAMERIA is a pre-launch Global Gaming Intelligence venture developing a cross-platform intelligence layer for gaming: Gamer Intelligence Identity, Personal AI, AI Coach, Connected Network, Arena, Console Intelligence, HTML5 Archive, Game Sub, Economy OS, Creator Economy, Developer/B2B Infrastructure and long-term Global Intelligence Infrastructure. In the approved Milestone 3 dossier, 7 product pillars are PLANNED and 5 are CONCEPT; 0 are live-verified.`,
    stage: `Current verified stage: pre-launch. No actual users, revenue, signed partners, funding, employees or registered IP are claimed. The 22-chapter dossier contains a 2027–2037 financial model with Base Case projections of USD ${Math.round(y5.recognizedRevenue).toLocaleString('en-US')} recognized revenue in 2031 and USD ${Math.round(y11.recognizedRevenue).toLocaleString('en-US')} in 2037; projections are not achieved results.`,
    proposal: `We have a proposed £250,000 milestone-gated funding ask (not committed or received) and an economic evidence register of ${ECONOMIC_IMPACT_EVIDENCE.length} items across ${econ.coveredCategories} categories, where actual verified economic contribution is currently zero and missing evidence is explicitly listed.`,
    dossier: `The approved Milestone 3 package includes a 22-chapter standalone offline HTML dossier, six official-source visa profiles, financial model, 30-item Economic Impact Evidence Register, 10 PDFs, evidence index, references, missing-information register and offline ZIP package (UTC baseline ${UK_MILESTONE3_BASELINE}).`,
  };
};

export function buildUkOutreachDraft(opportunity: UkOpportunity): UkOutreachDraft {
  const dossier = summarizeDossierForEmail();
  const recipient = opportunity.officialContactEmail ?? 'Official contact form (email not published on captured source)';
  const subject = `AIGAMERIA — international founder enquiry about ${opportunity.programName}`;
  const body = `Dear ${opportunity.organizationName} team,

I am writing on behalf of AIGAMERIA, a pre-launch international gaming-intelligence venture preparing a UK founder/immigration and incubation pathway. We are researching ${opportunity.programName} and would be grateful for your guidance on whether our current stage fits your programme.

${dossier.summary}

${dossier.stage}

${dossier.proposal}

Our specific interest in ${opportunity.programName}: ${opportunity.outreachFocus}

Could you please advise:
1. Whether an international founder with a pre-launch, innovation-led gaming-intelligence business can be considered for ${opportunity.programName}.
2. The current eligibility criteria, required documents, official application procedure, fees and current deadlines.
3. Whether the process can be completed remotely from outside the UK.
4. What endorsement and visa support you provide, and whether you offer incubation, acceleration, mentorship or funding opportunities.
5. The expected decision timeline and the next official step.

${dossier.dossier} We can provide the dossier and any required documents on request; we have not submitted an application or sent any other email to your organisation as part of this campaign.

Thank you for your time.

Kind regards,
Founder, AIGAMERIA`;

  return {
    opportunityId: opportunity.id,
    to: recipient,
    channel:
      opportunity.officialContactEmail !== null
        ? `Email to ${opportunity.officialContactEmail} (prepared, not sent)`
        : 'Official contact form/portal — email not published (prepared, not sent)',
    subject,
    body,
    status: 'EMAIL_PREPARED',
    preparedAt: UK_VERIFICATION_DATE,
    sentAt: null,
    deliveryConfirmed: false,
    replyReceived: false,
    recipientVerified: opportunity.officialContactEmail !== null,
    recipientVerificationNote:
      opportunity.officialContactEmail !== null
        ? 'Email published on an official organisation source captured during verification.'
        : 'Official email not published/obfuscated on captured source; use the official contact form/portal and verify the recipient before sending.',
    attachments: [
      'AIGAMERIA_Offline_Submission_Dossier_<date>.html (Milestone 3 package)',
      'AIGAMERIA_Executive_Summary_Submission_<date>.pdf (Milestone 3 package)',
      'AIGAMERIA_Economic_Impact_Evidence_Register_<date>.pdf (Milestone 3 package)',
      'AIGAMERIA_Evidence_and_References_Index_<date>.pdf (Milestone 3 package)',
    ],
    followUpAfterDays: 7,
    followUpSchedule: 'Schedule 7 calendar days after confirmed delivery; do not schedule before sending.',
    replyClassificationRules: [
      'positive_interest',
      'request_for_documents',
      'eligibility_question',
      'fee_or_deadline_response',
      'not_eligible_or_decline',
      'auto_reply_or_out_of_office',
      'unsubscribe',
      'requires_human_review',
    ],
    contactHistory: [],
    personalizationBasis: [
      `Organization: ${opportunity.organizationName}`,
      `Programme: ${opportunity.programName}`,
      `Official source: ${opportunity.officialWebsite}`,
      `Programme focus: ${opportunity.outreachFocus}`,
      `Contact channel: ${recipient}`,
    ],
    safetyNote:
      'Prepared only. Not sent. Requires explicit founder approval and a connected email provider. No unsupported revenue, funding, user, traction, IP or legal claim is made.',
  };
}

export function validateUkOutreachDraft(draft: UkOutreachDraft): string[] {
  const issues: string[] = [];
  if (!draft.subject.includes('AIGAMERIA')) issues.push(`${draft.opportunityId}: subject is not AIGAMERIA-specific`);
  if (!draft.body.includes('AIGAMERIA')) issues.push(`${draft.opportunityId}: body is not AIGAMERIA-specific`);
  if (!draft.body.includes('pre-launch')) issues.push(`${draft.opportunityId}: email must state pre-launch status`);
  if (!draft.body.includes('not committed or received')) issues.push(`${draft.opportunityId}: email must state funding is not committed`);
  if (!draft.body.includes('projections are not achieved results')) issues.push(`${draft.opportunityId}: email must label projections`);
  if (!draft.body.includes('remote')) issues.push(`${draft.opportunityId}: email must ask about remote application`);
  if (!draft.body.includes('endorsement')) issues.push(`${draft.opportunityId}: email must ask about endorsement/visa support`);
  if (!draft.body.includes('official application procedure')) issues.push(`${draft.opportunityId}: email must request official procedure`);
  if (draft.sentAt !== null || draft.deliveryConfirmed !== false) {
    issues.push(`${draft.opportunityId}: draft must not claim it was sent or delivered`);
  }
  if (draft.attachments.length === 0) issues.push(`${draft.opportunityId}: relevant attachments should be referenced`);
  if (draft.followUpAfterDays <= 0 || !draft.followUpSchedule) {
    issues.push(`${draft.opportunityId}: follow-up scheduling is missing`);
  }
  if (draft.replyClassificationRules.length === 0) issues.push(`${draft.opportunityId}: reply classification rules missing`);
  if (!draft.safetyNote.includes('Not sent')) issues.push(`${draft.opportunityId}: safety note must say not sent`);
  return issues;
}

export function validateUkOutreachDrafts(
  drafts: UkOutreachDraft[] = UK_OPPORTUNITIES.filter((item) => item.category !== 'Closed pathway').map(buildUkOutreachDraft)
): string[] {
  const issues: string[] = [];
  const seen = new Set<string>();
  for (const draft of drafts) {
    if (seen.has(draft.opportunityId)) issues.push(`Duplicate outreach draft for ${draft.opportunityId}`);
    seen.add(draft.opportunityId);
    issues.push(...validateUkOutreachDraft(draft));
  }
  return issues;
}

export function buildUkOpportunityReportMarkdown(
  generatedAt = new Date().toISOString()
): string {
  const summary = getUkOpportunitySummary();
  const lines: string[] = [];
  lines.push('# AIGAMERIA — UK Startup Visa, Endorsing Body & Accelerator Opportunity Report');
  lines.push('');
  lines.push(`Generated: ${generatedAt}`);
  lines.push(`Verification date: ${UK_VERIFICATION_DATE}`);
  lines.push(`Milestone 3 baseline preserved: ${UK_MILESTONE3_BASELINE}`);
  lines.push('');
  lines.push('## Executive counts');
  lines.push('');
  lines.push(`- Opportunities discovered: ${summary.totalDiscovered}`);
  lines.push(`- Active opportunities (excluding closed Start-up visa): ${summary.activeOpportunities}`);
  lines.push(`- Active pathways: ${summary.activePathways}`);
  lines.push(`- Active endorsing bodies/programme: ${summary.activeEndorsingBodies}`);
  lines.push(`- Incubators/accelerators/support programs: ${summary.incubatorsAndAccelerators}`);
  lines.push(`- Qualified (Potentially Eligible; no fully Eligible claim): ${summary.qualified}`);
  lines.push(`- Insufficient information: ${summary.insufficientInformation}`);
  lines.push(`- Not eligible: ${summary.notEligible}`);
  lines.push(`- Legacy endorsing bodies listed by GOV.UK: ${summary.legacyEndorsingBodies}`);
  lines.push(`- Verified official contact emails: ${summary.verifiedContactEmailCount}`);
  lines.push(`- Missing official contact emails: ${summary.missingContactEmailCount}`);
  lines.push(`- Outreach emails prepared: ${summary.emailDraftsPrepared}`);
  lines.push(`- Emails actually sent: ${summary.emailsActuallySent}`);
  lines.push(`- Replies received: ${summary.repliesReceived}`);
  lines.push(`- Applications prepared: ${summary.applicationsPrepared}`);
  lines.push(`- Applications submitted: ${summary.applicationsSubmitted}`);
  lines.push(`- Acceptances received: ${summary.acceptancesReceived}`);
  lines.push(`- Validation issues: ${summary.validationIssues.length}`);
  lines.push('');
  lines.push('## Active UK opportunities');
  lines.push('');
  for (const opportunity of UK_OPPORTUNITIES) {
    const assessment = assessUkOpportunity(opportunity);
    lines.push(`### ${opportunity.organizationName} — ${opportunity.programName}`);
    lines.push('');
    lines.push(`- ID: ${opportunity.id}`);
    lines.push(`- Category: ${opportunity.category}`);
    lines.push(`- Priority: ${opportunity.priority}`);
    lines.push(`- Current status: ${opportunity.currentApplicationStatus}`);
    lines.push(`- Eligibility assessment: ${assessment.eligibility}`);
    lines.push(`- Rationale: ${assessment.rationale}`);
    lines.push(`- Official website: ${opportunity.officialWebsite}`);
    lines.push(`- Application portal: ${opportunity.applicationPortal}`);
    lines.push(`- Official contact email: ${opportunity.officialContactEmail ?? 'Not published on captured page — verify via official contact page'}`);
    lines.push(`- Official contact URL: ${opportunity.officialContactUrl}`);
    lines.push(`- Last verified: ${opportunity.lastVerificationDate}`);
    lines.push(`- Fees: ${opportunity.applicationFees.join(' ')}`);
    lines.push(`- Funding: ${opportunity.fundingOpportunities}`);
    lines.push(`- Deadlines: ${opportunity.applicationDeadlines}`);
    lines.push(`- Response times: ${opportunity.expectedResponseTimes}`);
    lines.push(`- Missing fields: ${opportunity.missingFields.join(' ')}`);
    lines.push(`- Estimated application cost: ${assessment.estimatedApplicationCost}`);
    lines.push(`- Next action: ${assessment.nextAction}`);
    lines.push(`- Official sources: ${opportunity.officialSourceUrls.join(' ')}`);
    lines.push('');
  }
  lines.push('## Missing-document checklist');
  lines.push('');
  for (const item of UK_MISSING_DOCUMENT_CHECKLIST) {
    lines.push(`- [ ] ${item.id} — ${item.requirement} (${item.appliesTo}): ${item.evidenceNeeded}`);
  }
  lines.push('');
  lines.push('## Email integration requirements');
  lines.push('');
  for (const requirement of UK_EMAIL_INTEGRATION_REQUIREMENTS) {
    lines.push(`- ${requirement.id} — ${requirement.requirement}: ${requirement.currentStatus}`);
  }
  lines.push('');
  lines.push('## Legacy endorsing bodies (not accepting new initial applications)');
  lines.push('');
  lines.push(UK_LEGACY_ENDORSING_BODIES.map((item) => `- ${item.name}`).join('\n'));
  lines.push('');
  lines.push('## Evidence discipline');
  lines.push('');
  lines.push('No email has been sent and no application has been submitted. No eligibility or legal approval is claimed. All fees, deadlines and contact details remain subject to official verification. AIGAMERIA actual revenue, funding, users, partners and IP remain unverified unless explicitly stated.');
  lines.push('');
  lines.push(`References available in the approved dossier: ${REFERENCES.length}; economic evidence records: ${ECONOMIC_IMPACT_EVIDENCE.length}; visa profiles: ${STARTUP_VISA_PROFILES.length}.`);
  return lines.join('\n');
}
