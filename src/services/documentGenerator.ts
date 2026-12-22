import {
  BUSINESS_OS_AS_OF,
  BUSINESS_OS_VERSION,
  FINANCIAL_ASSUMPTIONS,
  FUNDING_ROUNDS,
  INITIATIVE_RECORDS,
  MILESTONE_RECORDS,
  PRODUCT_RECORDS,
  REVENUE_STREAM_RECORDS,
  buildBusinessOsSnapshot,
  type BusinessOsSnapshot,
} from '../data/businessOS';
import { getBusinessDatabase } from './businessDatabase';
import { getAllBusinessPlanChapters } from '../data/businessPlanChapters';
import {
  COMPLIANCE_MATRIX,
  LEGAL_RISK_REGISTER,
  LICENSING_DEPENDENCIES,
} from '../data/legalRisk';
import {
  buildMarketSizingModel,
  buildSegmentModels,
  COMPETITOR_PROFILES,
  MARKET_EVIDENCE,
  MARKET_ENTRY_RECOMMENDATIONS,
} from '../data/marketIntelligence';
import {
  PRODUCT_READINESS,
  TECHNOLOGY_ROADMAP,
} from '../data/productReadiness';
import { STRATEGY_DELIVERABLES } from '../data/revenueArchitecture';
import { runAllScenarios, buildBaseSensitivityMatrix } from '../model/financialModel';
import { buildExecutiveBrief, type ExecutiveBrief } from '../utils/executiveIntelligence';

export type BusinessDocumentFormat = 'DOCX' | 'PDF' | 'XLSX';

export interface BusinessDocumentDefinition {
  id: string;
  title: string;
  format: BusinessDocumentFormat;
  description: string;
  sourceRefs: string[];
}

export const BUSINESS_DOCUMENT_CATALOG: BusinessDocumentDefinition[] = [
  { id: 'executive-summary', title: 'Executive Summary', format: 'PDF', description: 'Evidence-aware executive summary with priorities, risks and investor readiness.', sourceRefs: ['businessOS snapshot', 'executiveIntelligence.ts'] },
  { id: 'full-business-plan', title: 'Full Business Plan', format: 'DOCX', description: 'Full 48-chapter business plan generated from the unified chapter and evidence source.', sourceRefs: ['chapters 1–48', 'businessOS.ts'] },
  { id: 'global-market-research', title: 'Global Market Research Report', format: 'DOCX', description: 'Sourced market evidence, bottom-up TAM/SAM/SOM and entry recommendations.', sourceRefs: ['marketIntelligence.ts', 'REFERENCES'] },
  { id: 'competitive-intelligence', title: 'Competitive Intelligence Report', format: 'DOCX', description: 'Competitor profiles, strengths, weaknesses, positioning and partnership boundaries.', sourceRefs: ['COMPETITIVE_MATRIX', 'COMPETITOR_PROFILES'] },
  { id: 'business-model', title: 'Business Model', format: 'DOCX', description: 'Free-to-User doctrine, revenue architecture and prioritization.', sourceRefs: ['revenueArchitecture.ts', 'businessOS.ts'] },
  { id: 'revenue-architecture', title: 'Revenue Architecture', format: 'DOCX', description: 'Five independent revenue buckets, twelve candidate engines and B2B pipeline assumptions.', sourceRefs: ['REVENUE_STREAM_RECORDS', 'revenueArchitecture.ts'] },
  { id: 'financial-model', title: 'Financial Model', format: 'XLSX', description: 'Reconciled 2027–2037 base scenarios, annual and monthly projections, sensitivity and assumptions.', sourceRefs: ['financialModel.ts', 'businessFinance.test.ts'] },
  { id: 'financial-assumptions-register', title: 'Financial Assumptions Register', format: 'XLSX', description: 'All scenario drivers with conservative/base/aggressive values, sources and classification.', sourceRefs: ['FINANCIAL_ASSUMPTIONS', 'SCENARIO_ASSUMPTIONS'] },
  { id: 'product-roadmap', title: 'Product Roadmap', format: 'DOCX', description: 'Twelve product pillars, readiness status, owners and next milestones.', sourceRefs: ['PRODUCT_READINESS', 'PRODUCT_RECORDS'] },
  { id: 'technology-roadmap', title: 'Technology Roadmap', format: 'DOCX', description: 'Dependency-aware technology tracks, reuse strategy and risks.', sourceRefs: ['TECHNOLOGY_ROADMAP', 'productReadiness.ts'] },
  { id: 'legal-risk-register', title: 'Legal and Risk Register', format: 'XLSX', description: 'Compliance matrix, legal risks, licensing dependencies and retention policies.', sourceRefs: ['LEGAL_RISK_REGISTER', 'COMPLIANCE_MATRIX'] },
  { id: 'funding-strategy', title: 'Funding Strategy', format: 'DOCX', description: 'Illustrative uncommitted funding tranches and milestone gates.', sourceRefs: ['FUNDING_ROUNDS', 'financialModel.ts'] },
  { id: 'investor-pitch-deck', title: 'Investor Pitch Deck', format: 'PDF', description: 'Concise investor presentation with validated claims and clearly labeled projections.', sourceRefs: ['executiveIntelligence.ts', 'businessOS snapshot'] },
  { id: 'five-year-operating-plan', title: 'Five-Year Operating Plan', format: 'DOCX', description: '2027–2031 priorities, initiatives, milestones, owners and acceptance gates.', sourceRefs: ['INITIATIVE_RECORDS', 'MILESTONE_RECORDS'] },
  { id: 'ten-year-strategic-vision', title: 'Ten-Year Strategic Vision', format: 'DOCX', description: '2027–2037 strategic phases and long-term intelligence-infrastructure ambition.', sourceRefs: ['MILESTONE_RECORDS', 'STRATEGY_DELIVERABLES'] },
];

