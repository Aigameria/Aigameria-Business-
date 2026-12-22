export type VisaReadinessStatus =
  | 'Not Ready'
  | 'Conditional — evidence required'
  | 'Program paused'
  | 'No dedicated startup route';

export type VisaAvailability =
  | 'Active'
  | 'Paused'
  | 'Closed'
  | 'Invitation-only'
  | 'Alternative routes only';

export interface StartupVisaProfile {
  id: string;
  country: string;
  programName: string;
  authority: string;
  routeType:
    | 'Dedicated startup route'
    | 'Innovative entrepreneur route'
    | 'Self-employment equivalent'
    | 'Talent route — not startup-specific'
    | 'No dedicated startup visa';
  availability: VisaAvailability;
  programStatus: string;
  applicationAvailability: string;
  officialUrls: string[];
  lastVerified: string;
  sourceUpdated?: string;
  officialRequirements: string[];
  programSpecificRequirements: string[];
  generalRecommendations: string[];
  businessPlanComponents: string[];
  governmentFees: string[];
  processingTimes: string[];
  requiredEvidence: string[];
  innovationCriteria: string[];
  financialRequirements: string[];
  incorporationRequirements: string[];
  economicContribution: string[];
  applicationDocuments: string[];
  aigameriaEvidence: string[];
  missingRequirements: string[];
  alternativeRoutes: string[];
  assessment: string;
  readinessStatus: VisaReadinessStatus;
  disclaimer: string;
}

export const VISA_VERIFICATION_DATE = '2026-12-22';

export const VISA_AVAILABILITIES: VisaAvailability[] = [
  'Active',
  'Paused',
  'Closed',
  'Invitation-only',
  'Alternative routes only',
];

