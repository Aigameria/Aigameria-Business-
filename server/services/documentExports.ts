import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type { UkBusinessPlanSection } from '../../src/data/ukBusinessPlan';
import type { UkThreeYearModel } from '../../src/data/ukFinancialModel';

const asciiSafe = (value: string): string =>
  value
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00a3/g, 'GBP ')
    .replace(/\u2026/g, '...')
    .replace(/[^\x09\x0a\x0d\x20-\x7e]/g, '?');

const formatMoney = (value: number, currency = 'USD'): string =>
  `${currency} ${Math.round(value).toLocaleString('en-US')}`;

class SimplePdf {
  private page!: PDFPage;
  private readonly margin = 48;
  private readonly fontSize = 10;
  private y = 0;

  private constructor(
    readonly pdf: PDFDocument,
    private readonly font: PDFFont,
    private readonly bold: PDFFont
  ) {}

  static async create(): Promise<SimplePdf> {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    return new SimplePdf(pdf, font, bold);
  }

  addPage(): void {
    this.page = this.pdf.addPage([595.28, 841.89]);
    this.y = 841.89 - this.margin;
  }

  ensureSpace(height: number): void {
    if (this.y - height < this.margin + 20) this.addPage();
  }

  wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
    const safe = asciiSafe(text);
    const lines: string[] = [];
    for (const paragraph of safe.split(/\r?\n/)) {
      const words = paragraph.split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        lines.push('');
        continue;
      }
      let current = '';
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
          current = candidate;
        } else {
          if (current) lines.push(current);
          if (font.widthOfTextAtSize(word, size) > maxWidth) {
            let chunk = '';
            for (const char of word) {
              if (font.widthOfTextAtSize(chunk + char, size) > maxWidth) {
                lines.push(chunk);
                chunk = char;
              } else {
                chunk += char;
              }
            }
            current = chunk;
          } else {
            current = word;
          }
        }
      }
      if (current) lines.push(current);
    }
    return lines;
  }

  text(
    value: string,
    options: { size?: number; bold?: boolean; color?: [number, number, number]; indent?: number } = {}
  ): void {
    const size = options.size ?? this.fontSize;
    const font = options.bold ? this.bold : this.font;
    const maxWidth = 595.28 - this.margin * 2 - (options.indent ?? 0);
    const lines = this.wrap(value, font, size, maxWidth);
    const lineHeight = size * 1.4;
    for (const line of lines) {
      this.ensureSpace(lineHeight);
      this.page.drawText(line, {
        x: this.margin + (options.indent ?? 0),
        y: this.y - size,
        size,
        font,
        color: options.color ? rgb(...options.color) : rgb(0.1, 0.12, 0.16),
      });
      this.y -= lineHeight;
    }
  }

  heading(value: string, size = 16): void {
    this.ensureSpace(size * 2.2);
    this.y -= 6;
    this.text(value, { size, bold: true, color: [0.15, 0.2, 0.35] });
    this.y -= 2;
  }

  space(amount = 8): void {
    this.y -= amount;
    if (this.y < this.margin + 20) this.addPage();
  }

  table(headers: string[], rows: string[][], widths: number[]): void {
    const available = 595.28 - this.margin * 2;
    const total = widths.reduce((sum, value) => sum + value, 0);
    const columns = widths.map((width) => (width / total) * available);
    const bodySize = 7.5;
    const drawRow = (cells: string[], bold: boolean, fill?: [number, number, number]) => {
      const font = bold ? this.bold : this.font;
      const wrapped = cells.map((cell, index) => this.wrap(cell, font, bodySize, columns[index] - 6));
      const height = Math.max(...wrapped.map((lines) => lines.length)) * 10 + 6;
      this.ensureSpace(height);
      const top = this.y;
      let x = this.margin;
      if (fill) {
        this.page.drawRectangle({
          x: this.margin,
          y: top - height,
          width: available,
          height,
          color: rgb(...fill),
        });
      }
      for (let index = 0; index < cells.length; index += 1) {
        let lineY = top - 10;
        for (const line of wrapped[index]) {
          this.page.drawText(line, {
            x: x + 3,
            y: lineY,
            size: bodySize,
            font,
            color: rgb(0.1, 0.12, 0.16),
          });
          lineY -= 10;
        }
        x += columns[index];
      }
      this.y = top - height;
      this.page.drawLine({
        start: { x: this.margin, y: this.y },
        end: { x: this.margin + available, y: this.y },
        thickness: 0.5,
        color: rgb(0.8, 0.82, 0.86),
      });
    };
    drawRow(headers, true, [0.93, 0.95, 0.98]);
    for (const row of rows) drawRow(row, false);
    this.space(8);
  }

  async save(pageLabel: string): Promise<Buffer> {
    const pages = this.pdf.getPages();
    pages.forEach((page, index) => {
      page.drawText(asciiSafe(`${pageLabel} - page ${index + 1} of ${pages.length}`), {
        x: this.margin,
        y: 24,
        size: 8,
        font: this.font,
        color: rgb(0.4, 0.43, 0.48),
      });
    });
    this.pdf.setTitle(asciiSafe(pageLabel));
    this.pdf.setProducer('AIGAMERIA Business OS');
    this.pdf.setCreationDate(new Date());
    return Buffer.from(await this.pdf.save());
  }
}

