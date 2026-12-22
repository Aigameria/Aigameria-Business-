import {
  buildSubmissionChapters,
  submissionFinancialSummary,
  VISA_PROFILE_COUNT,
} from '../data/submissionDossier';
import {
  STARTUP_VISA_PROFILES,
  VISA_VERIFICATION_DATE,
  type StartupVisaProfile,
} from '../data/startupVisaProfiles';
import {
  ECONOMIC_EVIDENCE_AS_OF,
  ECONOMIC_IMPACT_EVIDENCE,
  formatEconomicMoney,
  getEconomicImpactSummary,
} from '../data/economicImpactEvidence';
import { EVIDENCE_REGISTER, REFERENCES } from '../data/registers';
import { runAllScenarios } from '../model/financialModel';

export type SubmissionPdfKind =
  | 'full'
  | 'executive'
  | 'visa-annex'
  | 'evidence-index'
  | 'economic-impact';

export interface SubmissionPdfResult {
  kind: SubmissionPdfKind;
  title: string;
  filename: string;
  blob: Blob;
  generatedAt: string;
  size: number;
}

const ascii = (value: string) =>
  value
    .normalize('NFKD')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00D7/g, 'x')
    .replace(/\u2265/g, '>=')
    .replace(/\u2264/g, '<=')
    .replace(/\u2192/g, '->')
    .replace(/\u2022/g, '-')
    .replace(/\u2212/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A3/g, 'GBP ')
    .replace(/\u20AC/g, 'EUR ')
    .replace(/[^\x20-\x7E\n\r\t]/g, '');

type PdfDoc = import('pdf-lib').PDFDocument;
type PdfFont = import('pdf-lib').PDFFont;

async function createWriter(doc: PdfDoc) {
  const { StandardFonts, rgb } = await import('pdf-lib');
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const width = 595.28;
  const height = 841.89;
  const margin = 44;
  const maxWidth = width - margin * 2;
  let page = doc.addPage([width, height]);
  let y = height - margin;

  const ensure = (needed: number) => {
    if (y - needed < margin) {
      page = doc.addPage([width, height]);
      y = height - margin;
    }
  };

  const write = (text: string, font: PdfFont, size: number, gap = 9) => {
    const source = ascii(text).trim();
    if (!source) return;
    const words = source.split(/\s+/);
    let line = '';
    const lines: string[] = [];
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line) lines.push(line);
    for (const current of lines) {
      ensure(size + gap);
      page.drawText(current, { x: margin, y, size, font, color: rgb(0.08, 0.08, 0.08) });
      y -= size + gap;
    }
  };

  return {
    title: (text: string) => {
      write(text, bold, 21, 10);
      y -= 4;
    },
    heading: (text: string) => {
      y -= 8;
      write(text, bold, 13, 9);
    },
    body: (text: string) => write(text, regular, 9.5, 8.5),
    small: (text: string) => write(text, regular, 7.5, 7),
    pageBreak: () => {
      page = doc.addPage([width, height]);
      y = height - margin;
    },
    footer: (label: string) => {
      const text = ascii(label);
      page.drawText(text.slice(0, 110), {
        x: margin,
        y: 24,
        size: 7,
        font: regular,
        color: rgb(0.38, 0.38, 0.38),
      });
    },
  };
}

