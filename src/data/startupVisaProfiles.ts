export type VisaReadinessStatus = 'Not Ready' | 'Conditional — evidence required' | 'Program paused' | 'No dedicated startup route';

export interface StartupVisaProfile {
  id: string;
  country: string;
  programName: string;
  authority: string;
  routeType: 'Dedicated startup route' | 'Innovative entrepreneur route' | 'Self-employment equivalent' | 'Talent route — not startup-specific' | 'No dedicated startup visa';
  programStatus: string;
  officialUrls: string[];
  lastVerified: string;
  officialRequirements: string[];
  programSpecificRequirements: string[];
  generalRecommendations: string[];
  businessPlanComponents: string[];
  feesAndProcessing: string;
  innovationCriteria: string[];
  financialRequirements: string[];
  incorporationRequirements: string[];
  economicContribution: string[];
  applicationDocuments: string[];
  aigameriaEvidence: string[];
  missingRequirements: string[];
  assessment: string;
  readinessStatus: VisaReadinessStatus;
  disclaimer: string;
}

export const VISA_VERIFICATION_DATE = '2026-12-22';

export const STARTUP_VISA_PROFILES: StartupVisaProfile[] = [
  {
    id: 'uk-innovator-founder',
    country: 'United Kingdom',
    programName: 'Innovator Founder visa',
    authority: 'Home Office / UK Visas and Immigration',
    routeType: 'Dedicated startup route',
    programStatus: 'Open — endorsement and application required; rules must be checked before applying.',
    officialUrls: [
      'https://www.gov.uk/innovator-founder-visa',
      'https://www.gov.uk/innovator-founder-visa/eligibility',
      'https://www.gov.uk/innovator-founder-visa/knowledge-of-english',
      'https://www.gov.uk/government/publications/endorsing-bodies-innovator',
    ],
    lastVerified: VISA_VERIFICATION_DATE,
    officialRequirements: [
      'Applicant must be at least 18.',
      'Business or business idea is new, innovative, viable and scalable; evidence must include job creation and growth into national and international markets.',
      'Endorsement from an approved endorsing body is required.',
      'English language requirement: usually B2 or an accepted qualification/exemption.',
      'Maintenance: at least £1,270 held for 28 consecutive days, subject to the official financial-evidence rules and exemptions.',
      'Apply online, provide identity and documents, and attend an appointment if required.',
    ],
    programSpecificRequirements: [
      'Endorsing body assesses whether the idea is new, innovative, viable and scalable.',
      'The founder must meet the endorsing body at 12 and 24 months; endorsement can be withdrawn if progress is inadequate.',
      'Initial stay is 3 years; extension is possible with a new endorsement; settlement may be possible after 3 years if requirements are met.',
      'No fixed investment amount is stated on the official overview for a new business, but the endorsing body must be satisfied that funding is sufficient and traceable.',
    ],
    generalRecommendations: [
      'Obtain an endorsing body pre-assessment before committing to application costs.',
      'Use the official Innovator Founder immigration rules and financial-evidence guidance.',
      'Keep a clear evidence trail for funding, IP, customer discovery and job creation.',
    ],
    businessPlanComponents: [
      'New and differentiated product/business model.',
      'Viable and scalable commercial plan.',
      'Evidence of innovation, market opportunity and growth.',
      'Job-creation plan and national/international market plan.',
      'Funding sources, ownership and financial evidence.',
    ],
    feesAndProcessing: 'Official overview: £1,357 per person applying outside the UK; £1,693 per person for extension/switch in the UK; £1,000 endorsement fee and £500 per endorsement meeting (usually at least two meetings). Healthcare surcharge applies separately. Decision usually 3 weeks outside the UK or 8 weeks inside the UK, subject to identity/document steps.',
    innovationCriteria: ['New business, not joining an existing trading business.', 'Original idea different from the market.', 'Viable with growth potential.', 'Scalable with job creation and international market planning.'],
    financialRequirements: ['Maintenance funds: £1,270 for 28 consecutive days where required.', 'Funding evidence assessed by the endorsing body; no universal investment minimum on the official overview.', 'Healthcare surcharge and application fees.'],
    incorporationRequirements: ['A UK business or business idea to set up and run; company structure should be established or clearly planned.', 'UK corporate, tax, IP and employment obligations require UK professional advice.'],
    economicContribution: ['Job creation expected.', 'Growth into national and international markets expected.', 'Innovation should create value in the UK.'],
    applicationDocuments: ['Online application, identity evidence, endorsement letter, English evidence, maintenance evidence and documents requested by the endorsing body.'],
    aigameriaEvidence: [
      'Plan contains a clear original product hypothesis: a cross-platform gaming intelligence layer.',
      'The plan states no live users, revenue actuals, signed partners or verified incorporation.',
      'No UK endorsing-body endorsement exists.',
      'No English test/qualification evidence or £1,270 maintenance evidence is provided.',
      'No UK company incorporation or UK funding evidence is documented.',
    ],
    missingRequirements: ['UK endorsing-body endorsement', 'English B2/equivalent evidence or exemption', '28-day maintenance evidence', 'UK incorporation/company documents', 'Verified funding-source evidence', 'Three-year UK business and job-creation plan with market validation'],
    assessment: 'AIGAMERIA fits the innovation and scalability narrative on paper, but is not application-ready. Endorsement, English evidence, maintenance evidence, incorporation and funding evidence are missing.',
    readinessStatus: 'Conditional — evidence required',
    disclaimer: 'Not legal or immigration advice. No eligibility or approval probability is claimed.',
  },
  {
    id: 'canada-startup-visa',
    country: 'Canada (outside Quebec)',
    programName: 'Start-up Visa Program',
    authority: 'Immigration, Refugees and Citizenship Canada (IRCC)',
    routeType: 'Dedicated startup route',
    programStatus: 'Paused — official page states the program is closed to new applicants except specified 2025 commitment-certificate holders (apply by June 30, 2026).',
    officialUrls: ['https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/start-visa.html'],
    lastVerified: VISA_VERIFICATION_DATE,
    officialRequirements: [
      'Program targets immigrant entrepreneurs with skills and potential to build innovative businesses in Canada outside Quebec that can create jobs and compete globally.',
      'Official page status is Paused: a valid 2025 commitment certificate and application by June 30, 2026 are required for the limited application window; all other applications are closed.',
      'Designated organizations may receive proposals and set their own assessment processes; support from a designated organization is a core program feature.',
    ],
    programSpecificRequirements: [
      'Designated organization support is program-specific and applies to the relevant application stream.',
      'The official paused page does not restate every investment threshold; exact current stream thresholds must be checked in the program instructions.',
      'Quebec has its own immigration system and is outside this program.',
    ],
    generalRecommendations: [
      'Monitor the official IRCC page for reopening and stream changes.',
      'Do not rely on older investment thresholds without checking current official instructions.',
    ],
    businessPlanComponents: ['Innovative business description, job creation for Canadians, global competitiveness, designated-organization support, language evidence, settlement funds and admissibility documents.'],
    feesAndProcessing: 'Official page does not publish a complete fee/processing schedule in the fetched paused summary. Processing is paused; only the stated 2025 commitment-certificate window is described.',
    innovationCriteria: ['Business is innovative.', 'Can create jobs for Canadians.', 'Can compete on a global scale.'],
    financialRequirements: ['Settlement funds and designated-organization stream requirements apply; exact thresholds are not claimed here because the official page is paused and does not restate them.'],
    incorporationRequirements: ['Business in Canada outside Quebec; corporate, tax and employment advice is required.'],
    economicContribution: ['Job creation for Canadians.', 'Global competitiveness.', 'Innovation in Canada.'],
    applicationDocuments: ['Designated-organization support/commitment documents, qualifying business evidence, language evidence, settlement funds and admissibility documents; confirm current list when program reopens.'],
    aigameriaEvidence: ['AIGAMERIA is an innovative cross-platform gaming intelligence business hypothesis with a 2027–2037 plan.', 'No Canadian designated-organization support or 2025 commitment certificate exists.', 'No Canadian incorporation, language test or settlement-funds evidence is provided.'],
    missingRequirements: ['Eligible designated-organization support/commitment certificate', 'Canadian qualifying-business and job-creation evidence', 'Language evidence', 'Settlement-funds evidence', 'Canadian corporate/IP structure', 'A reopened application window'],
    assessment: 'Not currently eligible to apply because the official program is paused and AIGAMERIA has no commitment certificate or designated-organization support.',
    readinessStatus: 'Program paused',
    disclaimer: 'Not legal or immigration advice. Program status is time-sensitive; verify the official IRCC page before acting.',
  },
  {
    id: 'netherlands-startup',
    country: 'Netherlands',
    programName: 'Start-up residence permit',
    authority: 'Immigration and Naturalisation Service (IND)',
    routeType: 'Dedicated startup route',
    programStatus: 'Open — official page last updated 22 December 2026; interactive requirements apply.',
    officialUrls: ['https://ind.nl/en/residence-permits/work/start-up'],
    lastVerified: VISA_VERIFICATION_DATE,
    officialRequirements: [
      'Official IND page describes a residence permit for a foreign national who wants to start an innovative business in the Netherlands, called a start-up.',
      'The official page confirms a one-year start-up residence permit is available for an innovative company.',
      'The IND uses an interactive requirements flow based on nationality and current Dutch residence status; exact funds, facilitator and application documents must be confirmed in that flow.',
    ],
    programSpecificRequirements: [
      'An innovative start-up business is required.',
      'A recognised facilitator (incubator/accelerator) and sufficient financial resources are core program requirements; the exact official conditions and amounts must be checked in the IND application.',
      'The permit is designed to give one year to develop the innovative company; conditions for continuation/self-employment must be checked officially.',
    ],
    generalRecommendations: ['Use an IND-recognised facilitator and verify funds and fees in the official application before committing.'],
    businessPlanComponents: ['Innovative business plan, legal entity, facilitator agreement, funding plan, founder background and personal financial evidence.'],
    feesAndProcessing: 'Official summary page confirms a one-year start-up permit; exact application fee, funds thresholds and processing times are in the official IND application/requirements flow and must be verified there.',
    innovationCriteria: ['Innovative business concept.', 'One-year start-up permit structure.'],
    financialRequirements: ['Sufficient funds for the start-up period; exact amount must be confirmed from the official IND application.'],
    incorporationRequirements: ['Dutch legal entity and registration requirements must be checked with the IND and Dutch authorities.'],
    economicContribution: ['Innovation and entrepreneurship in the Netherlands.'],
    applicationDocuments: ['Official IND application, identity, business plan, facilitator evidence, financial evidence and documents requested by the interactive requirements flow.'],
    aigameriaEvidence: ['AIGAMERIA has an innovation thesis and 2027–2037 financial plan.', 'No Dutch facilitator, Dutch legal entity, Dutch funds evidence or verified Dutch application is present.'],
    missingRequirements: ['IND-recognised facilitator agreement', 'Dutch business registration/incorporation', 'Official funds evidence', 'Dutch tax/payroll advice', 'IND application fee and document set'],
    assessment: 'Relevant dedicated route, but AIGAMERIA has not secured a Dutch facilitator, incorporated in the Netherlands or produced the official financial evidence.',
    readinessStatus: 'Conditional — evidence required',
    disclaimer: 'Not legal or immigration advice. The IND page is interactive; exact criteria and fees may vary by nationality and residence history.',
  },
  {
    id: 'spain-emprendedores',
    country: 'Spain',
    programName: 'Emprendedores — innovative entrepreneurial activity (Ley 14/2013)',
    authority: 'Ministry of Inclusion, Social Security and Migrations — Unidad de Grandes Empresas (UGE)',
    routeType: 'Innovative entrepreneur route',
    programStatus: 'Open — official UGE page lists the entrepreneur route under Ley 14/2013 arts. 68–70.',
    officialUrls: ['https://www.inclusion.gob.es/web/unidadgrandesempresas/emprendedores', 'https://www.enisa.es/'],
    lastVerified: VISA_VERIFICATION_DATE,
    officialRequirements: [
      'Foreign national older than 18 who intends to develop an entrepreneurial activity that is innovative and of special economic interest for Spain.',
      'The activity must have a favourable report from ENISA.',
      'No minimum investment or job-creation minimum is established on the official UGE page.',
    ],
    programSpecificRequirements: [
      'ENISA evaluates the applicant’s professional profile and involvement, the business plan (description, product/service, financing and sources), and the value added to the Spanish economy, innovation or investment opportunities.',
      'If there are multiple partners, each partner’s participation is evaluated.',
      'Official application instructions are published in the UGE instructions PDF.',
    ],
    generalRecommendations: ['Obtain an ENISA pre-assessment and use the official UGE application instructions before filing.'],
    businessPlanComponents: ['Professional profile and founder involvement.', 'Description of the project, product/service and financing.', 'Required investment and funding sources.', 'Value added to Spain through innovation, economic contribution or investment opportunities.'],
    feesAndProcessing: 'Official UGE page does not publish a fee/processing schedule in the fetched summary. Applicants must use the official UGE instructions and application channel.',
    innovationCriteria: ['Innovative entrepreneurial activity.', 'Special economic interest for Spain.', 'ENISA favourable report.'],
    financialRequirements: ['No minimum investment or job-creation minimum on the official page.', 'Business plan must describe required investment and possible funding sources.'],
    incorporationRequirements: ['Spanish legal entity, tax and employment advice required; the official page does not confirm incorporation for AIGAMERIA.'],
    economicContribution: ['Value added for the Spanish economy, innovation or investment opportunities.'],
    applicationDocuments: ['UGE entrepreneur authorisation application, ENISA report, business plan, identity, professional profile and official instructions documents.'],
    aigameriaEvidence: ['AIGAMERIA has an innovation/AI thesis, products and a financial plan.', 'No ENISA favourable report or Spanish legal entity exists.', 'No Spanish business plan formatted for ENISA/UGE, no Spanish funding evidence and no Spanish tax/legal review are present.'],
    missingRequirements: ['ENISA favourable report', 'Spanish legal entity/incorporation', 'ENISA/UGE-formatted business plan', 'Spanish financial and funding evidence', 'Spanish tax/social-security advice', 'Application instructions compliance'],
    assessment: 'The AIGAMERIA innovation and AI thesis is potentially relevant, but the mandatory ENISA report, Spanish entity and UGE application package are missing.',
    readinessStatus: 'Conditional — evidence required',
    disclaimer: 'Not legal or immigration advice. No investment or job-creation minimum should be inferred; the official UGE instructions and ENISA assessment control.',
  },
  {
    id: 'us-o1a',
    country: 'United States',
    programName: 'No dedicated startup visa — O-1A extraordinary ability route',
    authority: 'USCIS (petition) and U.S. Department of State (visa issuance)',
    routeType: 'No dedicated startup visa',
    programStatus: 'No startup-specific visa; O-1A is available for individuals with extraordinary ability in business.',
    officialUrls: ['https://www.uscis.gov/working-in-the-united-states/temporary-workers/o-1-visa-individuals-with-extraordinary-ability-or-achievement'],
    lastVerified: VISA_VERIFICATION_DATE,
    officialRequirements: [
      'O-1A is for an individual with extraordinary ability in sciences, education, business or athletics.',
      'Extraordinary ability means a level of expertise indicating that the person is one of the small percentage who has risen to the very top of the field.',
      'A U.S. employer, U.S. agent or foreign employer through a U.S. agent files Form I-129 on the beneficiary’s behalf.',
      'Petition must include consultation, contract/terms, itinerary/activities and evidence of at least three types demonstrating extraordinary ability, or comparable evidence.',
    ],
    programSpecificRequirements: [
      'Initial period of stay can be up to three years; extension is in increments up to one year for the same event/activity.',
      'A startup company can be a petitioner/agent only if it is a legitimate U.S. employer/agent and provides the required evidence; no special startup threshold is stated.',
      'There is no direct startup visa route or investment-based founder visa in the official O-1A overview.',
    ],
    generalRecommendations: ['Treat O-1A as an extraordinary-ability route, not a general startup visa; build a national/international recognition record before filing.'],
    businessPlanComponents: ['Petition evidence: extraordinary-ability recognition, consultation, employer/agent contract, itinerary and U.S. business operation.'],
    feesAndProcessing: 'Official O-1A page states up to 3-year initial stay and extension increments; filing/visa fees and processing times must be checked with USCIS/Department of State. No startup-specific fee or processing schedule exists.',
    innovationCriteria: ['Not a startup-specific innovation test; O-1A extraordinary-ability standard in business.'],
    financialRequirements: ['No fixed startup investment threshold in the official O-1A page; petitioner must establish qualifying employment/agent relationship and ability to pay/operate under applicable rules.'],
    incorporationRequirements: ['U.S. employer/agent and petitioning entity structure required; AIGAMERIA has no verified U.S. incorporation or petitioning entity.'],
    economicContribution: ['No startup job-creation test in O-1A; the test is extraordinary ability and continuing work in the field.'],
    applicationDocuments: ['Form I-129, consultation, contract/terms, itinerary, at least three types of extraordinary-ability evidence and supporting documents.'],
    aigameriaEvidence: ['AIGAMERIA has a strong product thesis but no national/international extraordinary-ability record.', 'No peer consultation, U.S. petitioner/agent, contract, itinerary or O-1A evidence set is documented.'],
    missingRequirements: ['National/international recognition evidence', 'Peer consultation', 'U.S. employer/agent petitioner', 'Form I-129 evidence set', 'U.S. visa/immigration counsel', 'Evidence that the founder is among the small percentage at the top of the business field'],
    assessment: 'United States has no dedicated startup visa. AIGAMERIA is not O-1A-ready because extraordinary-ability recognition and a U.S. petition package are missing.',
    readinessStatus: 'No dedicated startup route',
    disclaimer: 'Not legal or immigration advice. O-1A is not a startup visa and no approval probability is claimed.',
  },
  {
    id: 'australia-national-innovation-858',
    country: 'Australia',
    programName: 'National Innovation visa (subclass 858)',
    authority: 'Department of Home Affairs',
    routeType: 'Talent route — not startup-specific',
    programStatus: 'Invitation-only permanent visa; official page identified and must be checked for current invitation rounds and criteria.',
    officialUrls: ['https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/national-innovation-visa-858'],
    lastVerified: VISA_VERIFICATION_DATE,
    officialRequirements: [
      'Official search listing describes subclass 858 as an invitation-only permanent visa for highly talented migrants with an internationally recognised record of exceptional and outstanding achievement.',
      'Eligibility requires an internationally recognised record in an eligible area; the official page and invitation-round priorities control.',
      'Expression of Interest and nomination requirements apply; check current official priorities and invitation round.',
    ],
    programSpecificRequirements: [
      'Invitation-only route: an eligible EOI and invitation are required before application.',
      'The official page is the authority for current eligibility criteria, nomination and invitation rounds.',
    ],
    generalRecommendations: ['Treat as an exceptional-talent route rather than a founder/startup visa; verify the current official EOI and priority rules before investing effort.'],
    businessPlanComponents: ['Evidence of internationally recognised exceptional/outstanding achievement, eligible area, EOI, nomination and supporting evidence.'],
    feesAndProcessing: 'The official page is JavaScript-rendered; current fees and processing times were not captured in this verification run and must be checked on the official page before applying.',
    innovationCriteria: ['Internationally recognised record of exceptional and outstanding achievement in an eligible area.', 'Invitation-only EOI and priority selection.'],
    financialRequirements: ['Current financial evidence and nomination requirements must be checked on the official page.'],
    incorporationRequirements: ['Australian entity/operating requirements and visa conditions must be checked officially; no AIGAMERIA Australian entity is verified.'],
    economicContribution: ['Exceptional talent contribution in an eligible priority area; exact current priority criteria are invitation-round dependent.'],
    applicationDocuments: ['Eligible EOI, invitation, nomination, identity, achievement evidence and official application documents.'],
    aigameriaEvidence: ['AIGAMERIA has an AI/gaming intelligence thesis but no internationally recognised record of exceptional achievement.', 'No Australian EOI, invitation, nomination or Australian entity exists.'],
    missingRequirements: ['Internationally recognised exceptional-achievement evidence', 'Eligible EOI and invitation', 'Nomination and priority alignment', 'Australian legal/tax advice', 'Current official fee and processing confirmation'],
    assessment: 'Not a startup-specific route and AIGAMERIA lacks the exceptional-talent evidence required for a realistic EOI. Treat as a long-term option, not a near-term visa.',
    readinessStatus: 'Conditional — evidence required',
    disclaimer: 'Not legal or immigration advice. Invitation-only route; no invitation or eligibility outcome is claimed.',
  },
];

export const VISA_COUNTRY_COVERAGE = STARTUP_VISA_PROFILES.map((profile) => ({
  country: profile.country,
  program: profile.programName,
  routeType: profile.routeType,
  status: profile.programStatus,
  readiness: profile.readinessStatus,
  officialSource: profile.officialUrls[0],
  lastVerified: profile.lastVerified,
}));