export interface DocumentTable {
  headers: string[];
  rows: (string | number)[][];
}

export interface DocumentSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  tables?: DocumentTable[];
}

export interface DocumentContent {
  id: string;
  title: string;
  subtitle: string;
  generatedAt: string;
  version: string;
  asOf: string;
  sections: DocumentSection[];
}

const fmtUsd = (value: number) => {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
  return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
};

const metadataSection = (snapshot: BusinessOsSnapshot, generatedAt: string): DocumentSection => ({
  heading: 'Document control and evidence notice',
  paragraphs: [
    `AIGAMERIA Business OS version ${BUSINESS_OS_VERSION}; snapshot as of ${snapshot.asOf}; document generated ${generatedAt}.`,
    'Status terms are meaningful: VERIFIED FACT, MEASURED DATA, THIRD-PARTY EVIDENCE, MANAGEMENT ASSUMPTION, FORECAST, STRATEGIC HYPOTHESIS and PENDING VALIDATION are not interchangeable.',
  ],
  bullets: [
    'Verified active users: Not Connected.',
    'Revenue actuals: Not Connected.',
    'Live-verified product pillars: 0 of 12.',
    'Signed partners: 0; signed investors: 0.',
    'No legal compliance certification is claimed without qualified counsel review.',
  ],
});