function addProfile(writer: Awaited<ReturnType<typeof createWriter>>, profile: StartupVisaProfile) {
  writer.heading(`${profile.country} — ${profile.programName}`);
  writer.body(`Authority: ${profile.authority}`);
  writer.body(`Route type: ${profile.routeType}`);
  writer.body(`Availability: ${profile.availability}`);
  writer.body(`Application availability: ${profile.applicationAvailability}`);
  writer.body(`Program status: ${profile.programStatus}`);
  writer.body(`Last verified: ${profile.lastVerified}`);
  if (profile.sourceUpdated) writer.body(`Official page last updated: ${profile.sourceUpdated}`);
  writer.body(`Official URLs: ${profile.officialUrls.join(' ; ')}`);
  writer.body(`Assessment: ${profile.assessment}`);
  writer.body(`Readiness: ${profile.readinessStatus}`);
  const fields: [string, string[]][] = [
    ['Official requirements', profile.officialRequirements],
    ['Program-specific requirements', profile.programSpecificRequirements],
    ['General recommendations', profile.generalRecommendations],
    ['Business-plan components', profile.businessPlanComponents],
    ['Government fees', profile.governmentFees],
    ['Processing times', profile.processingTimes],
    ['Required evidence', profile.requiredEvidence],
    ['Innovation criteria', profile.innovationCriteria],
    ['Alternative routes', profile.alternativeRoutes],
    ['Financial requirements', profile.financialRequirements],
    ['Incorporation requirements', profile.incorporationRequirements],
    ['Economic contribution expectations', profile.economicContribution],
    ['Application documents', profile.applicationDocuments],
    ['AIGAMERIA evidence', profile.aigameriaEvidence],
    ['Missing requirements / evidence', profile.missingRequirements],
  ];
  for (const [label, items] of fields) {
    writer.small(label.toUpperCase());
    for (const item of items) writer.body(`- ${item}`);
  }
  writer.small(profile.disclaimer);
  writer.pageBreak();
}

function writeEconomicImpactRegister(writer: Awaited<ReturnType<typeof createWriter>>) {
  const summary = getEconomicImpactSummary();
  writer.title('AIGAMERIA Economic Impact Evidence Register');
  writer.body(
    `As of ${ECONOMIC_EVIDENCE_AS_OF} | ${summary.totalItems} evidence items | ${summary.coveredCategories}/${summary.categoryCount} categories | completeness ${summary.completenessPct}%`
  );
  writer.body(
    'Actual verified AIGAMERIA economic contribution: 0. Evidence is separated into Verified fact, Documentary evidence, Founder declaration, Forecast / assumption, Unverified claim and Missing evidence. No projection is presented as achieved.'
  );
  writer.body(
    `Financial values: ${summary.financialValueCount} traced; Actual ${summary.financialValuesByBasis.Actual}, Projected ${summary.financialValuesByBasis.Projected}, Estimated ${summary.financialValuesByBasis.Estimated}. Model-derived values are USD; the £250,000 proposition remains GBP because no exchange rate is assumed.`
  );

  writer.heading('Category summaries');
  for (const category of summary.categorySummaries) {
    writer.small(
      `${category.category}: ${category.itemCount} items | verified ${category.verifiedFacts} | documentary ${category.documentaryEvidence} | founder ${category.founderDeclarations} | forecast ${category.forecasts} | unverified ${category.unverifiedClaims} | missing ${category.missingEvidenceItems} | completeness ${category.completenessPct}%`
    );
  }

  writer.heading('Missing-document warnings');
  for (const warning of summary.warnings) {
    writer.small(
      `${warning.id} | ${warning.category} | missing: ${warning.missingEvidence.join(' ; ')}`
    );
  }

  writer.heading('Evidence register');
  for (const item of ECONOMIC_IMPACT_EVIDENCE) {
    writer.heading(`${item.id} — ${item.category}`);
    writer.body(
      `Type: ${item.evidenceType} | Status: ${item.verificationStatus} | Confidence: ${item.confidence}`
    );
    writer.body(`Claim: ${item.claim}`);
    writer.body(
      `Date: ${item.evidenceDate} | Reporting period: ${item.reportingPeriod}`
    );
    writer.body(
      `Financial value: ${item.financialValue ? `${formatEconomicMoney(item.financialValue)} (${item.financialValue.basis})` : 'Not applicable'}`
    );
    writer.body(`Source: ${item.source} | URL: ${item.sourceUrl}`);
    writer.body(`Supporting document: ${item.supportingDocumentReference}`);
    writer.body(
      `Trace IDs: ${item.traceIds.join(', ')} | Dossier references: ${item.dossierReferences.join(', ')}`
    );
    writer.small(`Missing evidence requirements: ${item.missingEvidence.join(' ; ')}`);
    writer.small(`Reviewer notes: ${item.reviewerNotes}`);
  }

  if (summary.validationIssues.length === 0) {
    writer.small(
      'Validation: 0 issues — source URLs, dates, reporting periods, currencies, classifications, trace IDs and dossier references verified.'
    );
  } else {
    for (const issue of summary.validationIssues) {
      writer.small(`Validation issue: ${issue}`);
    }
  }
}