export async function buildBusinessPlanPdf(
  sections: UkBusinessPlanSection[],
  generatedAt: string
): Promise<Buffer> {
  const doc = await SimplePdf.create();
  doc.addPage();
  doc.heading('AIGAMERIA UK Business Plan 2027-2029', 22);
  doc.text('23-section evidence-labelled plan for Innovator Founder endorsement preparation.');
  doc.space(6);
  doc.text(`Generated: ${generatedAt}`);
  doc.text(`Sections: ${sections.length}. Status: DRAFT - FOUNDER REVIEW REQUIRED; not submitted.`);
  doc.space(8);
  doc.text(
    'No actual users, revenue, funding, signed partners, incorporation, patent or market leadership is claimed. Projections are labelled. The GBP 250,000 request is proposed and not secured. This document is not legal or immigration advice.'
  );
  for (const section of sections) {
    doc.addPage();
    doc.heading(`${section.number}. ${section.title}`, 15);
    doc.text(`Evidence label: ${section.evidenceLabel}`, { bold: true, size: 9 });
    doc.space(4);
    doc.text(section.summary, { bold: true });
    doc.space(4);
    for (const paragraph of section.paragraphs) doc.text(paragraph);
    doc.space(4);
    for (const bullet of section.bullets) doc.text(`- ${bullet}`, { indent: 8 });
    doc.space(4);
    doc.text(`Evidence references: ${section.evidenceRefs.join(', ')}`, { size: 8.5 });
    doc.text(`Missing evidence: ${section.missingEvidence.join('; ')}`, { size: 8.5 });
  }
  return doc.save('AIGAMERIA UK Business Plan');
}

export async function buildBusinessPlanDocx(
  sections: UkBusinessPlanSection[],
  generatedAt: string
): Promise<Buffer> {
  const children: Paragraph[] = [
    new Paragraph({
      text: 'AIGAMERIA UK Business Plan 2027-2029',
      heading: HeadingLevel.TITLE,
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Generated ${generatedAt}. DRAFT - FOUNDER REVIEW REQUIRED. Not submitted.`,
          bold: true,
        }),
      ],
    }),
    new Paragraph(
      'No actual users, revenue, funding, signed partners, incorporation, patent or market leadership is claimed. Projections are labelled. The GBP 250,000 request is proposed and not secured. Not legal or immigration advice.'
    ),
  ];
  for (const section of sections) {
    children.push(
      new Paragraph({
        text: `${section.number}. ${section.title}`,
        heading: HeadingLevel.HEADING_1,
      }),
      new Paragraph({
        children: [new TextRun({ text: `Evidence label: ${section.evidenceLabel}`, bold: true })],
      }),
      new Paragraph({ children: [new TextRun({ text: section.summary, bold: true })] })
    );
    for (const paragraph of section.paragraphs) children.push(new Paragraph(paragraph));
    for (const bullet of section.bullets) {
      children.push(new Paragraph({ text: bullet, bullet: { level: 0 } }));
    }
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Evidence references: ${section.evidenceRefs.join(', ')}`,
            size: 18,
          }),
        ],
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `Missing evidence: ${section.missingEvidence.join('; ')}`,
            size: 18,
          }),
        ],
      })
    );
  }
  const document = new Document({
    creator: 'AIGAMERIA Business OS',
    title: 'AIGAMERIA UK Business Plan 2027-2029',
    sections: [{ children }],
  });
  return Buffer.from(await Packer.toBuffer(document));
}