export function buildDocumentContent(
  id: string,
  snapshot: BusinessOsSnapshot = buildBusinessOsSnapshot(),
  brief: ExecutiveBrief = buildExecutiveBrief(snapshot),
  generatedAt = new Date().toISOString()
): DocumentContent {
  const definition = BUSINESS_DOCUMENT_CATALOG.find((document) => document.id === id);
  if (!definition) throw new Error(`Unknown business document: ${id}`);
  const sections: DocumentSection[] = [metadataSection(snapshot, generatedAt)];

  if (id === 'executive-summary' || id === 'investor-pitch-deck') {
    sections.push({
      heading: 'Executive thesis',
      paragraphs: [brief.headline, brief.summary],
      bullets: brief.findings.map((finding) => `${finding.title}: ${finding.reasoning}`),
    });
    sections.push({
      heading: 'Priorities and risks',
      bullets: [
        ...brief.priorities.map((priority) => `${priority.initiativeId}: ${priority.title} — ${priority.why}`),
        ...brief.risks.map((risk) => `${risk.id} — ${risk.severity}: ${risk.title}`),
      ],
    });
    sections.push({ heading: 'Investor readiness', paragraphs: [brief.investorReadiness.evidence], bullets: brief.investorReadiness.gaps });
  } else if (id === 'full-business-plan') {
    const chapters = getAllBusinessPlanChapters();
    sections.push({
      heading: 'Complete business plan structure',
      paragraphs: [`${chapters.length} chapters across Executive Foundation, Ecosystem Architecture, GTM, Finance and Appendices.`],
      bullets: chapters.map((chapter) => `Chapter ${chapter.number}: ${chapter.title} — ${chapter.summary}`),
    });
    sections.push({
      heading: 'Evidence and audit architecture',
      paragraphs: [brief.summary],
      bullets: brief.inconsistencies,
    });
  } else if (id === 'global-market-research') {
    const market = buildMarketSizingModel();
    sections.push({ heading: 'Market sizing model', paragraphs: [market.method, market.limitation], tables: [{ headers: ['Metric', 'Value'], rows: [['Macro 2026 context (not TAM)', '$216.9B'], ['2027 TAM', '$15.50B'], ['2027 SAM', '$6.40B'], ['2031 SAM', '$15.10B'], ['2031 Base SOM', fmtUsd(market.baseSom2031)], ['Base SOM share of 2031 SAM', `${market.baseSomShareOfSam2031Pct.toFixed(2)}%`]] }] });
    sections.push({ heading: 'Contestable segments', tables: [{ headers: ['Segment', '2027 TAM', '2027 SAM', '2031 SAM', 'Base SOM'], rows: buildSegmentModels().map((segment) => [segment.name, fmtUsd(segment.tam2027 * 1_000_000_000), fmtUsd(segment.sam2027 * 1_000_000_000), fmtUsd(segment.sam2031 * 1_000_000_000), segment.modeledSom2031 === null ? 'Bundled' : fmtUsd(segment.modeledSom2031)]) }] });
    sections.push({ heading: 'Source register', tables: [{ headers: ['ID', 'Publisher', 'Metric', 'Source URL', 'Retrieval date'], rows: MARKET_EVIDENCE.map((item) => [item.id, item.publisher, item.metricCited, item.sourceUrl, item.retrievalDate]) }] });
    sections.push({ heading: 'Entry recommendations', bullets: MARKET_ENTRY_RECOMMENDATIONS.map((entry) => `${entry.stage} (${entry.timing}): ${entry.recommendation} Gate: ${entry.gate}`) });
  } else if (id === 'competitive-intelligence') {
    sections.push({ heading: 'Competitive profiles', tables: [{ headers: ['Competitor', 'Category', 'Threat', 'Weakness', 'Where AIGAMERIA competes', 'Where to partner'], rows: COMPETITOR_PROFILES.map((item) => [item.name, item.category, item.threat, item.weaknesses, item.whereAigameriaCompetes, item.whereAigameriaPartners]) }] });
    sections.push({ heading: 'Structural positioning', bullets: ['AIGAMERIA is hardware/storefront-neutral; incumbents are tied to a platform, GPU, OS or storefront.', 'Creators and indie studios can improve RAG precision through attributed content.', 'B2B studio churn visibility is the differentiated commercial loop.'] });
  } else if (id === 'business-model' || id === 'revenue-architecture') {
    sections.push({ heading: 'Free-to-User economics and revenue architecture', paragraphs: ['Basic identity, discovery, guidance, squad matching and browser play remain Free-to-User. Commercial cash flows come from optional Pro, B2B studio SaaS, APIs, ethical ads/affiliate and creator marketplace take. No token or speculative asset is required.'], bullets: ['Consumer Pro is Priority 0 for launch revenue.', 'B2B Studio SaaS, Developer APIs and ethical ads/affiliate are Priority 1 validation engines.', 'Creator/marketplace, Game Sub B2B licensing and Arena sponsorships are Priority 2.', 'Enterprise OEM, cloud hosting and paid-entry Arena are Priority 3 or excluded from Base Case.', 'Future token/financial services are experimental and non-prerequisite.'] });
    sections.push({ heading: 'Revenue streams and model mapping', tables: [{ headers: ['ID', 'Revenue stream', 'Financial bucket', 'Modeled independently', 'Treatment'], rows: REVENUE_STREAM_RECORDS.map((stream) => [stream.id, stream.name, stream.financialBucket ?? 'Excluded / deferred', stream.modeledIndependently ? 'Yes' : 'No', stream.treatment]) }] });
  } else if (id === 'financial-model') {
    const scenarios = runAllScenarios();
    sections.push({ heading: 'Reconciled model summary', paragraphs: ['Recognized accrual revenue, Exit ARR, Bookings and Cash Receipts are distinct. All outputs are PROJECTED from first-principles formulas; Base Case 2031 recognized revenue remains $20.96M.'], tables: [{ headers: ['Scenario', '2031 recognized revenue', '2031 Exit ARR', '2037 recognized revenue', '2037 EBITDA', 'EBITDA breakeven', 'Peak negative FCF'], rows: (['conservative', 'base', 'aggressive'] as const).map((key) => { const scenario = scenarios[key]; return [scenario.assumptions.label, fmtUsd(scenario.annual[4].recognizedRevenue), fmtUsd(scenario.annual[4].exitArr), fmtUsd(scenario.annual[10].recognizedRevenue), fmtUsd(scenario.annual[10].ebitda), scenario.ebitdaBreakevenYear ?? 'Not in horizon', fmtUsd(scenario.peakCumulativeNegativeFcf)]; }) }] });
    sections.push({ heading: 'Assumptions and sensitivity', tables: [{ headers: ['Assumption', 'Base value', 'Unit'], rows: FINANCIAL_ASSUMPTIONS.map((assumption) => [assumption.label, assumption.baseValue, assumption.unit]) }, { headers: ['Sensitivity', 'Shock', 'Y5 revenue', 'Y5 EBITDA', 'Peak funding need'], rows: buildBaseSensitivityMatrix().map((row) => [row.parameter, row.variationLabel, fmtUsd(row.y5RecognizedRevenue), fmtUsd(row.y5Ebitda), fmtUsd(row.peakFundingNeed)]) }] });
  } else if (id === 'financial-assumptions-register') {
    sections.push({ heading: 'Scenario assumptions', tables: [{ headers: ['ID', 'Assumption', 'Conservative', 'Base', 'Aggressive', 'Unit', 'Evidence'], rows: FINANCIAL_ASSUMPTIONS.map((assumption) => [assumption.id, assumption.label, assumption.conservativeValue, assumption.baseValue, assumption.aggressiveValue, assumption.unit, assumption.evidenceClassification]) }] });
    sections.push({ heading: 'Assumption governance', bullets: ['Changing a sensitive financial assumption requires human approval.', 'Forecast values are not actual results.', 'Monte Carlo and stress tests use documented bounds and are labeled as models.'] });
  } else if (id === 'product-roadmap') {
    sections.push({ heading: 'Product portfolio readiness', tables: [{ headers: ['ID', 'Product', 'Readiness', 'Owner', 'Verified implemented', 'Next milestone'], rows: PRODUCT_READINESS.map((product) => [product.id, product.name, product.readinessStatus, 'Product lead', product.verifiedImplemented ? 'Yes' : 'No', product.nextMilestone]) }] });
    sections.push({ heading: 'Portfolio status', paragraphs: [`${snapshot.productStatus.totalPillars} pillars: ${snapshot.productStatus.planned} planned, ${snapshot.productStatus.concept} concept, ${snapshot.productStatus.liveVerified} live-verified. No product is labeled production-ready merely because a roadmap exists.`] });
  } else if (id === 'technology-roadmap') {
    sections.push({ heading: 'Dependency-aware technology roadmap', tables: [{ headers: ['ID', 'Track', 'Priority', 'Dependencies', 'Build vs reuse', 'Risk'], rows: TECHNOLOGY_ROADMAP.map((track) => [track.id, track.track, track.priority, track.dependencies, track.buildVsReuse, track.risk]) }] });
  } else if (id === 'legal-risk-register') {
    sections.push({ heading: 'Compliance matrix', tables: [{ headers: ['ID', 'Domain', 'Regimes', 'Guardrail', 'Launch blocker', 'Classification'], rows: COMPLIANCE_MATRIX.map((row) => [row.id, row.domain, row.regimes, row.operationalGuardrail, row.launchBlockerStatus, row.evidenceClassification]) }] });
    sections.push({ heading: 'Legal risk register', tables: [{ headers: ['ID', 'Risk', 'Severity', 'Probability', 'Owner', 'Launch blocker'], rows: LEGAL_RISK_REGISTER.map((risk) => [risk.id, risk.description, risk.severity, risk.probability, risk.owner, risk.launchBlocker]) }] });
    sections.push({ heading: 'Licensing dependencies', tables: [{ headers: ['ID', 'Dependency', 'Status', 'Owner', 'Launch gate'], rows: LICENSING_DEPENDENCIES.map((item) => [item.id, item.dependency, item.status, item.owner, item.launchGate]) }] });
  } else if (id === 'funding-strategy') {
    const base = runAllScenarios().base;
    sections.push({ heading: 'Illustrative uncommitted funding tranches', paragraphs: ['No term sheet, valuation, investor commitment or guaranteed return is asserted. Tranches are planning envelopes derived from the cash-burn model.'], tables: [{ headers: ['Round', 'Month', 'Amount', 'Status'], rows: FUNDING_ROUNDS.map((round) => [round.label, round.month, fmtUsd(round.amount), 'Illustrative / uncommitted']) }] });
    sections.push({ heading: 'Cash requirement', paragraphs: [`Base peak cumulative negative free cash flow: ${fmtUsd(base.peakCumulativeNegativeFcf)}; illustrative target capital: ${fmtUsd(base.totalTargetCapitalRaisedY1toY5)}; EBITDA breakeven: ${base.ebitdaBreakevenYear ? `FY ${base.ebitdaBreakevenYear}` : 'not in horizon'}.`] });
  } else if (id === 'five-year-operating-plan') {
    sections.push({ heading: 'Operating priorities and milestones', tables: [{ headers: ['ID', 'Initiative', 'Owner', 'Due horizon', 'Approval required', 'Risk alert'], rows: INITIATIVE_RECORDS.map((item) => [item.id, item.title, item.owner, item.dueHorizon, item.approvalRequired ? 'Yes' : 'No', item.riskAlert ?? 'None']) }] });
    sections.push({ heading: 'Stage-gated milestones', tables: [{ headers: ['ID', 'Phase', 'Horizon', 'Commitment', 'Success metric', 'Acceptance gate'], rows: MILESTONE_RECORDS.map((item) => [item.id, item.phase, item.horizon, item.commitmentType, item.successMetric, item.acceptanceCriteria]) }] });
  } else if (id === 'ten-year-strategic-vision') {
    sections.push({ heading: 'Strategic phases and long-term ambition', bullets: MILESTONE_RECORDS.map((item) => `${item.phase} (${item.horizon}): ${item.deliverable} — ${item.acceptanceCriteria}`), paragraphs: ['The 2032–2037 horizon is a long-term strategic ambition, not an assertion of current capability. It depends on retention, unit-cost and governance gates.'] });
    sections.push({ heading: 'Strategy deliverables', tables: [{ headers: ['ID', 'Deliverable', 'Horizon', 'Summary', 'Evidence'], rows: STRATEGY_DELIVERABLES.map((item) => [item.id, item.title, item.horizon, item.summary, item.evidenceClassification]) }] });
  }

  return {
    id: definition.id,
    title: definition.title,
    subtitle: definition.description,
    generatedAt,
    version: `1.0.${snapshot.asOf.replace(/-/g, '')}`,
    asOf: snapshot.asOf,
    sections,
  };
}