export const OFFICIAL_VISA_HOSTS = [
  'gov.uk',
  'canada.ca',
  'ircc.canada.ca',
  'ind.nl',
  'inclusion.gob.es',
  'sede.inclusion.gob.es',
  'enisa.es',
  'boe.es',
  'uscis.gov',
  'travel.state.gov',
  'federalregister.gov',
  'ecfr.gov',
  'immi.homeaffairs.gov.au',
  'homeaffairs.gov.au',
  'english.rvo.nl',
  'rvo.nl',
  'kvk.nl',
];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const STARTUP_VISA_PROFILES: StartupVisaProfile[] = [
  {
    id: 'uk-innovator-founder',
    country: 'United Kingdom',
    programName: 'Innovator Founder visa',
    authority: 'Home Office / UK Visas and Immigration',
    routeType: 'Dedicated startup route',
    availability: 'Active',
    programStatus:
      'Open — dedicated innovator-founder route. Apply online after endorsement by an approved endorsing body. Initial stay is 3 years; extension is possible with a new endorsement; settlement may be possible after 3 years.',
    applicationAvailability:
      'Online applications are accepted from outside the UK, or inside the UK to extend or switch; an approved endorsing-body endorsement must be obtained before applying.',
    officialUrls: [
      'https://www.gov.uk/innovator-founder-visa',
      'https://www.gov.uk/innovator-founder-visa/eligibility',
      'https://www.gov.uk/innovator-founder-visa/knowledge-of-english',
      'https://www.gov.uk/government/publications/endorsing-bodies-innovator',
      'https://www.gov.uk/guidance/financial-evidence-for-sponsored-or-endorsed-work-routes',
      'https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-innovator-founder',
      'https://www.gov.uk/healthcare-immigration-application',
    ],
    lastVerified: VISA_VERIFICATION_DATE,
    officialRequirements: [
      'Applicant must be at least 18.',
      'Business or business idea must be new, innovative, viable with potential for growth, and scalable with evidence of planning to create jobs and grow into national and international markets.',
      'Endorsement from an approved endorsing body is required; the endorsing body assesses the business idea and funding.',
      'English language requirement: usually prove reading, writing, speaking and understanding English to B2 CEFR, or hold an accepted UK school qualification, UK degree or degree taught in English (or qualify for an exemption).',
      'Maintenance: at least £1,270 held for 28 consecutive days before applying (or before extending/switching if in the UK for less than a year), subject to the official financial-evidence rules and exemptions. Money from investment funds cannot be used to support yourself.',
      'For a new business, prove to the endorsing body that you have enough funding and where it comes from. No investment funds are needed if the business is already established and endorsed for an earlier visa, or the business has changed and this has been agreed with the endorsing body.',
    ],
    programSpecificRequirements: [
      'The endorsing body assesses whether the idea is new, innovative, viable and scalable.',
      'Meet the endorsing body at 12 and 24 months to show progress; endorsement can be withdrawn if progress is inadequate and the visa may be cut short.',
      'Initial stay is 3 years; extend for another 3 years with a new endorsement (no limit on the number of extensions); settlement may be possible after 3 years if other requirements are met.',
      'No fixed minimum investment amount is stated on the official overview for a new business, but the endorsing body must be satisfied that funding is sufficient and traceable.',
    ],
    generalRecommendations: [
      'Obtain an endorsing-body pre-assessment before committing to application costs.',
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
    governmentFees: [
      '£1,357 per person for applications outside the UK.',
      '£1,693 per person for extension or switching inside the UK.',
      '£1,000 endorsement fee paid to the endorsing body; £500 each time you meet the endorsing body (you must meet at least twice during your stay).',
      'Healthcare surcharge applies separately; biometrics for an in-UK extension or switch has no fee.',
      'A faster-decision service may be available for an additional payment.',
    ],
    processingTimes: [
      'Usually 3 weeks if applying outside the UK once you have applied online, proved identity and provided documents.',
      'Usually 8 weeks if applying inside the UK once you have applied online, proved identity and provided documents.',
      'Allow extra time if an appointment is needed for identity or documents.',
    ],
    requiredEvidence: [
      'Endorsement letter from an approved endorsing body.',
      'Proof of English language: approved test, accepted qualification/degree or exemption evidence.',
      'Personal savings/maintenance evidence: at least £1,270 held for 28 consecutive days.',
      'Funding evidence: proof of enough funding and its source for a new business, as required by the endorsing body.',
      'Identity/travel document and completed online application; biometric information if applying in the UK to extend or switch.',
      'Any documents requested by the endorsing body.',
    ],
    innovationCriteria: [
      'New business, not joining an existing trading business.',
      'Original idea different from the market.',
      'Viable with growth potential.',
      'Scalable with job creation and international market planning.',
    ],
    financialRequirements: [
      'Maintenance funds: £1,270 for 28 consecutive days where required.',
      'Funding evidence assessed by the endorsing body; no universal investment minimum on the official overview.',
      'Healthcare surcharge and application/endorsement fees.',
    ],
    incorporationRequirements: [
      'A UK business or business idea to set up and run; company structure should be established or clearly planned.',
      'UK corporate, tax, IP and employment obligations require UK professional advice.',
    ],
    economicContribution: [
      'Job creation expected.',
      'Growth into national and international markets expected.',
      'Innovation should create value in the UK.',
    ],
    applicationDocuments: [
      'Online application, identity evidence, endorsement letter, English evidence, maintenance evidence and documents requested by the endorsing body.',
    ],
    aigameriaEvidence: [
      'Plan contains a clear original product hypothesis: a cross-platform gaming intelligence layer.',
      'The plan states no live users, revenue actuals, signed partners or verified incorporation.',
      'No UK endorsing-body endorsement exists.',
      'No English test/qualification evidence or £1,270 maintenance evidence is provided.',
      'No UK company incorporation or UK funding evidence is documented.',
    ],
    missingRequirements: [
      'UK endorsing-body endorsement',
      'English B2/equivalent evidence or exemption',
      '28-day maintenance evidence',
      'UK incorporation/company documents',
      'Verified funding-source evidence',
      'Three-year UK business and job-creation plan with market validation',
    ],
    alternativeRoutes: [
      'This profile covers the dedicated Innovator Founder route. Other UK work, talent and business routes are outside this profile and require separate official checks.',
    ],
    assessment:
      'AIGAMERIA fits the innovation and scalability narrative on paper, but is not application-ready. Endorsement, English evidence, maintenance evidence, incorporation and funding evidence are missing.',
    readinessStatus: 'Conditional — evidence required',
    disclaimer: 'Not legal or immigration advice. No eligibility or approval probability is claimed.',
  },
  {
    id: 'canada-startup-visa',
    country: 'Canada (outside Quebec)',
    programName: 'Start-up Visa Program',
    authority: 'Immigration, Refugees and Citizenship Canada (IRCC)',
    routeType: 'Dedicated startup route',
    availability: 'Paused',
    programStatus:
      'Paused — official pages state the Start-Up Visa Program was paused on 30 June 2026; IRCC continues processing applications accepted before that date and is not accepting new applications.',
    applicationAvailability:
      'Closed to new applicants. A valid 2025 commitment certificate and application by 30 June 2026 were required for the limited window; all other applications are closed. The optional Start-up Visa open work permit is closed to new applicants, with extensions possible for existing work-permit holders while the permanent-residence application is processed.',
    officialUrls: [
      'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/start-visa.html',
      'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/start-visa/about.html',
      'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/start-visa/eligibility.html',
      'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/start-visa/apply.html',
      'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/proof-funds-start-business-class.html',
      'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/start-visa/work-permits.html',
      'https://ircc.canada.ca/english/information/fees/fees.asp',
    ],
    lastVerified: VISA_VERIFICATION_DATE,
    sourceUpdated: '2026-07-21',
    officialRequirements: [
      'Program targets immigrant entrepreneurs with skills and potential to build innovative businesses in Canada outside Quebec that can create jobs for Canadians and compete globally.',
      'Apply as an individual or as part of a group of up to 5 owners; each applicant must hold at least 10% of total voting rights, and applicants plus the designated organization together must hold more than 50% of total voting rights.',
      'A letter of support from a designated organization is required; the designated organization sends a commitment certificate directly to IRCC.',
      'After success, incorporate the business in Canada, provide active and ongoing management from inside Canada, and ensure an essential part of business operations happens in Canada.',
      'Language: Canadian Language Benchmark 5 in listening, reading, writing and speaking in English or French from an approved testing agency.',
      'Settlement funds are required by family size and cannot be borrowed; amounts were updated on 29 July 2025.',
      'As of 1 April 2024, IRCC considers only 10 complete group applications per designated organization per year.',
    ],
    programSpecificRequirements: [
      'Official page status is Paused: a valid 2025 commitment certificate and application by 30 June 2026 were required for the limited window; the program is closed to all other applications.',
      'If IRCC received the commitment certificate before 1 January 2026, the applicant had 6 months to send the application, subject to the paused rules.',
      'Quebec has its own immigration system and is outside this program.',
      'For a group application, IRCC will not process any group member’s application until all complete applications are received; each business partner submits their own application.',
    ],
    generalRecommendations: [
      'Monitor the official IRCC page for reopening and stream changes.',
      'Do not rely on older investment thresholds without checking current official instructions.',
      'Existing work-permit holders should check whether an open work-permit extension is available while their application is processed.',
    ],
    businessPlanComponents: [
      'Innovative business description, job creation for Canadians, global competitiveness, designated-organization support, language evidence, settlement funds and admissibility documents.',
    ],
    governmentFees: [
      'Start-up visa (Start-up Business Class) application fee: CAD $2,495 per application, including the processing fee and right of permanent residence fee (RPRF).',
      'Application without RPRF: CAD $1,895.',
      'Spouse or partner: CAD $1,590 including RPRF (CAD $990 without RPRF).',
      'Dependent child: CAD $270 per child.',
      'Biometrics: CAD $85 per individual; CAD $170 per family of 2 or more eligible people applying together.',
      'Separate work-permit fees may apply for the optional open work permit; check the IRCC fee list.',
    ],
    processingTimes: [
      'The official Start-up Visa “About the process” page stated that processing-time data could not load during this verification run; no processing-time figure is claimed here.',
      'IRCC continues to process applications accepted before the pause; check the official IRCC processing-time tool for current estimates.',
      'The program was paused on 30 June 2026 and new applications are not being accepted.',
    ],
    requiredEvidence: [
      'Letter of support from a designated organization and the commitment certificate sent by the designated organization to IRCC.',
      'Qualifying-business evidence: up to 5 owners, at least 10% voting rights each, and applicants plus the designated organization holding more than 50% of total voting rights.',
      'Language test results: CLB 5 in listening, reading, writing and speaking (English or French) from an approved testing agency.',
      'Proof of settlement funds by family size: CAD $15,263 (1), $19,001 (2), $23,360 (3), $28,362 (4), $32,168 (5), $36,280 (6), $40,392 (7), plus CAD $4,112 for each additional family member above 7; updated 29 July 2025.',
      'Portal forms: IMM 0008, IMM 5669, IMM 5406 and IMM 5562; PDF forms: IMM 5760 document checklist and IMM 0008 Schedule 13.',
      'Supporting documents listed in the checklist: travel document or passport, language results, letter of support, birth and identity/civil-status documents, children’s information, police certificates, photos, fee payment receipt and proof of funds.',
      'Certified English or French translations of supporting documents not in English or French, and certified copies where required.',
      'Biometrics if required.',
    ],
    innovationCriteria: [
      'Business is innovative.',
      'Can create jobs for Canadians.',
      'Can compete on a global scale.',
    ],
    financialRequirements: [
      'No universal minimum investment amount is stated on the paused official pages; the designated organization assesses business worth and commitment.',
      'Proof of settlement funds by family size: CAD $15,263 to $40,392 (updated 29 July 2025); the money cannot be borrowed.',
      'Application fee from CAD $2,495; biometrics CAD $85; separate work-permit fees may apply.',
    ],
    incorporationRequirements: [
      'Business must be in Canada outside Quebec; after success, incorporate in Canada and provide active and ongoing management from inside Canada.',
      'Corporate, tax and employment advice for Canada is required.',
    ],
    economicContribution: [
      'Job creation for Canadians.',
      'Global competitiveness.',
      'Innovation in Canada.',
    ],
    applicationDocuments: [
      'Designated-organization support and commitment certificate, qualifying-business evidence, language evidence, settlement-funds evidence, admissibility documents and the IRCC portal forms listed above; confirm the current list when the program reopens.',
    ],
    aigameriaEvidence: [
      'AIGAMERIA is an innovative cross-platform gaming intelligence business hypothesis with a 2027–2037 plan.',
      'No Canadian designated-organization support or 2025 commitment certificate exists.',
      'No Canadian incorporation, language test or settlement-funds evidence is provided.',
    ],
    missingRequirements: [
      'Eligible designated-organization support and commitment certificate',
      'Canadian qualifying-business and job-creation evidence',
      'Language evidence (CLB 5)',
      'Settlement-funds evidence',
      'Canadian corporate/IP structure',
      'A reopened application window',
    ],
    alternativeRoutes: [
      'Start-up Visa Program is paused; existing Start-up Visa work-permit holders may be able to extend the optional open work permit while their permanent-residence application is processed.',
      'Other Canadian economic immigration routes (for example Express Entry or provincial nominee programs) are outside this profile and require separate official checks.',
    ],
    assessment:
      'Not currently eligible to apply because the official program is paused and AIGAMERIA has no commitment certificate or designated-organization support. Existing work-permit extensions are an interim option for eligible holders only.',
    readinessStatus: 'Program paused',
    disclaimer:
      'Not legal or immigration advice. Program status is time-sensitive; verify the official IRCC pages before acting.',
  },
  {
    id: 'netherlands-startup',
    country: 'Netherlands',
    programName: 'Start-up residence permit',
    authority: 'Immigration and Naturalisation Service (IND)',
    routeType: 'Dedicated startup route',
    availability: 'Active',
    programStatus:
      'Open — IND official page last updated 22 December 2026. The permit is a one-year start-up residence permit and is not extendable as a start-up permit; after one year the self-employed route may be available.',
    applicationAvailability:
      'Facilitator may submit the application online; the applicant may submit in writing by post or digitally. RVO advice is required; the application fee is €423.',
    officialUrls: [
      'https://ind.nl/en/residence-permits/work/start-up',
      'https://ind.nl/en/requirements-that-apply-to-everyone',
      'https://ind.nl/en/required-amounts-income-requirements#application-for-a-residence-permit-as-a-self-employed-person',
      'https://ind.nl/en/fees-costs-of-an-application',
      'https://english.rvo.nl/topics/residence-permit',
      'https://english.rvo.nl/information/startup-information/find-facilitator',
      'https://www.kvk.nl/',
    ],
    lastVerified: VISA_VERIFICATION_DATE,
    sourceUpdated: '2026-12-22',
    officialRequirements: [
      'Meet the general requirements that apply to everyone.',
      'Work with a reliable facilitator (mentor) under a signed contract between the founder and facilitator.',
      'The company must be innovative: the product or service is new to the Netherlands, the start-up uses new technology in production, distribution and/or marketing, or it has a new way of working and organising.',
      'Play an active part in the organisation; the founder must be more than just a shareholder or financier.',
      'Have a step-by-step plan to go from idea to company, assessed by RVO: structure of the organisation, roles and responsibilities, legal form, personnel, company goals, description of the innovative product or service, and planning and activities for setting up the company.',
      'The founder and facilitator must be registered in the Trade Register of the Chamber of Commerce (KvK).',
      'Meet the income requirement: show a Dutch personal or business bank statement with enough money; if a Dutch bank account cannot be opened, use a postbus rekening via a person authorised in the Netherlands or a third-party account from a Dutch notary; alternatively, the facilitator may finance the stay, with the amount available for the entire stay (maximum one year).',
      'Facilitator requirements: experience mentoring innovative start-ups, financially healthy, no suspension of payment or liquidation and no negative equity, no majority interest in the start-up, not a family member up to and including the third degree (child, parent, grandparent, uncle or aunt), and has a deputy within the organisation.',
    ],
    programSpecificRequirements: [
      'The permit gives one year to develop the innovative company; the maximum validity is 1 year and the start-up permit cannot be extended.',
      'After one year, apply for a residence permit as a self-employed person; that route requires meeting self-employment requirements and providing a facilitator declaration of a successfully completed mentoring process of at least 3 months.',
      'The IND asks RVO for advice on the facilitator, innovativeness, step-by-step plan and Trade Register registration; positive RVO advice is needed for the residence permit.',
      'If indicated at application, make a TB test appointment with the GGD within 3 months after receiving the residence permit.',
      'The residence permit states whether work as an employee is allowed; employee work generally requires a work permit (TWV).',
      'The IND must decide within 90 days; the decision period can be extended, for example if the application is incomplete.',
    ],
    generalRecommendations: [
      'Secure an IND-recognised facilitator and verify funds and fees in the official application before committing.',
      'Confirm the current income requirement and fee on the official IND pages.',
      'Plan the transition to the self-employed permit before the one-year start-up permit ends.',
    ],
    businessPlanComponents: [
      'Step-by-step plan: organisation structure, roles and responsibilities, legal form, personnel and company goals.',
      'Description of the innovative product or service.',
      'Planning and activities for setting up the company.',
      'Facilitator contract, funding plan and founder background.',
    ],
    governmentFees: [
      'Application fee: €423.00 (IND official page).',
      'Check the official IND fees page for all fees and exceptions.',
    ],
    processingTimes: [
      'The IND must take a decision within 90 days (the decision period).',
      'The IND can extend the decision period if it takes longer to decide, for example because the application is not complete; the IND will send a letter.',
    ],
    requiredEvidence: [
      'Signed contract with an IND-recognised facilitator.',
      'Step-by-step plan and business evidence for RVO assessment.',
      'KvK Trade Register registration for founder and facilitator.',
      'Income evidence: Dutch personal/business bank statement, or postbus rekening/notary third-party account, or facilitator financing proof covering the entire stay (maximum 1 year).',
      'Completed application form and documents listed in the application form; official foreign documents must be legalised and translated into Dutch, English, French or German.',
      'Passport/identity document and any documents requested by the IND; TB test appointment if indicated.',
    ],
    innovationCriteria: [
      'Product or service is new to the Netherlands.',
      'Start-up uses new technology in production, distribution and/or marketing.',
      'Start-up has a new way of working and organising.',
      'RVO assesses the start-up against the step-by-step plan and innovation requirements.',
    ],
    financialRequirements: [
      'No fixed investment amount is published on the official start-up page; the founder must meet the IND income requirement (sufficient funds for the stay, maximum 1 year).',
      'Funds may be shown through a Dutch personal/business bank account, a postbus rekening or a Dutch notary third-party account, or the facilitator may finance the stay.',
      'Check the IND required income amounts for the relevant situation.',
      'Application fee €423; other costs (legalisation, translations, TB test) may apply.',
    ],
    incorporationRequirements: [
      'Founder and facilitator must be registered in the Dutch KvK Trade Register.',
      'Dutch legal form and registration requirements must be checked with the IND and Dutch authorities; AIGAMERIA has no verified Dutch entity.',
    ],
    economicContribution: [
      'Innovation and entrepreneurship in the Netherlands.',
      'RVO assesses the added value of the innovative start-up.',
    ],
    applicationDocuments: [
      'Official IND application, identity, facilitator contract, step-by-step plan, business plan, financial/income evidence, KvK registration and documents requested by the interactive requirements flow.',
    ],
    aigameriaEvidence: [
      'AIGAMERIA has an innovation thesis and 2027–2037 financial plan.',
      'No Dutch facilitator, Dutch legal entity, Dutch funds evidence or verified Dutch application is present.',
    ],
    missingRequirements: [
      'IND-recognised facilitator contract',
      'Dutch business registration/incorporation',
      'Official income/funds evidence',
      'Dutch tax/payroll advice',
      'IND application fee and document set',
      'Completed step-by-step plan for RVO',
    ],
    alternativeRoutes: [
      'This profile covers the dedicated Dutch start-up residence permit. After one year, the self-employed residence permit is the next route; other Dutch work and residence permits are outside this profile.',
    ],
    assessment:
      'Relevant dedicated route, but AIGAMERIA has not secured a Dutch facilitator, incorporated in the Netherlands or produced the official financial and income evidence.',
    readinessStatus: 'Conditional — evidence required',
    disclaimer:
      'Not legal or immigration advice. The IND page is interactive; exact criteria, income amounts and fees may vary by nationality and residence history.',
  },
  {
    id: 'spain-emprendedores',
    country: 'Spain',
    programName: 'Emprendedores — innovative entrepreneurial activity (Ley 14/2013)',
    authority:
      'Ministry of Inclusion, Social Security and Migrations — Unidad de Grandes Empresas (UGE)',
    routeType: 'Innovative entrepreneur route',
    availability: 'Active',
    programStatus:
      'Open — official UGE page lists the entrepreneur route under Ley 14/2013 arts. 68–70. A favourable ENISA report is required; no minimum investment or job-creation minimum is established on the official page.',
    applicationAvailability:
      'Apply electronically through the Ministerio de Inclusión, Seguridad Social y Migraciones sede electrónica after the ENISA report; the official UGE instructions govern the initial, renewed and extended application.',
    officialUrls: [
      'https://www.inclusion.gob.es/web/unidadgrandesempresas/emprendedores',
      'https://www.inclusion.gob.es/web/unidadgrandesempresas/autorizaciones-y-requisitos',
      'https://www.inclusion.gob.es/web/unidadgrandesempresas/solicitudes',
      'https://www.enisa.es/',
      'https://sede.inclusion.gob.es/w/autorizaciones-de-trabajo-y-residencia-tasa-038',
      'https://www.boe.es/buscar/act.php?id=BOE-A-2013-10074',
      'https://www.inclusion.gob.es/documents/1823432/1826098/Instrucciones+solicitud+emprendedores.pdf/3a4d0b60-71bf-1c53-9f9d-fff7f94cbf5d',
    ],
    lastVerified: VISA_VERIFICATION_DATE,
    officialRequirements: [
      'Foreign national older than 18 who intends to enter Spain, or who holds a stay or residence authorisation or visa and intends to start, develop or direct an entrepreneurial activity in Spain.',
      'The activity must be innovative and of special economic interest for Spain and must have a favourable report from ENISA.',
      'No minimum investment or job-creation minimum is established on the official UGE page.',
      'ENISA evaluates the applicant’s professional profile and involvement; if there are several partners, each partner’s participation is evaluated.',
      'ENISA evaluates the business plan: description of the project, product or service, financing including required investment and possible funding sources, and the elements that generate added value for the Spanish economy, innovation or investment opportunities.',
    ],
    programSpecificRequirements: [
      'First submit the ENISA report request through the ENISA website and provide the technical project documentation for assessment.',
      'Then prepare the migratory documentation: signed MIT application form, fee payment under Model 790 code 038 Point 7, and a complete scanned passport.',
      'If in Spain in a stay situation (not study for more than six months), provide criminal-record certificate(s) from countries of residence in the last two years and a sworn declaration of no criminal record in countries of residence in the last five years; if applying from abroad, the consulate handles the criminal-record certificate when applying for the visa.',
      'File through the UGE electronic sede with the passport, sufficient economic resources, public or private health insurance, fee receipt, signed MIT form and criminal-record certificate where required; the maximum upload is 24 MB.',
      'All technical project documentation must be sent to ENISA for assessment.',
    ],
    generalRecommendations: [
      'Obtain an ENISA pre-assessment and follow the official UGE instructions before filing.',
      'Verify the current Tasa 038 fee amount and processing period on the official sede pages.',
      'Prepare Spanish legal, tax and entity advice before committing to the route.',
    ],
    businessPlanComponents: [
      'Professional profile and founder involvement.',
      'Description of the project, product or service and financing.',
      'Required investment and funding sources.',
      'Value added to Spain through innovation, economic contribution or investment opportunities.',
    ],
    governmentFees: [
      'Applicable fee: Tasa Modelo 790, code 038, Point 7 — application for international mobility authorisations (Ley 14/2013), initial authorisation.',
      'The official UGE instructions state the fee can be paid electronically or by printed form at a bank or ATM; payment generates a 22-character NRC receipt number that must be entered in the application.',
      'Exact fee amount is not stated on the captured UGE pages; verify the current amount and payment route in the official Tasa 038 procedure before filing.',
    ],
    processingTimes: [
      'Exact processing time is not stated on the captured official UGE or ENISA pages; verify the current published processing period in the official application instructions and UGE procedure before committing.',
      'The UGE instructions require all technical project documentation to be sent to ENISA for assessment; allow time for the ENISA report before the UGE filing.',
    ],
    requiredEvidence: [
      'ENISA favourable report and technical project documentation submitted to ENISA.',
      'Complete copy of passport or travel document (all pages, with or without stamps or visas).',
      'Proof of sufficient economic resources.',
      'Public or private health insurance.',
      'Proof of fee payment: Tasa Modelo 790 code 038 Point 7 with NRC receipt.',
      'MIT application form signed by the applicant.',
      'Criminal-record certificate where required (not needed if holding a Spanish residence authorisation or a stay authorisation of more than six months; the consulate requires it when applying from abroad).',
      'ENISA/UGE-formatted business plan with professional profile, project/product/service, required investment and funding sources, and added value for Spain.',
    ],
    innovationCriteria: [
      'Innovative entrepreneurial activity.',
      'Special economic interest for Spain.',
      'ENISA favourable report.',
    ],
    financialRequirements: [
      'No minimum investment or job-creation minimum on the official UGE page.',
      'Must show sufficient economic resources in the UGE application; the business plan must describe the required investment and possible funding sources.',
      'Exact funds threshold is not stated on the captured UGE pages; verify the current requirement in the official application instructions.',
    ],
    incorporationRequirements: [
      'Spanish legal entity, tax and employment advice are required; the official page does not confirm incorporation for AIGAMERIA.',
      'The UGE application requires Spanish address/entity details where applicable; verify in the official instructions.',
    ],
    economicContribution: [
      'Value added for the Spanish economy, innovation or investment opportunities.',
      'ENISA assesses the project’s contribution to the Spanish economy and innovation.',
    ],
    applicationDocuments: [
      'UGE entrepreneur authorisation application, ENISA report, business plan, passport, economic-resources evidence, health insurance, fee receipt, signed MIT form, criminal-record certificate where required, and the documents listed in the official UGE instructions.',
    ],
    aigameriaEvidence: [
      'AIGAMERIA has an innovation/AI thesis, products and a financial plan.',
      'No ENISA favourable report or Spanish legal entity exists.',
      'No Spanish business plan formatted for ENISA/UGE, no Spanish funding evidence and no Spanish tax/legal review are present.',
    ],
    missingRequirements: [
      'ENISA favourable report',
      'Spanish legal entity/incorporation',
      'ENISA/UGE-formatted business plan',
      'Spanish financial and funding evidence',
      'Spanish tax/social-security advice',
      'Application instructions compliance',
      'Current fee amount and processing-period verification',
    ],
    alternativeRoutes: [
      'Emprendedores is an innovative-entrepreneur route under Ley 14/2013; other Spanish UGE routes for highly qualified professionals, researchers and intra-corporate transfers are separate routes and outside this profile.',
    ],
    assessment:
      'The AIGAMERIA innovation and AI thesis is potentially relevant, but the mandatory ENISA report, Spanish entity, Spanish funding evidence and UGE application package are missing; exact fee and processing time must be verified.',
    readinessStatus: 'Conditional — evidence required',
    disclaimer:
      'Not legal or immigration advice. No investment or job-creation minimum should be inferred; the official UGE instructions, Tasa 038 procedure and ENISA assessment control.',
  },
  {
    id: 'us-o1a',
    country: 'United States',
    programName:
      'No dedicated startup visa — International Entrepreneur Rule (parole) and O-1A extraordinary ability alternatives',
    authority: 'USCIS (petition and parole) and U.S. Department of State (visa issuance)',
    routeType: 'No dedicated startup visa',
    availability: 'Alternative routes only',
    programStatus:
      'No startup-specific visa. The International Entrepreneur Rule (IER) provides discretionary parole for startup founders (Form I-941); O-1A is an extraordinary-ability nonimmigrant work visa (Form I-129). Neither is a dedicated startup visa. IER parole is not admission.',
    applicationAvailability:
      'No dedicated startup visa. IER: file Form I-941 with USCIS for case-by-case parole (initial period up to 2.5 years; re-parole up to 2.5 years; maximum 5 years). O-1A: a U.S. employer or agent files Form I-129 (initial stay up to 3 years; extension up to 1 year).',
    officialUrls: [
      'https://www.uscis.gov/working-in-the-united-states/temporary-workers/o-1-visa-individuals-with-extraordinary-ability-or-achievement',
      'https://www.uscis.gov/working-in-the-united-states/international-entrepreneur-rule',
      'https://www.uscis.gov/i-129',
      'https://www.uscis.gov/i-941',
      'https://www.uscis.gov/policy-manual/volume-2-part-m-chapter-4',
      'https://www.uscis.gov/policy-manual/volume-3-part-g',
      'https://travel.state.gov/content/travel/en/us-visas/employment/temporary-worker-visas.html',
      'https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-212/section-212.19',
      'https://www.federalregister.gov/documents/2024/07/25/2024-16138/international-entrepreneur-program-fiscal-year-2025-automatic-increase-of-investment-and-revenue',
    ],
    lastVerified: VISA_VERIFICATION_DATE,
    officialRequirements: [
      'O-1A is for an individual with extraordinary ability in the sciences, education, business or athletics; the applicant must demonstrate sustained national or international acclaim and must be coming temporarily to continue work in the area of extraordinary ability.',
      'Extraordinary ability means a level of expertise indicating that the person is one of the small percentage who have risen to the very top of the field.',
      'O-1A petition: a U.S. employer, U.S. agent or foreign employer through a U.S. agent files Form I-129, with a written peer-group consultation, contract or summary of terms, itinerary or explanation of activities, and at least three types of documentary evidence or comparable evidence.',
      'IER startup entity must be a U.S. business entity lawfully conducting business in the United States and formed within the 5 years immediately before the IER application.',
      'IER founder must have substantial ownership (at least 10% at initial adjudication; at least 5% for re-parole), a central and active role in operations, and be well-positioned to assist the startup’s growth.',
      'IER startup funding: within the past 18 months, a qualified investment of at least $311,071 from qualifying U.S. investors, or a qualified U.S. federal, state or local government award or grant of at least $124,429, or alternative reliable and compelling evidence.',
      'Up to 3 entrepreneurs per startup can be eligible for IER parole.',
    ],
    programSpecificRequirements: [
      'O-1A initial stay up to 3 years; extension in increments up to 1 year for the same event or activity; no startup-specific investment or job-creation test.',
      'IER initial parole up to 2.5 years; re-parole up to 2.5 years, for a maximum of 5 years total; re-parole requires at least 5% ownership and evidence of at least $622,142 in qualified investment or government funding, or at least 5 qualified jobs, or at least $622,142 in U.S. annual revenue with 20% average annual revenue growth, or alternative evidence.',
      'IER monetary thresholds are adjusted every 3 years by CPI-U; amounts listed here are those effective 1 October 2024.',
      'IER is parole, not admission; changing to immigrant or nonimmigrant status while in the United States may require departure to apply for a visa; filing Form I-941 does not itself grant parole.',
      'O-1A and IER are alternatives; neither is a dedicated startup visa.',
    ],
    generalRecommendations: [
      'Treat IER as the closest startup-specific alternative and O-1A as an extraordinary-ability work route; verify current forms, fees and counsel before filing.',
      'Do not describe either route as a U.S. startup visa.',
      'Build U.S. entity, ownership, funding or extraordinary-ability evidence before filing.',
    ],
    businessPlanComponents: [
      'IER evidence: startup formation within 5 years, lawful U.S. business, ownership and central role, financing or qualified investment/government award, alternative growth evidence, and job/revenue growth metrics.',
      'O-1A evidence: extraordinary-ability recognition, peer consultation, contract/itinerary and U.S. operation.',
    ],
    governmentFees: [
      'IER: Form I-941 filing fee and required supporting documents per current USCIS Form I-941 instructions; check the current fee on the official form or fee page.',
      'O-1A: Form I-129 filing fee per current USCIS instructions; the Department of State establishes visa application and issuance fees; check current State Department fees.',
      'The captured official pages do not state the current I-941 or I-129 fee amounts; no startup-specific fee schedule exists.',
    ],
    processingTimes: [
      'IER: the official page states that as of May 2024 USCIS had completed or sent a Request for Evidence for all previously filed Form I-941 applications and associated Form I-131 applications; new applications are adjudicated as expeditiously as possible; Form I-941 is not eligible for premium processing; an expedite request may be considered at USCIS discretion.',
      'O-1A: the official page does not state a processing time; USCIS directs petitioners to file Form I-129 at least 45 days before the employment date; check current USCIS processing times and premium-processing eligibility.',
    ],
    requiredEvidence: [
      'IER: Form I-941; evidence of substantial ownership (at least 10% initially; at least 5% for re-parole) and a central and active role; evidence the startup was formed in the United States within 5 years and is lawfully doing business; qualifying investor or government-award evidence or alternative compelling evidence; biometrics; English translations; dependent Forms I-131 if applicable.',
      'IER qualified-investor evidence: investor’s U.S. citizenship or lawful permanent residence, or U.S. organization ownership/control; investment history of at least $746,571 in the preceding 5 years; at least two portfolio entities each creating at least 5 qualified jobs or generating at least $622,142 revenue with at least 20% average annualized revenue growth; equity or convertible-debt agreements, bank and wire records, and capitalization table.',
      'O-1A: Form I-129; written peer-group consultation; written contract or summary of oral terms; itinerary or explanation of events/activities; at least three types of documentary evidence of extraordinary ability or comparable evidence; proof of qualifying U.S. employer or agent relationship.',
      'English translations of foreign-language documents for IER.',
    ],
    innovationCriteria: [
      'Not a startup-specific innovation test for O-1A; the standard is extraordinary ability in business.',
      'IER requires a U.S. startup with substantial potential for rapid growth and job creation, supported by qualified investment, government award or alternative evidence.',
    ],
    financialRequirements: [
      'IER initial: qualified investment of at least $311,071 from a qualifying U.S. investor within the past 18 months, or qualified U.S. government award or grant of at least $124,429, or alternative reliable and compelling evidence; amounts effective 1 October 2024 and adjusted every 3 years.',
      'IER qualified investor: total investments of at least $746,571 in the preceding 5 years and at least two portfolio entities each creating at least 5 qualified jobs or generating at least $622,142 revenue with at least 20% average annualized revenue growth.',
      'IER re-parole: qualified investment or government funding of at least $622,142, or at least 5 qualified jobs, or U.S. annual revenue of at least $622,142 with at least 20% average annual revenue growth.',
      'O-1A: no fixed startup investment threshold on the official page; petitioner must establish the qualifying employment or agent relationship and ability to operate or pay under applicable rules.',
    ],
    incorporationRequirements: [
      'IER: startup entity must be a U.S. business entity formed in the United States within 5 years before filing and lawfully conducting business in the United States; AIGAMERIA has no verified U.S. corporation or entity.',
      'O-1A: a U.S. employer or U.S. agent petitioner is required; AIGAMERIA has no verified U.S. petitioning entity.',
    ],
    economicContribution: [
      'IER: potential significant public benefit through the business venture, rapid growth and job creation; evidence can include job creation, revenue, investment and U.S. competitiveness in critical and emerging technology. O-1A: extraordinary ability and continuing work; no startup job-creation test.',
    ],
    applicationDocuments: [
      'IER: Form I-941, supporting ownership, role, startup and funding evidence, biometrics and English translations; spouse and children use Form I-131; a spouse may apply for employment authorization on Form I-765 after parole.',
      'O-1A: Form I-129, consultation, contract or terms, itinerary, at least three evidence types and supporting documents; after petition approval, apply for a visa at a U.S. embassy or consulate.',
    ],
    aigameriaEvidence: [
      'AIGAMERIA has a product thesis and 2027–2037 plan but no U.S. entity, no qualified U.S. investment or government award, no U.S. jobs or revenue, no national or international extraordinary-ability record, no peer consultation, no U.S. petitioner or agent, and no verified founder ownership or role documentation.',
    ],
    missingRequirements: [
      'Choose and confirm route: IER parole (no U.S. entity or investment yet) or O-1A (no extraordinary-ability record yet).',
      'For IER: U.S. entity formed within 5 years, 10%+ ownership and central-role evidence, qualifying U.S. investor or government award ($311,071 or $124,429 thresholds as of 1 October 2024) or alternative evidence, Form I-941 and fee.',
      'For O-1A: national/international extraordinary-ability evidence, peer consultation, U.S. employer or agent petitioner, Form I-129 evidence set, itinerary and contract.',
      'English translations, biometrics, U.S. immigration counsel and current fee/processing verification.',
    ],
    alternativeRoutes: [
      'International Entrepreneur Rule (IER) — active startup parole alternative (Form I-941; discretionary, not a visa or admission).',
      'O-1A — active extraordinary-ability nonimmigrant work visa alternative (Form I-129); not a startup visa.',
      'Other U.S. employment and immigrant routes are outside this profile; no dedicated U.S. startup visa exists.',
    ],
    assessment:
      'United States has no dedicated startup visa. IER is the closest startup-specific alternative, but AIGAMERIA lacks a U.S. entity and qualified investment or award. O-1A is an extraordinary-ability route for which AIGAMERIA lacks recognition and a U.S. petition package.',
    readinessStatus: 'Conditional — evidence required',
    disclaimer:
      'Not legal or immigration advice. Neither IER parole nor O-1A is a startup visa, and no approval probability is claimed.',
  },
  {
    id: 'australia-national-innovation-858',
    country: 'Australia',
    programName: 'National Innovation visa (subclass 858)',
    authority: 'Department of Home Affairs',
    routeType: 'Talent route — not startup-specific',
    availability: 'Invitation-only',
    programStatus:
      'Invitation-only permanent visa — subclass 858. Expressions of Interest are invited based on National Innovation visa priorities; official page last updated 5 November 2026.',
    applicationAvailability:
      'Invitation-only route: submit an Expression of Interest (active for 2 years); if invited, apply within 60 days of the invitation. Must be in or outside Australia but not in immigration clearance when applying and when the visa is granted.',
    officialUrls: [
      'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/national-innovation-visa-858',
      'https://immi.homeaffairs.gov.au/visas/working-in-australia/visas-for-innovation/national-innovation-visa',
      'https://immi.homeaffairs.gov.au/visas/working-in-australia/visas-for-innovation/national-innovation-visa/eoi-submission',
      'https://immi.homeaffairs.gov.au/visas/working-in-australia/visas-for-innovation/national-innovation-visa/after-submission',
      'https://immi.homeaffairs.gov.au/form-listing/forms/1000.pdf',
      'https://immi.homeaffairs.gov.au/visas/visa-pricing-estimator',
      'https://immi.homeaffairs.gov.au/_layouts/15/FIXUPREDIRECT.ASPX?WebId=1057a7be-45e1-4b08-af28-b81c4827a08c&TermSetId=a76074c9-979d-4db3-adcc-34af89495da2&TermId=8d21fa49-19a7-4d58-8bb0-31134b271c2b',
    ],
    lastVerified: VISA_VERIFICATION_DATE,
    sourceUpdated: '2026-11-05',
    officialRequirements: [
      'Must be invited to apply and lodge the visa application within 60 days of the invitation; be in or outside Australia but not in immigration clearance when applying and when the visa is granted.',
      'Must have an internationally recognised record of exceptional and outstanding achievement in an eligible area: a profession, sport, the arts, or academia and research.',
      'Must have a nominator with a national reputation in the applicant’s area of talent who is an Australian citizen, an Australian permanent resident, an eligible New Zealand citizen or an Australian organisation.',
      'Submit an Expression of Interest; EOIs remain active for 2 years, and invitations are issued based on National Innovation visa priorities.',
      'Permanent visa: stay in Australia permanently, work and study, enrol in Medicare, sponsor relatives, travel to and from Australia for 5 years and apply for citizenship if eligible.',
      'Submit the completed Nomination for National Innovation visa (Form 1000) when applying.',
    ],
    programSpecificRequirements: [
      'Invitation-only route; invitations are issued based on National Innovation visa priorities, and invitation timing depends on invitation rounds.',
      'If no invitation is received within 2 years, the Expression of Interest expires.',
      'If invited, apply through ImmiAccount within 60 days of the invitation date.',
      'The nominator must complete Form 1000 and submit it with the application.',
      'The official page controls the eligible areas and current invitation-round priorities.',
    ],
    generalRecommendations: [
      'Treat this as an exceptional-talent route rather than a founder or startup visa.',
      'Verify the current official EOI, Form 1000 and priority rules before investing effort.',
      'Build internationally recognised achievement evidence and an Australian nominator relationship.',
    ],
    businessPlanComponents: [
      'Evidence of internationally recognised exceptional and outstanding achievement, eligible area, EOI, nomination under Form 1000 and supporting documents.',
    ],
    governmentFees: [
      'Visa cost: from AUD 6,235.00 (official subclass 858 page); concessions apply in limited circumstances.',
      'From 1 July 2026, a lower visa cost applies to eligible Pacific Island and Timor-Leste citizens who lodge a valid visa application; see About this visa.',
      'Use the official Visa Pricing Estimator to work out the total visa cost; the estimator does not include other costs.',
    ],
    processingTimes: [
      'The official page does not publish a fixed processing time; use the official visa processing time guide tool, which shows processing times for recently decided applications and is a guide only.',
      'Expression of Interest remains active for 2 years; invitation timing depends on priorities and invitation rounds.',
      'If invited, the application must be lodged within 60 days of the invitation.',
    ],
    requiredEvidence: [
      'Expression of Interest submitted through the official National Innovation visa EOI form.',
      'Invitation to apply and application lodged through ImmiAccount within 60 days of the invitation.',
      'Completed Nomination for National Innovation visa (Form 1000) from a qualifying nominator, submitted with the application.',
      'Evidence of an internationally recognised record of exceptional and outstanding achievement in an eligible area.',
      'Identity, character, health and other documents requested in the official supporting-document checklist and application.',
      'Evidence of the nominator’s national reputation and qualifying status (Australian citizen, Australian permanent resident, eligible New Zealand citizen or Australian organisation).',
    ],
    innovationCriteria: [
      'Internationally recognised record of exceptional and outstanding achievement in an eligible area.',
      'Invitation-only Expression of Interest and selection based on National Innovation visa priorities.',
    ],
    financialRequirements: [
      'No fixed investment or startup funding threshold is published on the captured official page; this is a talent route, not an investment visa.',
      'Visa application charge from AUD 6,235; use the official Visa Pricing Estimator; other costs such as health checks, police certificates and English tests may apply.',
      'Financial evidence and assurance-of-support requirements must be checked in the official supporting-document requirements.',
    ],
    incorporationRequirements: [
      'No Australian entity is required merely to lodge the visa, but visa conditions and establishing operations in Australia require Australian legal and tax advice; AIGAMERIA has no verified Australian entity.',
    ],
    economicContribution: [
      'Must be able to make significant contributions in sectors of national importance that benefit Australia’s future prosperity; the official innovation page says the visa helps create jobs and drive productivity growth in key sectors.',
    ],
    applicationDocuments: [
      'Expression of Interest, invitation, Form 1000 nomination, identity or travel document, achievement evidence, supporting documents from the official checklist, health and character documents, and any documents requested by the Department.',
    ],
    aigameriaEvidence: [
      'AIGAMERIA has an AI/gaming intelligence thesis and 2027–2037 plan but no internationally recognised record of exceptional and outstanding achievement.',
      'No Australian nominator, Expression of Interest, invitation or Australian entity or operations exists.',
    ],
    missingRequirements: [
      'Internationally recognised exceptional-achievement evidence in an eligible area',
      'Eligible Expression of Interest and invitation to apply',
      'Qualifying nominator and completed Form 1000 nomination',
      'Evidence of the nominator’s national reputation and qualifying status',
      'Current official fee, processing time and supporting-document verification',
      'Australian legal/tax advice and Australian operations evidence',
    ],
    alternativeRoutes: [
      'National Innovation visa (subclass 858) is an invitation-only talent route, not a startup-specific visa.',
      'Other Australian skilled, employer-sponsored and business or innovation routes are outside this profile and require separate official checks.',
    ],
    assessment:
      'Not a startup-specific route, and AIGAMERIA lacks the internationally recognised record of achievement and qualifying nominator needed for a realistic Expression of Interest. Treat this as a long-term option, not a near-term visa.',
    readinessStatus: 'Conditional — evidence required',
    disclaimer:
      'Not legal or immigration advice. Invitation-only route; no invitation or eligibility outcome is claimed.',
  },
];

export const VISA_COUNTRY_COVERAGE = STARTUP_VISA_PROFILES.map((profile) => ({
  country: profile.country,
  program: profile.programName,
  routeType: profile.routeType,
  availability: profile.availability,
  status: profile.programStatus,
  applicationAvailability: profile.applicationAvailability,
  readiness: profile.readinessStatus,
  officialSource: profile.officialUrls[0],
  lastVerified: profile.lastVerified,
}));

export function isValidVisaDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isOfficialVisaUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    return OFFICIAL_VISA_HOSTS.some(
      (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
}

const REQUIRED_TEXT_FIELDS: (keyof StartupVisaProfile)[] = [
  'id',
  'country',
  'programName',
  'authority',
  'programStatus',
  'applicationAvailability',
  'assessment',
  'disclaimer',
];

const REQUIRED_ARRAY_FIELDS: (keyof StartupVisaProfile)[] = [
  'officialUrls',
  'officialRequirements',
  'programSpecificRequirements',
  'generalRecommendations',
  'businessPlanComponents',
  'governmentFees',
  'processingTimes',
  'requiredEvidence',
  'innovationCriteria',
  'financialRequirements',
  'incorporationRequirements',
  'economicContribution',
  'applicationDocuments',
  'aigameriaEvidence',
  'missingRequirements',
  'alternativeRoutes',
];

export function validateStartupVisaProfile(profile: StartupVisaProfile): string[] {
  const issues: string[] = [];
  const label = profile.id || 'unknown-profile';
  for (const field of REQUIRED_TEXT_FIELDS) {
    const value = profile[field];
    if (typeof value !== 'string' || value.trim().length < 3) {
      issues.push(`${label}: ${field} is missing or empty`);
    }
  }
  for (const field of REQUIRED_ARRAY_FIELDS) {
    const value = profile[field];
    if (
      !Array.isArray(value) ||
      value.length === 0 ||
      value.some((item) => typeof item !== 'string' || item.trim().length < 3)
    ) {
      issues.push(`${label}: ${field} is missing required entries`);
    }
  }
  if (!VISA_AVAILABILITIES.includes(profile.availability)) {
    issues.push(`${label}: availability must be one of ${VISA_AVAILABILITIES.join(', ')}`);
  }
  if (!isValidVisaDate(profile.lastVerified)) {
    issues.push(`${label}: lastVerified must be an ISO date (YYYY-MM-DD)`);
  } else if (profile.lastVerified !== VISA_VERIFICATION_DATE) {
    issues.push(`${label}: lastVerified must equal ${VISA_VERIFICATION_DATE}`);
  }
  if (profile.sourceUpdated !== undefined) {
    if (!isValidVisaDate(profile.sourceUpdated)) {
      issues.push(`${label}: sourceUpdated must be an ISO date (YYYY-MM-DD)`);
    } else if (
      isValidVisaDate(profile.lastVerified) &&
      profile.sourceUpdated > profile.lastVerified
    ) {
      issues.push(`${label}: sourceUpdated cannot be after lastVerified`);
    }
  }
  for (const url of profile.officialUrls) {
    if (!isOfficialVisaUrl(url)) {
      issues.push(
        `${label}: official URL must be https on an official government domain (${url})`
      );
    }
  }
  if (!profile.disclaimer.toLowerCase().includes('not legal')) {
    issues.push(`${label}: disclaimer must state it is not legal advice`);
  }
  if (
    Array.isArray(profile.missingRequirements) &&
    profile.missingRequirements.some((item) => item.trim().length < 3)
  ) {
    issues.push(`${label}: missingRequirements contains an empty entry`);
  }
  return issues;
}

export function validateStartupVisaProfiles(
  profiles: StartupVisaProfile[] = STARTUP_VISA_PROFILES
): string[] {
  const issues: string[] = [];
  if (profiles.length !== 6) {
    issues.push(`Expected 6 visa profiles, found ${profiles.length}`);
  }
  const ids = new Set<string>();
  const countries = new Set<string>();
  for (const profile of profiles) {
    if (ids.has(profile.id)) issues.push(`Duplicate visa profile id: ${profile.id}`);
    ids.add(profile.id);
    if (countries.has(profile.country)) issues.push(`Duplicate visa country: ${profile.country}`);
    countries.add(profile.country);
    issues.push(...validateStartupVisaProfile(profile));
  }
  for (const country of [
    'United Kingdom',
    'Canada (outside Quebec)',
    'Netherlands',
    'Spain',
    'United States',
    'Australia',
  ]) {
    if (!countries.has(country)) issues.push(`Missing required visa profile: ${country}`);
  }
  const canada = profiles.find((profile) => profile.id === 'canada-startup-visa');
  if (canada) {
    if (canada.availability !== 'Paused') {
      issues.push('Canada profile must be marked availability Paused');
    }
    if (!/paused/i.test(canada.programStatus) || !/closed to new applicants/i.test(canada.applicationAvailability)) {
      issues.push('Canada profile must state that the program is paused and closed to new applicants');
    }
  }
  const us = profiles.find((profile) => profile.id === 'us-o1a');
  if (us) {
    if (us.routeType !== 'No dedicated startup visa') {
      issues.push('United States profile must state there is no dedicated startup visa');
    }
    if (us.availability !== 'Alternative routes only') {
      issues.push('United States profile must be classified as alternative routes only');
    }
    const alternatives = us.alternativeRoutes.join(' ');
    if (!/International Entrepreneur Rule/i.test(alternatives) || !/O-1A/i.test(alternatives)) {
      issues.push('United States profile must list IER and O-1A as alternatives');
    }
  }
  const australia = profiles.find((profile) => profile.id === 'australia-national-innovation-858');
  if (australia) {
    if (australia.availability !== 'Invitation-only') {
      issues.push('Australia profile must be classified as invitation-only');
    }
    if (!/60 days/i.test(australia.applicationAvailability)) {
      issues.push('Australia profile must state the 60-day application window');
    }
  }
  return issues;
}