export async function generateSubmissionPdf(
  kind: SubmissionPdfKind,
  countryId?: string,
  generatedAt = new Date().toISOString()
): Promise<SubmissionPdfResult> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const writer = await createWriter(doc);
  const date = new Date(generatedAt);
  const stamp = Number.isNaN(date.getTime()) ? generatedAt : date.toISOString().slice(0, 10);
  const metadataDate = Number.isNaN(date.getTime())
    ? new Date('2026-12-22T00:00:00.000Z')
    : date;
  let title = 'AIGAMERIA Submission Dossier';
  let filename = `AIGAMERIA_Submission_${stamp}.pdf`;

  if (kind === 'full') {
    title = 'AIGAMERIA Global Business Plan — Submission Dossier';
    filename = `AIGAMERIA_Full_Business_Plan_Submission_${stamp}.pdf`;
    writer.title(title);
    writer.body('22-chapter international submission dossier for incubators, accelerators, venture funds, angel investors, startup-visa programmes and government innovation institutions.');
    writer.body(`Generated ${generatedAt} | Source: AIGAMERIA Business Plan v2.0 and 48 source chapters | Visa verification ${VISA_VERIFICATION_DATE}`);
    writer.body('Evidence classification: VERIFIED, PROJECTED, PLANNED, CONCEPT and PENDING VALIDATION are used throughout. No actual users, revenue, partners, funding or legal incorporation is claimed where not verified.');
    writer.pageBreak();
    for (const chapter of buildSubmissionChapters()) {
      writer.heading(`Chapter ${chapter.number} — ${chapter.title}`);
      writer.body(chapter.summary);
      writer.small(`${chapter.part} | Evidence: ${chapter.evidenceClassification} | Source chapters: ${chapter.sourceChapters.length ? chapter.sourceChapters.join(', ') : 'new submission research'}`);
      for (const block of chapter.blocks) {
        if (block.type === 'paragraph') writer.body(block.text);
        else if (block.type === 'subheading') writer.small(block.title);
        else if (block.type === 'bullets') for (const item of block.items) writer.body(`- ${item}`);
        else if (block.type === 'callout') {
          writer.small(block.title);
          writer.body(block.text);
        } else if (block.type === 'diagram') {
          writer.small(`${block.caption} — see interactive HTML dossier for the full diagram.`);
        } else if (block.type === 'table') {
          writer.small(block.caption);
          writer.small(block.headers.join(' | '));
          for (const row of block.rows.slice(0, 18)) writer.small(row.map(String).join(' | '));
          if (block.rows.length > 18) writer.small(`[${block.rows.length - 18} additional rows in the interactive HTML dossier]`);
        }
      }
      writer.pageBreak();
    }
    writer.pageBreak();
    writeEconomicImpactRegister(writer);
    writer.footer('AIGAMERIA — Full Business Plan Submission — evidence-labeled, pre-launch, no production deployment');
  } else if (kind === 'executive') {
    const summary = submissionFinancialSummary();
    const scenarios = runAllScenarios();
    title = 'AIGAMERIA Executive Summary — Submission Brief';
    filename = `AIGAMERIA_Executive_Summary_Submission_${stamp}.pdf`;
    writer.title(title);
    writer.body('International submission brief for startup incubators, accelerators, investors and innovation programmes.');
    writer.body(`Generated ${generatedAt} | Snapshot ${VISA_VERIFICATION_DATE} | Evidence-labeled; pre-launch.`);
    writer.heading('Company and opportunity');
    writer.body('AIGAMERIA is a Global Gaming Intelligence Company built around a permanently Free-to-User core: Gamer Intelligence Identity, Personal AI, AI Coach, Connected Network, Arena, Console Intelligence, HTML5 Archive, Game Sub, Economy OS, Creator Economy and B2B intelligence infrastructure.');
    writer.body('The contestable opportunity is bottom-up: $15.50B 2027 TAM, $6.40B 2027 SAM rising to $15.10B by 2031. The $216.9B 2026 consumer game software market is macro context, not AIGAMERIA TAM.');
    writer.heading('Financial reconciliation');
    writer.body(`Base Case: 2031 recognized revenue $${summary.y5Revenue.toLocaleString('en-US')} ; 2031 Exit ARR $${summary.y5ExitArr.toLocaleString('en-US')} ; 2037 recognized revenue $${summary.y11Revenue.toLocaleString('en-US')} ; 2037 EBITDA margin ${summary.y11EbitdaMargin.toFixed(1)}% ; peak cumulative negative FCF $${summary.peakFundingNeed.toLocaleString('en-US')}.`);
    writer.body('Recognized accrual revenue, Exit ARR (December MRR x 12), bookkeeping/cash receipts and funding are distinct. No actual user, revenue or funding records are fabricated.');
    writer.small('Three-scenario comparison');
    for (const key of ['conservative', 'base', 'aggressive'] as const) {
      const scenario = scenarios[key];
      writer.small(`${scenario.assumptions.label}: 2031 revenue $${scenario.annual[4].recognizedRevenue.toLocaleString('en-US')} ; 2037 revenue $${scenario.annual[10].recognizedRevenue.toLocaleString('en-US')} ; EBITDA breakeven ${scenario.ebitdaBreakevenYear ?? 'not in horizon'}.`);
    }
    writer.heading('The £250,000 investment proposition');
    writer.body('A £250,000 milestone-gated investment is proposed to fund a 9–12 month evidence phase: AI/RAG/Coach pilot build, legal/privacy/incorporation evidence, first B2B/creator pilots, cloud/security/observability and contingency. The instrument, valuation, equity and investor rights are not fixed here; no valuation or return is promised.');
    writer.small('Use of £250,000: AI product/RAG/engineering £112,500 (45%); legal/privacy/IP/corporate £50,000 (20%); creator/publisher/B2B pilot acquisition £37,500 (15%); cloud/security/observability £25,000 (10%); working capital/contingency £25,000 (10%).');
    writer.heading('Milestones unlocked');
    writer.body('M1 identity/consent pilot; M2 RAG and AI Coach pilot with evaluation and cost evidence; M3 first B2B/creator pilot evidence; M4 investor and visa evidence pack. All are milestones to be delivered, not achieved results.');
    writer.heading('Startup visa and host-country impact');
    writer.body(`Six country profiles are covered: ${STARTUP_VISA_PROFILES.map((profile) => `${profile.country} (${profile.programName})`).join('; ')}. Country-specific official sources and missing evidence are in the visa annexes. No universal eligibility is claimed.`);
    writer.body('Host-country benefits are projected future benefits, not actual contributions: technology innovation, AI/digital industry contribution, skilled employment, international revenue, local partnerships, knowledge transfer and R&D. No employees, local entity or local revenue are currently verified.');
    writer.body('Economic Impact Evidence Register: 30 evidence items across 12 categories; actual verified AIGAMERIA contribution is currently zero. Verified facts, documentary evidence, founder declarations, forecasts and assumptions, unverified claims and missing evidence stay separated, and every financial claim traces to a source, currency, reporting period and dossier chapter.');
    writer.footer('AIGAMERIA — Executive Summary Submission — no valuation, no committed funding, no fabricated traction');
  } else if (kind === 'visa-annex') {
    const profile = STARTUP_VISA_PROFILES.find((item) => item.id === countryId) ?? STARTUP_VISA_PROFILES[0];
    title = `AIGAMERIA Startup Visa Annex — ${profile.country}`;
    filename = `AIGAMERIA_Startup_Visa_Annex_${profile.id}_${stamp}.pdf`;
    writer.title(title);
    writer.body(`Official-source country profile | Last verified ${profile.lastVerified} | ${VISA_PROFILE_COUNT} country profiles in the dossier.`);
    writer.body('This is a planning and readiness annex, not legal or immigration advice and not an application or eligibility claim.');
    addProfile(writer, profile);
    writer.footer(`AIGAMERIA — Startup Visa Annex — ${profile.country} — official source verification ${VISA_VERIFICATION_DATE}`);
  } else if (kind === 'economic-impact') {
    title = 'AIGAMERIA Economic Impact Evidence Register';
    filename = `AIGAMERIA_Economic_Impact_Evidence_Register_${stamp}.pdf`;
    writeEconomicImpactRegister(writer);
    writer.footer('AIGAMERIA — Economic Impact Evidence Register — no actual contribution claimed without evidence');
  } else {
    title = 'AIGAMERIA Evidence & References Index';
    filename = `AIGAMERIA_Evidence_and_References_Index_${stamp}.pdf`;
    writer.title(title);
    writer.body(`Evidence and references index | Generated ${generatedAt} | Source register verification ${VISA_VERIFICATION_DATE}.`);
    writer.body('The index separates third-party market evidence, official immigration sources and internal business-plan evidence. It does not create evidence that is missing.');
    writer.heading('Official immigration and public policy sources');
    for (const profile of STARTUP_VISA_PROFILES) {
      writer.small(`${profile.country}: ${profile.officialUrls.join(' ; ')} — last verified ${profile.lastVerified}`);
    }
    writer.heading('Market, industry and competitor references');
    for (const reference of REFERENCES) {
      writer.small(`${reference.id} | ${reference.publisher} | ${reference.title} | ${reference.date} | ${reference.url}`);
    }
    writer.heading('Evidence and assumptions register');
    for (const evidence of EVIDENCE_REGISTER) {
      writer.small(`${evidence.id} | ${evidence.status} | ${evidence.domain} | ${evidence.claim} | ${evidence.source}`);
    }
    writer.heading('Missing information and application evidence');
    writer.body('Missing founder identity, nationality, residence, English-test evidence, incorporation, IP ownership, cap table, verified funding, users, revenue, product repositories, signed partners and local legal/tax advice remain pending. Country-specific missing evidence is listed in each visa annex.');
    writer.heading('Economic impact evidence register sources');
    const economic = getEconomicImpactSummary();
    writer.body(`${economic.totalItems} items across ${economic.coveredCategories} categories; ${economic.financialValueCount} financial values traced; actual verified contribution ${economic.actualVerifiedContributionCount}; missing-evidence items ${economic.missingEvidenceItemCount}.`);
    for (const item of ECONOMIC_IMPACT_EVIDENCE) {
      writer.small(`${item.id} | ${item.evidenceType} | ${item.sourceUrl} | trace ${item.traceIds.join(', ')} | dossier ${item.dossierReferences.join(', ')}${item.financialValue ? ` | ${formatEconomicMoney(item.financialValue)} ${item.financialValue.basis}` : ' | no financial value'}`);
    }
    writer.footer('AIGAMERIA — Evidence & References Index — source URLs and last verified dates retained');
  }

  doc.setTitle(title);
  doc.setAuthor('AIGAMERIA');
  doc.setSubject('AIGAMERIA submission dossier and evidence-labeled business plan');
  doc.setCreator('AIGAMERIA Submission Dossier Exporter');
  doc.setProducer('AIGAMERIA pdf-lib');
  doc.setKeywords(['AIGAMERIA', 'submission', 'evidence-labeled', 'offline-ready']);
  doc.setCreationDate(metadataDate);
  doc.setModificationDate(metadataDate);

  const bytes = await doc.save();
  const blob = new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' });
  return { kind, title, filename, blob, generatedAt, size: blob.size };
}

export function downloadSubmissionPdf(result: SubmissionPdfResult): void {
  const url = URL.createObjectURL(result.blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = result.filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