export interface GeneratedBusinessDocument {
  id: string;
  title: string;
  format: BusinessDocumentFormat;
  mimeType: string;
  filename: string;
  blob: Blob;
  version: string;
  generatedAt: string;
  asOf: string;
  size: number;
}

const MIME: Record<BusinessDocumentFormat, string> = {
  DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  PDF: 'application/pdf',
  XLSX: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

const EXT: Record<BusinessDocumentFormat, string> = { DOCX: 'docx', PDF: 'pdf', XLSX: 'xlsx' };

function safeFilePart(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]+/g, '_');
}

async function generateDocx(content: DocumentContent): Promise<Blob> {
  const docx = await import('docx');
  const { Document, Packer, Paragraph, TextRun, HeadingLevel } = docx;
  const children: InstanceType<typeof Paragraph>[] = [];
  children.push(new Paragraph({ text: content.title, heading: HeadingLevel.TITLE }));
  children.push(new Paragraph({ children: [new TextRun({ text: content.subtitle, italics: true })] }));
  children.push(new Paragraph({ text: `Generated: ${content.generatedAt} | Version: ${content.version} | Snapshot: ${content.asOf}` }));
  for (const section of content.sections) {
    children.push(new Paragraph({ text: section.heading, heading: HeadingLevel.HEADING_1 }));
    for (const paragraph of section.paragraphs ?? []) {
      children.push(new Paragraph({ children: [new TextRun(paragraph)] }));
    }
    for (const bullet of section.bullets ?? []) {
      children.push(new Paragraph({ text: bullet, bullet: { level: 0 } }));
    }
    for (const table of section.tables ?? []) {
      children.push(new Paragraph({ children: [new TextRun({ text: table.headers.join(' | '), bold: true })] }));
      for (const row of table.rows) {
        children.push(new Paragraph({ children: [new TextRun(row.map(String).join(' | '))] }));
      }
    }
  }
  const document = new Document({ sections: [{ children }] });
  return Packer.toBlob(document);
}