export async function buildFinancialModelPdf(
  model: UkThreeYearModel,
  generatedAt: string
): Promise<Buffer> {
  const doc = await SimplePdf.create();
  doc.addPage();
  doc.heading('AIGAMERIA UK Three-Year Financial Model 2027-2029', 20);
  doc.text(`Scenario: ${model.scenario.toUpperCase()} (${model.scenarioKey})`);
  doc.text(`Generated: ${generatedAt}`);
  doc.space(6);
  doc.text(
    'FORECAST ONLY. No actual revenue, contracted revenue, secured funding or audited accounts are claimed. USD projections and the proposed GBP 250,000 request are kept separate. The GBP 250,000 request is proposed and not secured.'
  );
  doc.space(10);
  doc.heading('Evidence separation', 14);
  for (const [key, value] of Object.entries(model.evidenceStatus)) {
    doc.text(`${key}: ${value}`, { size: 9 });
  }
  doc.space(8);
  doc.heading('Forecast table', 14);
  doc.table(
    ['Year', 'Ending MAU', 'Revenue', 'Gross profit', 'EBITDA', 'Ending cash'],
    model.years.map((year) => [
      String(year.year),
      Math.round(year.endingMau).toLocaleString('en-US'),
      formatMoney(year.recognizedRevenue),
      formatMoney(year.grossProfit),
      formatMoney(year.ebitda),
      formatMoney(year.endingCash),
    ]),
    [0.7, 1, 1.2, 1.2, 1.1, 1.2]
  );
  doc.heading('Cash flow and simplified balance sheet', 14);
  doc.table(
    ['Year', 'Operating CF', 'Capex', 'Financing CF', 'Ending cash', 'Total assets', 'Total L&E'],
    model.years.map((year) => [
      String(year.year),
      formatMoney(year.operatingCashFlow),
      formatMoney(year.capex),
      formatMoney(year.financingCashFlow),
      formatMoney(year.endingCash),
      formatMoney(year.projectedBalanceSheet.totalAssets),
      formatMoney(year.projectedBalanceSheet.totalLiabilitiesAndEquity),
    ]),
    [0.6, 1.1, 0.9, 1.1, 1.1, 1.1, 1.1]
  );
  doc.heading('Revenue by stream', 14);
  doc.table(
    ['Stream', '2027', '2028', '2029'],
    model.revenueStreams.map((stream) => [
      stream.label,
      formatMoney(stream.year2027),
      formatMoney(stream.year2028),
      formatMoney(stream.year2029),
    ]),
    [2, 1.2, 1.2, 1.2]
  );
  doc.heading('Funding, break-even and runway', 14);
  doc.text(model.breakEven.note);
  doc.text(
    `Peak cumulative negative pre-financing FCF: ${formatMoney(model.funding.peakCumulativeNegativeFcf3y)}. Illustrative uncommitted funding schedule: ${formatMoney(model.funding.illustrativeFundingIn3y)}. Proposed GBP request: GBP 250,000 (not secured).`
  );
  doc.text(model.runway.note);
  doc.text(model.years[0]?.projectedBalanceSheet.methodology ?? '');
  return doc.save('AIGAMERIA UK Financial Model');
}

export async function buildFinancialModelDocx(
  model: UkThreeYearModel,
  generatedAt: string
): Promise<Buffer> {
  const table = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: ['Year', 'Ending MAU', 'Revenue', 'Gross profit', 'EBITDA', 'Ending cash'].map(
          (heading) =>
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: heading, bold: true })] })],
            })
        ),
      }),
      ...model.years.map(
        (year) =>
          new TableRow({
            children: [
              String(year.year),
              Math.round(year.endingMau).toLocaleString('en-US'),
              formatMoney(year.recognizedRevenue),
              formatMoney(year.grossProfit),
              formatMoney(year.ebitda),
              formatMoney(year.endingCash),
            ].map((value) => new TableCell({ children: [new Paragraph(value)] })),
          })
      ),
    ],
  });
  const document = new Document({
    creator: 'AIGAMERIA Business OS',
    title: 'AIGAMERIA UK Three-Year Financial Model 2027-2029',
    sections: [
      {
        children: [
          new Paragraph({
            text: 'AIGAMERIA UK Three-Year Financial Model 2027-2029',
            heading: HeadingLevel.TITLE,
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Scenario: ${model.scenario.toUpperCase()} (${model.scenarioKey}). Generated ${generatedAt}.`,
                bold: true,
              }),
            ],
          }),
          new Paragraph(
            'FORECAST ONLY. No actual revenue, contracted revenue, secured funding or audited accounts are claimed. USD projections and the proposed GBP 250,000 request are kept separate. The request is proposed and not secured.'
          ),
          table,
          new Paragraph({
            text: 'Cash flow and simplified balance sheet',
            heading: HeadingLevel.HEADING_1,
          }),
          ...model.years.map(
            (year) =>
              new Paragraph(
                `${year.year}: operating cash flow ${formatMoney(year.operatingCashFlow)}; capex ${formatMoney(year.capex)}; financing cash flow ${formatMoney(year.financingCashFlow)}; ending cash ${formatMoney(year.endingCash)}; total assets ${formatMoney(year.projectedBalanceSheet.totalAssets)}; total liabilities & equity ${formatMoney(year.projectedBalanceSheet.totalLiabilitiesAndEquity)}.`
              )
          ),
          new Paragraph({
            text: 'Evidence separation',
            heading: HeadingLevel.HEADING_1,
          }),
          ...Object.entries(model.evidenceStatus).map(
            ([key, value]) => new Paragraph(`${key}: ${value}`)
          ),
          new Paragraph({
            text: 'Funding, break-even and runway',
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph(model.breakEven.note),
          new Paragraph(
            `Peak cumulative negative pre-financing FCF: ${formatMoney(model.funding.peakCumulativeNegativeFcf3y)}. Proposed GBP request: GBP 250,000 (not secured).`
          ),
          new Paragraph(model.runway.note),
          new Paragraph(model.years[0]?.projectedBalanceSheet.methodology ?? ''),
        ],
      },
    ],
  });
  return Buffer.from(await Packer.toBuffer(document));
}

// Re-export alignment helper for tests that verify deterministic docx structure.
export const DOCX_ALIGNMENT = AlignmentType.LEFT;