function pdfSafe(value: string): string {
  return value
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
    .replace(/[^\x20-\x7E\n\r\t]/g, '');
}

async function generatePdf(content: DocumentContent): Promise<Blob> {
  const pdf = await import('pdf-lib');
  const { PDFDocument, StandardFonts, rgb } = pdf;
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const width = 595.28;
  const height = 841.89;
  const margin = 48;
  const maxWidth = width - margin * 2;
  let page = doc.addPage([width, height]);
  let y = height - margin;

  const addPageIfNeeded = (lineHeight: number) => {
    if (y - lineHeight < margin) {
      page = doc.addPage([width, height]);
      y = height - margin;
    }
  };

  const drawWrapped = (text: string, font: typeof regular, size: number, gap: number) => {
    const paragraphs = pdfSafe(text).split(/\n/);
    for (const paragraph of paragraphs) {
      const words = paragraph.split(/\s+/).filter(Boolean);
      let line = '';
      for (const word of words) {
        const candidate = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(candidate, size) > maxWidth && line) {
          addPageIfNeeded(size + gap);
          page.drawText(line, { x: margin, y, size, font, color: rgb(0.08, 0.08, 0.08) });
          y -= size + gap;
          line = word;
        } else {
          line = candidate;
        }
      }
      if (line) {
        addPageIfNeeded(size + gap);
        page.drawText(line, { x: margin, y, size, font, color: rgb(0.08, 0.08, 0.08) });
        y -= size + gap;
      }
    }
  };

  drawWrapped(content.title, bold, 21, 10);
  drawWrapped(content.subtitle, regular, 10, 8);
  drawWrapped(`Generated ${content.generatedAt} | Version ${content.version} | Snapshot ${content.asOf}`, regular, 8, 8);
  y -= 8;
  for (const section of content.sections) {
    drawWrapped(section.heading, bold, 13, 8);
    for (const paragraph of section.paragraphs ?? []) {
      drawWrapped(paragraph, regular, 9.5, 9);
    }
    for (const bullet of section.bullets ?? []) {
      drawWrapped(`- ${bullet}`, regular, 9, 8);
    }
    for (const table of section.tables ?? []) {
      drawWrapped(table.headers.join(' | '), bold, 8.5, 8);
      for (const row of table.rows) {
        drawWrapped(row.map(String).join(' | '), regular, 8, 7.5);
      }
    }
    y -= 6;
  }
  const bytes = await doc.save();
  return new Blob([bytes as unknown as BlobPart], { type: MIME.PDF });
}

async function generateXlsx(content: DocumentContent): Promise<Blob> {
  interface Sheet {
    addRow(row: unknown[]): void;
    getColumn(index: number): { width: number };
  }
  interface Workbook {
    addWorksheet(name: string): Sheet;
    xlsx: { writeBuffer(): Promise<ArrayBuffer> };
  }
  interface ExcelModule { Workbook: new () => Workbook; }
  const imported = await import('exceljs');
  const module = imported as unknown as { default?: ExcelModule } & ExcelModule;
  const ExcelJS = module.default ?? module;
  const workbook = new ExcelJS.Workbook();
  const meta = workbook.addWorksheet('Document Control');
  meta.addRow(['Title', content.title]);
  meta.addRow(['Subtitle', content.subtitle]);
  meta.addRow(['Generated', content.generatedAt]);
  meta.addRow(['Version', content.version]);
  meta.addRow(['Snapshot as of', content.asOf]);
  meta.addRow(['Evidence notice', 'Not Connected actuals remain Not Connected; projections are labeled.']);
  meta.getColumn(1).width = 24;
  meta.getColumn(2).width = 100;

  for (const section of content.sections) {
    if (!section.tables?.length && !section.bullets?.length) continue;
    const sheet = workbook.addWorksheet(safeFilePart(section.heading).slice(0, 28) || 'Data');
    for (const paragraph of section.paragraphs ?? []) sheet.addRow([paragraph]);
    for (const table of section.tables ?? []) {
      sheet.addRow([]);
      sheet.addRow(table.headers);
      for (const row of table.rows) sheet.addRow(row);
    }
    for (const bullet of section.bullets ?? []) sheet.addRow([bullet]);
    sheet.getColumn(1).width = 48;
    sheet.getColumn(2).width = 30;
    sheet.getColumn(3).width = 22;
    sheet.getColumn(4).width = 22;
    sheet.getColumn(5).width = 22;
  }
  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer as unknown as BlobPart], { type: MIME.XLSX });
}

export async function generateBusinessDocument(
  id: string,
  snapshot: BusinessOsSnapshot = buildBusinessOsSnapshot(),
  generatedAt = new Date().toISOString()
): Promise<GeneratedBusinessDocument> {
  const definition = BUSINESS_DOCUMENT_CATALOG.find((document) => document.id === id);
  if (!definition) throw new Error(`Unknown business document: ${id}`);
  const brief = buildExecutiveBrief(snapshot);
  const content = buildDocumentContent(id, snapshot, brief, generatedAt);
  let blob: Blob;
  if (definition.format === 'DOCX') blob = await generateDocx(content);
  else if (definition.format === 'PDF') blob = await generatePdf(content);
  else blob = await generateXlsx(content);
  return {
    id: definition.id,
    title: definition.title,
    format: definition.format,
    mimeType: MIME[definition.format],
    filename: `AIGAMERIA_${safeFilePart(definition.title)}_${content.version}.${EXT[definition.format]}`,
    blob,
    version: content.version,
    generatedAt: content.generatedAt,
    asOf: content.asOf,
    size: blob.size,
  };
}

export async function generateAndRecordBusinessDocument(
  id: string,
  snapshot: BusinessOsSnapshot = buildBusinessOsSnapshot(),
  actor = 'Local user'
): Promise<GeneratedBusinessDocument> {
  const generated = await generateBusinessDocument(id, snapshot);
  const db = getBusinessDatabase();
  await db.save(
    'documents',
    `DOC-${generated.id}`,
    {
      id: `DOC-${generated.id}`,
      title: generated.title,
      format: generated.format,
      filename: generated.filename,
      version: generated.version,
      generatedAt: generated.generatedAt,
      asOf: generated.asOf,
      mimeType: generated.mimeType,
      size: generated.size,
      evidenceClassification: 'FORECAST',
      status: 'Generated',
      owner: actor,
      source: 'Unified Business OS document generator',
    },
    { actor, note: `Generated ${generated.format} from Business OS snapshot ${generated.asOf}` }
  );
  return generated;
}
