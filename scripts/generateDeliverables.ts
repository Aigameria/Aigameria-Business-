import fs from 'fs';
import path from 'path';
import ExcelJS from 'exceljs';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableOfContents,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import {
  SCENARIO_ASSUMPTIONS,
  buildBaseSensitivityMatrix,
  runAllScenarios,
  type ScenarioKey,
} from '../src/model/financialModel';
import {
  EVIDENCE_REGISTER,
  GLOSSARY_ITEMS,
  MISSING_INFORMATION_REGISTER,
  REFERENCES,
} from '../src/data/registers';
import { getAllBusinessPlanChapters } from '../src/data/businessPlanChapters';
import { renderDiagramSvg } from '../src/utils/strategicDiagrams';
import { fmtExactUsd, fmtNum, fmtUsd } from '../src/data/chapters/types';

const OUT_DIR = path.resolve(process.cwd(), 'public/deliverables');
const ROOT_DIR = process.cwd();

function ensureDirs() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

function saveBoth(filename: string, buffer: Buffer | Uint8Array | string) {
  const pubPath = path.join(OUT_DIR, filename);
  const rootPath = path.join(ROOT_DIR, filename);
  fs.writeFileSync(pubPath, buffer);
  fs.writeFileSync(rootPath, buffer);
  console.log(`Generated ${filename} -> ${pubPath} & ${rootPath}`);
}

function colLetter(colIdx1Based: number): string {
  let n = colIdx1Based;
  let str = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    str = String.fromCharCode(65 + rem) + str;
    n = Math.floor((n - 1) / 26);
  }
  return str;
}

function styleHeaderRow(row: ExcelJS.Row) {
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10, name: 'Calibri' };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    };
  });
  row.height = 24;
}

async function generateFinancialModelXlsx(): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'AIGAMERIA Strategy & Financial Modeling Team';
  wb.created = new Date('2026-12-21T12:00:00Z');
  wb.calcProperties.fullCalcOnLoad = true;

  const scenarios = runAllScenarios();
  const sensitivity = buildBaseSensitivityMatrix();

  // 1. Control & Assumptions Sheet (Active Scenario Selector + Inputs for all 3 scenarios)
  const wsCtrl = wb.addWorksheet('Control_&_Assumptions', {
    views: [{ state: 'frozen', ySplit: 5 }],
  });
  wsCtrl.getColumn(1).width = 44;
  wsCtrl.getColumn(2).width = 18;
  wsCtrl.getColumn(3).width = 18;
  wsCtrl.getColumn(4).width = 18;
  wsCtrl.getColumn(5).width = 22;
  wsCtrl.getColumn(6).width = 42;

  wsCtrl.getCell('A1').value = 'AIGAMERIA GLOBAL BUSINESS PLAN — FIRST-PRINCIPLES FINANCIAL MODEL (2027–2037)';
  wsCtrl.getCell('A1').font = { bold: true, size: 14, color: { argb: 'FF1E3A8A' } };
  wsCtrl.getCell('A2').value = 'Editable Scenario Controls & Drivers (Blue text = hard inputs; Black text = Excel formulas). All figures USD unless noted.';
  wsCtrl.getCell('A2').font = { italic: true, size: 10, color: { argb: 'FF475569' } };

  wsCtrl.getCell('A3').value = 'ACTIVE SCENARIO INDEX (1=Conservative, 2=Base, 3=Aggressive):';
  wsCtrl.getCell('A3').font = { bold: true, size: 11 };
  wsCtrl.getCell('B3').value = 2;
  wsCtrl.getCell('B3').font = { bold: true, size: 12, color: { argb: 'FF0000FF' } };
  wsCtrl.getCell('B3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
  wsCtrl.getCell('B3').dataValidation = {
    type: 'list',
    allowBlank: false,
    formulae: ['"1,2,3"'],
  };
  wsCtrl.getCell('C3').value = { formula: 'CHOOSE(B3,"Conservative","Base","Aggressive")' };
  wsCtrl.getCell('C3').font = { bold: true, size: 11, color: { argb: 'FF1E3A8A' } };

  const headerCtrl = wsCtrl.getRow(5);
  headerCtrl.values = ['Driver / Parameter', 'Conservative (1)', 'Base (2)', 'Aggressive (3)', 'Active Scenario', 'Audit / Evidence Notes'];
  styleHeaderRow(headerCtrl);

  const driverRows: [string, number, number, number, string, string][] = [
    ['Initial MAU (Month 1, Jan 2027)', SCENARIO_ASSUMPTIONS.conservative.initialMauM1, SCENARIO_ASSUMPTIONS.base.initialMauM1, SCENARIO_ASSUMPTIONS.aggressive.initialMauM1, '#,##0', 'PROJECTED launch cohort'],
    ['MAU Monthly Growth Y1', SCENARIO_ASSUMPTIONS.conservative.mauMonthlyGrowthY1, SCENARIO_ASSUMPTIONS.base.mauMonthlyGrowthY1, SCENARIO_ASSUMPTIONS.aggressive.mauMonthlyGrowthY1, '0.0%', 'Organic + SEO PLG ramp'],
    ['MAU Monthly Growth Y2', SCENARIO_ASSUMPTIONS.conservative.mauMonthlyGrowthY2, SCENARIO_ASSUMPTIONS.base.mauMonthlyGrowthY2, SCENARIO_ASSUMPTIONS.aggressive.mauMonthlyGrowthY2, '0.0%', 'HTML5 & Game Sub expansion'],
    ['MAU Monthly Growth Y3', SCENARIO_ASSUMPTIONS.conservative.mauMonthlyGrowthY3, SCENARIO_ASSUMPTIONS.base.mauMonthlyGrowthY3, SCENARIO_ASSUMPTIONS.aggressive.mauMonthlyGrowthY3, '0.0%', 'Decelerating scale curve'],
    ['MAU Monthly Growth Y4', SCENARIO_ASSUMPTIONS.conservative.mauMonthlyGrowthY4, SCENARIO_ASSUMPTIONS.base.mauMonthlyGrowthY4, SCENARIO_ASSUMPTIONS.aggressive.mauMonthlyGrowthY4, '0.0%', 'Maturing global penetration'],
    ['MAU Monthly Growth Y5', SCENARIO_ASSUMPTIONS.conservative.mauMonthlyGrowthY5, SCENARIO_ASSUMPTIONS.base.mauMonthlyGrowthY5, SCENARIO_ASSUMPTIONS.aggressive.mauMonthlyGrowthY5, '0.0%', 'Steady-state monthly growth'],
    ['Pro Conversion Rate Y1', SCENARIO_ASSUMPTIONS.conservative.proConversionRateY1, SCENARIO_ASSUMPTIONS.base.proConversionRateY1, SCENARIO_ASSUMPTIONS.aggressive.proConversionRateY1, '0.00%', 'Optional Pro tier (Core stays Free)'],
    ['Pro Conversion Rate Y5', SCENARIO_ASSUMPTIONS.conservative.proConversionRateY5, SCENARIO_ASSUMPTIONS.base.proConversionRateY5, SCENARIO_ASSUMPTIONS.aggressive.proConversionRateY5, '0.00%', 'Linear ramp M1->M60'],
    ['Consumer Pro ARPU (Monthly USD)', SCENARIO_ASSUMPTIONS.conservative.proArpuMonthly, SCENARIO_ASSUMPTIONS.base.proArpuMonthly, SCENARIO_ASSUMPTIONS.aggressive.proArpuMonthly, '$#,##0.00', 'Benchmarked vs Discord/Mobalytics'],
    ['B2B Studio Y1 Monthly ARPA', SCENARIO_ASSUMPTIONS.conservative.b2bArpaMonthlyY1, SCENARIO_ASSUMPTIONS.base.b2bArpaMonthlyY1, SCENARIO_ASSUMPTIONS.aggressive.b2bArpaMonthlyY1, '$#,##0', '5%–6% annual expansion'],
    ['B2B Monthly Logo Churn', SCENARIO_ASSUMPTIONS.conservative.b2bMonthlyLogoChurn, SCENARIO_ASSUMPTIONS.base.b2bMonthlyLogoChurn, SCENARIO_ASSUMPTIONS.aggressive.b2bMonthlyLogoChurn, '0.0%', '14%–20% annual gross logo churn'],
    ['API Monthly ARPA', SCENARIO_ASSUMPTIONS.conservative.apiArpaMonthly, SCENARIO_ASSUMPTIONS.base.apiArpaMonthly, SCENARIO_ASSUMPTIONS.aggressive.apiArpaMonthly, '$#,##0', 'Metered developer/Game Sub API'],
    ['Free MAU AI Inference Cost Y1 (/mo)', SCENARIO_ASSUMPTIONS.conservative.aiInferenceCostPerFreeMauY1, SCENARIO_ASSUMPTIONS.base.aiInferenceCostPerFreeMauY1, SCENARIO_ASSUMPTIONS.aggressive.aiInferenceCostPerFreeMauY1, '$#,##0.000', 'CONCEPT multi-model routing'],
    ['Free MAU AI Inference Cost Y5 (/mo)', SCENARIO_ASSUMPTIONS.conservative.aiInferenceCostPerFreeMauY5, SCENARIO_ASSUMPTIONS.base.aiInferenceCostPerFreeMauY5, SCENARIO_ASSUMPTIONS.aggressive.aiInferenceCostPerFreeMauY5, '$#,##0.000', 'Semantic cache + SLM routing'],
    ['Pro User AI Inference Cost (/mo)', SCENARIO_ASSUMPTIONS.conservative.aiInferenceCostPerProUser, SCENARIO_ASSUMPTIONS.base.aiInferenceCostPerProUser, SCENARIO_ASSUMPTIONS.aggressive.aiInferenceCostPerProUser, '$#,##0.00', 'Includes heavy VOD/reasoning'],
    ['Cloud Infra Cost per MAU (/mo)', SCENARIO_ASSUMPTIONS.conservative.cloudInfraCostPerMau, SCENARIO_ASSUMPTIONS.base.cloudInfraCostPerMau, SCENARIO_ASSUMPTIONS.aggressive.cloudInfraCostPerMau, '$#,##0.000', 'Edge CDN + vector store'],
    ['Payment Processing Fee %', SCENARIO_ASSUMPTIONS.conservative.paymentProcessingFeeRate, SCENARIO_ASSUMPTIONS.base.paymentProcessingFeeRate, SCENARIO_ASSUMPTIONS.aggressive.paymentProcessingFeeRate, '0.0%', 'Stripe/card blended fee'],
    ['Blended Annual Comp Y1 (USD)', SCENARIO_ASSUMPTIONS.conservative.blendedAnnualCompUsdY1, SCENARIO_ASSUMPTIONS.base.blendedAnnualCompUsdY1, SCENARIO_ASSUMPTIONS.aggressive.blendedAnnualCompUsdY1, '$#,##0', 'Inflates 3.0%–3.5% annually'],
    ['Illustrative Seed Tranche (M01)', SCENARIO_ASSUMPTIONS.conservative.fundingSchedule[0].amount, SCENARIO_ASSUMPTIONS.base.fundingSchedule[0].amount, SCENARIO_ASSUMPTIONS.aggressive.fundingSchedule[0].amount, '$#,##0', 'Uncommitted target raise'],
    ['Illustrative Series A Tranche', SCENARIO_ASSUMPTIONS.conservative.fundingSchedule[1].amount, SCENARIO_ASSUMPTIONS.base.fundingSchedule[1].amount, SCENARIO_ASSUMPTIONS.aggressive.fundingSchedule[1].amount, '$#,##0', 'Milestone-gated target raise'],
    ['Illustrative Series B Tranche', SCENARIO_ASSUMPTIONS.conservative.fundingSchedule[2].amount, SCENARIO_ASSUMPTIONS.base.fundingSchedule[2].amount, SCENARIO_ASSUMPTIONS.aggressive.fundingSchedule[2].amount, '$#,##0', 'Milestone-gated target raise'],
  ];

  driverRows.forEach((d, idx) => {
    const rNum = 6 + idx;
    const row = wsCtrl.getRow(rNum);
    row.getCell(1).value = d[0];
    row.getCell(2).value = d[1];
    row.getCell(3).value = d[2];
    row.getCell(4).value = d[3];
    row.getCell(5).value = { formula: `CHOOSE($B$3,B${rNum},C${rNum},D${rNum})` };
    row.getCell(6).value = d[5];
    [2, 3, 4].forEach((c) => {
      row.getCell(c).font = { color: { argb: 'FF0000FF' }, name: 'Calibri', size: 10 };
      row.getCell(c).numFmt = d[4];
    });
    row.getCell(5).font = { bold: true, name: 'Calibri', size: 10 };
    row.getCell(5).numFmt = d[4];
  });

  // Helper to build a full formula-reconciled Annual P&L + Cash Flow sheet for a scenario
  const buildAnnualSheet = (sheetName: string, key: ScenarioKey) => {
    const out = scenarios[key];
    const ws = wb.addWorksheet(sheetName, { views: [{ state: 'frozen', xSplit: 1, ySplit: 4 }] });
    ws.getColumn(1).width = 38;
    for (let c = 2; c <= 13; c++) ws.getColumn(c).width = 15;

    ws.getCell('A1').value = `AIGAMERIA — ${out.assumptions.label.toUpperCase()} CASE (2027–2037 ANNUAL MODEL, FORMULA-RECONCILED)`;
    ws.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FF1E3A8A' } };
    ws.getCell('A2').value = `Note: Years 2027–2031 aggregate from 60-month schedules; Years 2032–2037 project long-term operating leverage. Recognized Revenue strictly separated from Exit ARR.`;
    ws.getCell('A2').font = { italic: true, size: 9.5, color: { argb: 'FF475569' } };

    const hdr = ws.getRow(4);
    hdr.values = ['Line Item (USD except counts/%)', ...out.annual.map((a) => `${a.year} (Y${a.yearIndex})`), '11-Yr Total / End'];
    styleHeaderRow(hdr);

    const writeDataRow = (
      rowNum: number,
      label: string,
      vals: number[],
      numFmt: string,
      totalMode: 'sum' | 'last' | 'avg' | 'none',
      bold = false,
      fillHex?: string
    ) => {
      const r = ws.getRow(rowNum);
      r.getCell(1).value = label;
      r.getCell(1).font = { bold, size: 10 };
      vals.forEach((v, i) => {
        const cell = r.getCell(i + 2);
        cell.value = Math.round(v * 100) / 100;
        cell.numFmt = numFmt;
        cell.font = { bold, color: { argb: 'FF0000FF' }, size: 10 };
      });
      const totCell = r.getCell(13);
      if (totalMode === 'sum') totCell.value = { formula: `SUM(B${rowNum}:L${rowNum})` };
      else if (totalMode === 'last') totCell.value = { formula: `L${rowNum}` };
      else if (totalMode === 'avg') totCell.value = { formula: `AVERAGE(B${rowNum}:L${rowNum})` };
      else totCell.value = '';
      totCell.numFmt = numFmt;
      totCell.font = { bold: true, size: 10 };
      if (fillHex) {
        for (let c = 1; c <= 13; c++) {
          r.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillHex } };
        }
      }
    };

    const writeFormulaRow = (
      rowNum: number,
      label: string,
      formulaFn: (col: string) => string,
      numFmt: string,
      totalMode: 'sum' | 'last' | 'formulaColM',
      bold = false,
      fillHex?: string
    ) => {
      const r = ws.getRow(rowNum);
      r.getCell(1).value = label;
      r.getCell(1).font = { bold, size: 10 };
      for (let i = 0; i < 11; i++) {
        const col = colLetter(i + 2);
        const cell = r.getCell(i + 2);
        cell.value = { formula: formulaFn(col) };
        cell.numFmt = numFmt;
        cell.font = { bold, size: 10 };
      }
      const tot = r.getCell(13);
      if (totalMode === 'sum') tot.value = { formula: `SUM(B${rowNum}:L${rowNum})` };
      else if (totalMode === 'last') tot.value = { formula: `L${rowNum}` };
      else tot.value = { formula: formulaFn('M') };
      tot.numFmt = numFmt;
      tot.font = { bold: true, size: 10 };
      if (fillHex) {
        for (let c = 1; c <= 13; c++) {
          r.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillHex } };
        }
      }
    };

    // Operating Metrics
    writeDataRow(5, 'Ending Monthly Active Users (MAU)', out.annual.map((a) => a.endingMau), '#,##0', 'last');
    writeDataRow(6, 'Ending Optional Pro Subscribers', out.annual.map((a) => a.endingProSubscribers), '#,##0', 'last');
    writeDataRow(7, 'Ending B2B Studio Customers', out.annual.map((a) => a.endingB2bCustomers), '#,##0', 'last');
    writeDataRow(8, 'Ending API Customers', out.annual.map((a) => a.endingApiCustomers), '#,##0', 'last');
    writeDataRow(9, 'Ending Headcount (FTEs)', out.annual.map((a) => a.endingHeadcount), '#,##0', 'last');

    // Recognized Revenue (Rows 11..16)
    writeDataRow(11, 'Consumer Pro Subscription Revenue', out.annual.map((a) => a.revConsumerPro), '$#,##0', 'sum');
    writeDataRow(12, 'B2B Studio SaaS Revenue', out.annual.map((a) => a.revB2bSaas), '$#,##0', 'sum');
    writeDataRow(13, 'API & Data Infrastructure Revenue', out.annual.map((a) => a.revApiInfra), '$#,##0', 'sum');
    writeDataRow(14, 'Creator Tools & Marketplace Take', out.annual.map((a) => a.revCreatorMarketplace), '$#,##0', 'sum');
    writeDataRow(15, 'Transparent Ads, Sponsors & Affiliate', out.annual.map((a) => a.revAdsSponsorsAffiliate), '$#,##0', 'sum');
    writeFormulaRow(16, 'TOTAL RECOGNIZED REVENUE (GAAP Accrual)', (c) => `SUM(${c}11:${c}15)`, '$#,##0', 'sum', true, 'FFEFF6FF');

    // Separated Recurring & Cash Commitment Metrics
    writeDataRow(18, 'Ending MRR (Dec Month-End Recurring)', out.annual.map((a) => a.endingMrr), '$#,##0', 'last');
    writeFormulaRow(19, 'Exit ARR (Dec MRR x 12 — Not Rec. Revenue)', (c) => `${c}18*12`, '$#,##0', 'last', true);
    writeDataRow(20, 'Annual Bookings (incl. Annual B2B Prepay)', out.annual.map((a) => a.annualBookings), '$#,##0', 'sum');
    writeDataRow(21, 'Annual Cash Receipts', out.annual.map((a) => a.annualCashReceipts), '$#,##0', 'sum');

    // COGS & Gross Margin
    writeDataRow(23, 'Total Cost of Revenue (AI + Cloud + Fees + Lic)', out.annual.map((a) => a.totalCogs), '$#,##0', 'sum');
    writeFormulaRow(24, 'GROSS PROFIT', (c) => `${c}16-${c}23`, '$#,##0', 'sum', true, 'FFF1F5F9');
    writeFormulaRow(25, 'Gross Margin %', (c) => `IF(${c}16>0,${c}24/${c}16,0)`, '0.0%', 'formulaColM', true);

    // OpEx
    writeDataRow(27, 'R&D / AI Engineering', out.annual.map((a) => a.opexRdEngineering), '$#,##0', 'sum');
    writeDataRow(28, 'Product, Trust & Community Ops', out.annual.map((a) => a.opexProductOps), '$#,##0', 'sum');
    writeDataRow(29, 'Sales, Partnerships & Marketing', out.annual.map((a) => a.opexSalesMarketing), '$#,##0', 'sum');
    writeDataRow(30, 'Legal, Privacy & Governance', out.annual.map((a) => a.opexLegalGovernance), '$#,##0', 'sum');
    writeDataRow(31, 'General & Administrative', out.annual.map((a) => a.opexGaAdmin), '$#,##0', 'sum');
    writeFormulaRow(32, 'TOTAL OPERATING EXPENSES', (c) => `SUM(${c}27:${c}31)`, '$#,##0', 'sum', true);

    // Profitability & Cash Flow
    writeFormulaRow(34, 'EBITDA', (c) => `${c}24-${c}32`, '$#,##0', 'sum', true, 'FFECFDF5');
    writeFormulaRow(35, 'EBITDA Margin %', (c) => `IF(${c}16>0,${c}34/${c}16,0)`, '0.0%', 'formulaColM', true);
    writeDataRow(36, 'Income Taxes (21% when profitable)', out.annual.map((a) => a.ebitda - a.netIncome), '$#,##0', 'sum');
    writeFormulaRow(37, 'Net Income', (c) => `${c}34-${c}36`, '$#,##0', 'sum', true);
    writeDataRow(39, 'Operating Cash Flow', out.annual.map((a) => a.operatingCashFlow), '$#,##0', 'sum');
    writeDataRow(40, 'Capital Expenditures (CapEx)', out.annual.map((a) => a.capex), '$#,##0', 'sum');
    writeFormulaRow(41, 'Free Cash Flow (Pre-Financing)', (c) => `${c}39-${c}40`, '$#,##0', 'sum', true);
    writeDataRow(42, 'Illustrative Staged Financing Inflow', out.annual.map((a) => a.financingCashFlow), '$#,##0', 'sum');

    // Cash Balance Roll-Forward (Formula-linked year-over-year)
    const rCash = ws.getRow(43);
    rCash.getCell(1).value = 'Ending Unrestricted Cash Balance';
    rCash.getCell(1).font = { bold: true, size: 10 };
    for (let i = 0; i < 11; i++) {
      const col = colLetter(i + 2);
      const cell = rCash.getCell(i + 2);
      if (i === 0) {
        cell.value = { formula: `${col}41+${col}42` };
      } else {
        const prevCol = colLetter(i + 1);
        cell.value = { formula: `${prevCol}43+${col}41+${col}42` };
      }
      cell.numFmt = '$#,##0';
      cell.font = { bold: true, size: 10 };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
    }
    rCash.getCell(13).value = { formula: 'L43' };
    rCash.getCell(13).numFmt = '$#,##0';
    rCash.getCell(13).font = { bold: true, size: 10 };

    // Valid Cash Runway Formula
    const rRun = ws.getRow(44);
    rRun.getCell(1).value = 'Year-End Cash Runway (Months, if FCF < 0)';
    rRun.getCell(1).font = { italic: true, size: 10 };
    for (let i = 0; i < 11; i++) {
      const col = colLetter(i + 2);
      const cell = rRun.getCell(i + 2);
      cell.value = { formula: `IF(${col}41>=0,"Cash Flow Positive",ROUND(${col}43/(ABS(${col}41)/12),1))` };
      cell.alignment = { horizontal: 'right' };
    }
  };

  buildAnnualSheet('Annual_Base_2027_2037', 'base');
  buildAnnualSheet('Annual_Conservative_2027_2037', 'conservative');
  buildAnnualSheet('Annual_Aggressive_2027_2037', 'aggressive');

  // Dynamic Scenario Comparison Dashboard pulling via CHOOSE from the 3 annual sheets!
  const wsDash = wb.addWorksheet('Scenario_Dashboard', { views: [{ state: 'frozen', xSplit: 1, ySplit: 4 }] });
  wsDash.getColumn(1).width = 38;
  for (let c = 2; c <= 13; c++) wsDash.getColumn(c).width = 15;
  wsDash.getCell('A1').value = 'DYNAMIC SCENARIO DASHBOARD (LINKED TO ACTIVE SCENARIO ON CONTROL TAB)';
  wsDash.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FF1E3A8A' } };
  wsDash.getCell('A2').value = { formula: '"Currently Displaying: "&Control_&_Assumptions!C3&" Case (Change B3 on Control_&_Assumptions to switch)"' };
  wsDash.getCell('A2').font = { bold: true, size: 10.5, color: { argb: 'FF14532D' } };

  const hdrDash = wsDash.getRow(4);
  hdrDash.values = ['Metric', ...scenarios.base.annual.map((a) => `${a.year} (Y${a.yearIndex})`), '11-Yr Total / End'];
  styleHeaderRow(hdrDash);

  const dashRowMap: [number, number, string, string, boolean][] = [
    [5, 5, 'Ending MAU', '#,##0', false],
    [6, 6, 'Ending Pro Subscribers', '#,##0', false],
    [7, 7, 'Ending B2B Studios', '#,##0', false],
    [8, 9, 'Ending Headcount (FTEs)', '#,##0', false],
    [9, 16, 'Total Recognized Revenue', '$#,##0', true],
    [10, 19, 'Exit ARR (Dec MRR x 12)', '$#,##0', true],
    [11, 24, 'Gross Profit', '$#,##0', false],
    [12, 25, 'Gross Margin %', '0.0%', false],
    [13, 32, 'Total OpEx', '$#,##0', false],
    [14, 34, 'EBITDA', '$#,##0', true],
    [15, 35, 'EBITDA Margin %', '0.0%', false],
    [16, 41, 'Free Cash Flow (Pre-Financing)', '$#,##0', false],
    [17, 42, 'Illustrative Staged Financing', '$#,##0', false],
    [18, 43, 'Ending Unrestricted Cash Balance', '$#,##0', true],
  ];
  for (const [dRow, srcRow, label, fmt, isBold] of dashRowMap) {
    const r = wsDash.getRow(dRow);
    r.getCell(1).value = label;
    r.getCell(1).font = { bold: isBold, size: 10 };
    for (let c = 2; c <= 13; c++) {
      const col = colLetter(c);
      const cell = r.getCell(c);
      cell.value = {
        formula: `CHOOSE('Control_&_Assumptions'!$B$3,Annual_Conservative_2027_2037!${col}${srcRow},Annual_Base_2027_2037!${col}${srcRow},Annual_Aggressive_2027_2037!${col}${srcRow})`,
      };
      cell.numFmt = fmt;
      cell.font = { bold: isBold, size: 10 };
    }
  }

  // 60-Month Granular Base Schedule (2027-01 .. 2031-12) with formulas!
  const wsMo = wb.addWorksheet('Base_Monthly_60M', { views: [{ state: 'frozen', xSplit: 1, ySplit: 4 }] });
  wsMo.getColumn(1).width = 34;
  for (let c = 2; c <= 61; c++) wsMo.getColumn(c).width = 13;
  wsMo.getCell('A1').value = 'AIGAMERIA BASE CASE — 60-MONTH GRANULAR OPERATING & CASH FLOW SCHEDULE (2027–2031)';
  wsMo.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FF1E3A8A' } };
  const hdrMo = wsMo.getRow(4);
  hdrMo.values = ['Line Item (USD)', ...scenarios.base.monthly.map((m) => m.periodLabel)];
  styleHeaderRow(hdrMo);

  const mRows = scenarios.base.monthly;
  const setMoData = (rIdx: number, label: string, vals: number[], fmt: string) => {
    const r = wsMo.getRow(rIdx);
    r.getCell(1).value = label;
    vals.forEach((v, i) => {
      const c = r.getCell(i + 2);
      c.value = Math.round(v * 100) / 100;
      c.numFmt = fmt;
      c.font = { color: { argb: 'FF0000FF' }, size: 9.5 };
    });
  };
  const setMoFormula = (rIdx: number, label: string, fn: (col: string, i: number) => string, fmt: string, bold = false) => {
    const r = wsMo.getRow(rIdx);
    r.getCell(1).value = label;
    r.getCell(1).font = { bold, size: 9.5 };
    for (let i = 0; i < 60; i++) {
      const col = colLetter(i + 2);
      const c = r.getCell(i + 2);
      c.value = { formula: fn(col, i) };
      c.numFmt = fmt;
      c.font = { bold, size: 9.5 };
    }
  };

  setMoData(5, 'MAU (Monthly Active Users)', mRows.map((m) => m.mau), '#,##0');
  setMoData(6, 'Pro Subscribers', mRows.map((m) => m.proSubscribers), '#,##0');
  setMoData(7, 'B2B Studios', mRows.map((m) => m.b2bCustomers), '#,##0');
  setMoData(8, 'API Accounts', mRows.map((m) => m.apiCustomers), '#,##0');
  setMoData(10, 'Rev: Consumer Pro', mRows.map((m) => m.revConsumerPro), '$#,##0');
  setMoData(11, 'Rev: B2B SaaS', mRows.map((m) => m.revB2bSaas), '$#,##0');
  setMoData(12, 'Rev: API & Infra', mRows.map((m) => m.revApiInfra), '$#,##0');
  setMoData(13, 'Rev: Creator & Marketplace', mRows.map((m) => m.revCreatorMarketplace), '$#,##0');
  setMoData(14, 'Rev: Ads, Sponsors & Affiliate', mRows.map((m) => m.revAdsSponsorsAffiliate), '$#,##0');
  setMoFormula(15, 'Total Recognized Revenue', (c) => `SUM(${c}10:${c}14)`, '$#,##0', true);
  setMoFormula(16, 'MRR (Recurring Streams)', (c) => `SUM(${c}10:${c}12)`, '$#,##0', false);
  setMoFormula(17, 'Annualized Exit ARR (MRR x 12)', (c) => `${c}16*12`, '$#,##0', true);
  setMoData(19, 'Total COGS', mRows.map((m) => m.totalCogs), '$#,##0');
  setMoFormula(20, 'Gross Profit', (c) => `${c}15-${c}19`, '$#,##0', true);
  setMoData(21, 'Total OpEx', mRows.map((m) => m.totalOpex), '$#,##0');
  setMoFormula(22, 'EBITDA', (c) => `${c}20-${c}21`, '$#,##0', true);
  setMoData(23, 'Taxes + Working Cap + CapEx Net', mRows.map((m) => m.workingCapitalDelta - m.taxes - m.capex), '$#,##0');
  setMoFormula(24, 'Pre-Financing Free Cash Flow', (c) => `${c}22+${c}23`, '$#,##0', true);
  setMoData(25, 'Illustrative Financing Inflow', mRows.map((m) => m.financingCashFlow), '$#,##0');
  setMoFormula(
    26,
    'Ending Cash Balance',
    (c, i) => (i === 0 ? `${c}24+${c}25` : `${colLetter(i + 1)}26+${c}24+${c}25`),
    '$#,##0',
    true
  );
  setMoFormula(
    27,
    'Cash Runway (Months)',
    (c) => `IF(${c}24>=0,"CF Positive",ROUND(${c}26/ABS(${c}24),1))`,
    '0.0',
    false
  );

  // Sensitivity & Unit Economics Sheet
  const wsSens = wb.addWorksheet('Unit_Economics_&_Sensitivity');
  wsSens.getColumn(1).width = 36;
  wsSens.getColumn(2).width = 24;
  wsSens.getColumn(3).width = 20;
  wsSens.getColumn(4).width = 20;
  wsSens.getColumn(5).width = 20;
  wsSens.getColumn(6).width = 20;

  wsSens.getCell('A1').value = 'UNIT ECONOMICS (BASE CASE) & SENSITIVITY STRESS TESTS';
  wsSens.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FF1E3A8A' } };

  const ueHdr = wsSens.getRow(3);
  ueHdr.values = ['Unit Economics Metric', 'Value', 'Benchmark / Notes', '', '', ''];
  styleHeaderRow(ueHdr);
  const ue = scenarios.base.unitEconomics;
  const ueRows: [string, number, string, string][] = [
    ['Consumer Pro ARPU (Monthly)', ue.consumerProArpu, '$#,##0.00', 'Base tier pricing'],
    ['Consumer Pro Gross Margin %', ue.consumerProGrossMarginPct / 100, '0.0%', 'After AI inference & Stripe fees'],
    ['Consumer Pro Blended CAC', ue.consumerProCac, '$#,##0.00', 'Organic SEO + PLG blended'],
    ['Consumer Pro LTV', ue.consumerProLtv, '$#,##0.00', '22.2 month avg tenure'],
    ['B2B Studio Monthly ARPA (Y3)', ue.b2bArpaMonthlyY3, '$#,##0', 'Mid-market & AA studio blend'],
    ['B2B Studio Blended CAC', ue.b2bCac, '$#,##0', 'Outbound + DevRel + CS'],
    ['B2B Studio LTV', ue.b2bLtv, '$#,##0', '1.4% monthly logo churn'],
  ];
  ueRows.forEach((u, i) => {
    const r = wsSens.getRow(4 + i);
    r.getCell(1).value = u[0];
    r.getCell(2).value = Math.round(u[1] * 1000) / 1000;
    r.getCell(2).numFmt = u[2];
    r.getCell(3).value = u[3];
  });
  wsSens.getRow(11).getCell(1).value = 'Consumer Pro LTV:CAC Ratio (Formula)';
  wsSens.getRow(11).getCell(2).value = { formula: 'B7/B6' };
  wsSens.getRow(11).getCell(2).numFmt = '0.0"x"';
  wsSens.getRow(12).getCell(1).value = 'B2B Studio LTV:CAC Ratio (Formula)';
  wsSens.getRow(12).getCell(2).value = { formula: 'B10/B9' };
  wsSens.getRow(12).getCell(2).numFmt = '0.0"x"';

  const sHdr = wsSens.getRow(15);
  sHdr.values = ['Sensitivity Parameter', 'Shock Applied', 'Y5 Recognized Rev', 'Y5 EBITDA', 'Y5 Ending Cash', 'Peak Neg FCF'];
  styleHeaderRow(sHdr);
  sensitivity.forEach((s, i) => {
    const r = wsSens.getRow(16 + i);
    r.values = [
      s.parameter,
      s.variationLabel,
      Math.round(s.y5RecognizedRevenue),
      Math.round(s.y5Ebitda),
      Math.round(s.y5EndingCash),
      Math.round(s.peakFundingNeed),
    ];
    [3, 4, 5, 6].forEach((c) => {
      r.getCell(c).numFmt = '$#,##0';
    });
  });

  const buf = await wb.xlsx.writeBuffer();
  return Buffer.from(buf);
}

async function generateEvidenceRegisterXlsx(): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Evidence_&_Assumptions', { views: [{ state: 'frozen', ySplit: 3 }] });
  ws.columns = [
    { width: 10 },
    { width: 22 },
    { width: 28 },
    { width: 52 },
    { width: 34 },
    { width: 16 },
    { width: 38 },
    { width: 18 },
    { width: 42 },
  ];
  ws.getCell('A1').value = 'AIGAMERIA EVIDENCE & ASSUMPTIONS REGISTER (7-TIER AUDIT TAXONOMY)';
  ws.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FF1E3A8A' } };
  const hdr = ws.getRow(3);
  hdr.values = ['ID', 'Domain', 'Classification', 'Claim Summary', 'Primary Source', 'Pub Date', 'Market Definition / Scope', 'Plan Section', 'Audit Notes'];
  styleHeaderRow(hdr);

  EVIDENCE_REGISTER.forEach((e, idx) => {
    const r = ws.getRow(4 + idx);
    r.values = [e.id, e.domain, e.status, e.claim, e.source, e.publicationDate, e.marketDefinitionOrScope, e.planSection, e.notes];
    r.eachCell((cell) => {
      cell.alignment = { vertical: 'top', wrapText: true };
    });
    r.height = 48;
  });

  const wsRef = wb.addWorksheet('Source_References', { views: [{ state: 'frozen', ySplit: 3 }] });
  wsRef.columns = [{ width: 10 }, { width: 42 }, { width: 26 }, { width: 14 }, { width: 22 }, { width: 36 }, { width: 48 }, { width: 34 }];
  wsRef.getCell('A1').value = 'TRACEABLE EXTERNAL & STATUTORY REFERENCES';
  wsRef.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FF1E3A8A' } };
  const rHdr = wsRef.getRow(3);
  rHdr.values = ['ID', 'Title', 'Publisher', 'Date', 'Data Type', 'Market Scope', 'Key Metric Cited', 'URL'];
  styleHeaderRow(rHdr);
  REFERENCES.forEach((ref, idx) => {
    const r = wsRef.getRow(4 + idx);
    r.values = [ref.id, ref.title, ref.publisher, ref.date, ref.dataType, ref.marketScope, ref.keyMetricCited, ref.url];
    r.eachCell((cell) => {
      cell.alignment = { vertical: 'top', wrapText: true };
    });
    r.height = 38;
  });

  const buf = await wb.xlsx.writeBuffer();
  return Buffer.from(buf);
}

async function generateMissingInfoXlsx(): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Missing_Information_Register', { views: [{ state: 'frozen', ySplit: 3 }] });
  ws.columns = [
    { width: 10 },
    { width: 22 },
    { width: 12 },
    { width: 38 },
    { width: 42 },
    { width: 42 },
    { width: 46 },
    { width: 26 },
  ];
  ws.getCell('A1').value = 'AIGAMERIA MISSING INFORMATION & PRE-DILIGENCE AUDIT REGISTER';
  ws.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FF9A3412' } };
  const hdr = ws.getRow(3);
  hdr.values = ['ID', 'Category', 'Priority', 'Requested Artifact', 'Audit Observation', 'Business Impact', 'Interim Clearly-Labeled Assumption', 'Owner to Resolve'];
  styleHeaderRow(hdr);

  MISSING_INFORMATION_REGISTER.forEach((m, idx) => {
    const r = ws.getRow(4 + idx);
    r.values = [m.id, m.category, m.priority, m.requestedArtifact, m.auditObservation, m.businessImpact, m.interimAssumption, m.ownerToResolve];
    r.eachCell((cell) => {
      cell.alignment = { vertical: 'top', wrapText: true };
    });
    r.height = 56;
  });

  const buf = await wb.xlsx.writeBuffer();
  return Buffer.from(buf);
}

async function generateMasterDocx(): Promise<Buffer> {
  const chapters = getAllBusinessPlanChapters();
  const children: (Paragraph | Table | TableOfContents)[] = [];

  // Cover Page
  children.push(
    new Paragraph({
      spacing: { before: 1200, after: 200 },
      children: [
        new TextRun({ text: 'INSTITUTIONAL STRATEGY & FINANCIAL PLAN  ·  VERSION 2.0', bold: true, size: 20, color: '1E3A8A' }),
      ],
    }),
    new Paragraph({
      spacing: { after: 300 },
      children: [
        new TextRun({ text: 'AIGAMERIA\nGlobal Business Plan\n2027–2037', bold: true, size: 56, color: '1C1917' }),
      ],
    }),
    new Paragraph({
      spacing: { after: 600 },
      children: [
        new TextRun({
          text: 'Global Gaming Intelligence Company  ·  Free-to-User Philosophy  ·  Long-Term Ambition: Build The Intelligence Layer of the Global Gaming Industry',
          size: 24,
          italics: true,
          color: '475569',
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 200 },
      children: [new TextRun({ text: 'Prepared: December 21, 2026  |  Confidential Institutional Draft', size: 20, color: '57534E' })],
    }),
    new Paragraph({ children: [new PageBreak()] })
  );

  // Automatic Table of Contents
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [new TextRun({ text: 'Table of Contents', bold: true, size: 32, color: '1E3A8A' })],
    }),
    new TableOfContents('Table of Contents', {
      hyperlink: true,
      headingStyleRange: '1-2',
    }),
    new Paragraph({ children: [new PageBreak()] })
  );

  for (const ch of chapters) {
    children.push(
      new Paragraph({
        spacing: { before: 280, after: 60 },
        children: [
          new TextRun({ text: `${ch.part.toUpperCase()}  ·  [${ch.evidenceClassification}]`, bold: true, size: 17, color: '1E3A8A' }),
        ],
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 140 },
        children: [new TextRun({ text: `Chapter ${ch.number}: ${ch.title}`, bold: true, size: 30, color: '1C1917' })],
      })
    );

    for (const block of ch.blocks) {
      if (block.type === 'paragraph') {
        children.push(
          new Paragraph({
            spacing: { after: 140, line: 276 },
            children: [new TextRun({ text: block.text, size: 21, color: '1C1917' })],
          })
        );
      } else if (block.type === 'subheading') {
        children.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 180, after: 100 },
            children: [new TextRun({ text: block.title, bold: true, size: 24, color: '1E3A8A' })],
          })
        );
      } else if (block.type === 'bullets') {
        for (const item of block.items) {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 80, line: 264 },
              children: [new TextRun({ text: item, size: 20, color: '1C1917' })],
            })
          );
        }
      } else if (block.type === 'callout') {
        children.push(
          new Paragraph({
            spacing: { before: 120, after: 140 },
            shading: { type: ShadingType.CLEAR, fill: 'F1F5F9' },
            border: {
              top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
            },
            children: [
              new TextRun({ text: `${block.title}: `, bold: true, size: 20, color: '1E3A8A' }),
              new TextRun({ text: block.text, size: 20, color: '1E293B' }),
            ],
          })
        );
      } else if (block.type === 'diagram') {
        children.push(
          new Paragraph({
            spacing: { before: 100, after: 120 },
            shading: { type: ShadingType.CLEAR, fill: 'FAF8F4' },
            children: [
              new TextRun({ text: `[Visual Diagram Reference — See PDF Edition]: ${block.caption}`, italics: true, size: 19, color: '475569' }),
            ],
          })
        );
      } else if (block.type === 'table') {
        children.push(
          new Paragraph({
            spacing: { before: 120, after: 60 },
            children: [new TextRun({ text: block.caption, bold: true, size: 19, color: '334155' })],
          })
        );
        const colWidthPct = Math.floor(100 / block.headers.length);
        const rows = [
          new TableRow({
            tableHeader: true,
            children: block.headers.map(
              (h) =>
                new TableCell({
                  width: { size: colWidthPct, type: WidthType.PERCENTAGE },
                  shading: { type: ShadingType.CLEAR, fill: '1E3A8A' },
                  children: [
                    new Paragraph({
                      children: [new TextRun({ text: h, bold: true, size: 17, color: 'FFFFFF' })],
                    }),
                  ],
                })
            ),
          }),
          ...block.rows.map(
            (r, rIdx) =>
              new TableRow({
                children: r.map(
                  (cellVal) =>
                    new TableCell({
                      width: { size: colWidthPct, type: WidthType.PERCENTAGE },
                      shading: rIdx % 2 === 1 ? { type: ShadingType.CLEAR, fill: 'F8FAFC' } : undefined,
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: String(cellVal), size: 17, color: '1C1917' })],
                        }),
                      ],
                    })
                ),
              })
          ),
        ];
        children.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows,
          }),
          new Paragraph({ spacing: { after: 120 }, children: [] })
        );
      }
    }
  }

  const doc = new Document({
    features: { updateFields: true },
    sections: [
      {
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [new TextRun({ text: 'AIGAMERIA GLOBAL BUSINESS PLAN (2027–2037)  ·  VERSION 2.0', size: 16, color: '64748B' })],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: 'Confidential Institutional Draft  ·  Page ', size: 16, color: '64748B' }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '64748B' }),
                  new TextRun({ text: ' of ', size: 16, color: '64748B' }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: '64748B' }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  return Buffer.from(await Packer.toBuffer(doc));
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildPrintHtml(mode: 'full' | 'exec'): string {
  const chapters = getAllBusinessPlanChapters();
  const scenarios = runAllScenarios();
  const selectedChapters =
    mode === 'exec'
      ? chapters.filter((c) => [1, 2, 4, 6, 8, 26, 27, 29, 37, 39, 44, 45].includes(c.number))
      : chapters;

  const tocHtml =
    mode === 'full'
      ? `<section class="toc-page">
          <div class="kicker">AUTOMATIC TABLE OF CONTENTS</div>
          <h1>Contents &amp; Chapter Architecture</h1>
          <div class="toc-grid">
            ${chapters
              .map(
                (c) =>
                  `<div class="toc-row"><span class="toc-num">${String(c.number).padStart(2, '0')}</span><span class="toc-title">${escapeHtml(c.title)}</span><span class="toc-tag">${escapeHtml(c.evidenceClassification)}</span></div>`
              )
              .join('')}
          </div>
        </section>`
      : '';

  const chaptersHtml = selectedChapters
    .map((ch, idx) => {
      const blocksHtml = ch.blocks
        .map((b) => {
          if (b.type === 'paragraph') return `<p>${escapeHtml(b.text)}</p>`;
          if (b.type === 'subheading') return `<h3>${escapeHtml(b.title)}</h3>`;
          if (b.type === 'bullets')
            return `<ul>${b.items.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}</ul>`;
          if (b.type === 'callout')
            return `<div class="callout"><div class="callout-title">${escapeHtml(b.title)}</div><p>${escapeHtml(b.text)}</p></div>`;
          if (b.type === 'diagram')
            return `<figure class="diagram">${renderDiagramSvg(b.id)}<figcaption>${escapeHtml(b.caption)}</figcaption></figure>`;
          if (b.type === 'table') {
            const numSet = new Set(b.numericColumns ?? []);
            return `<figure class="table-wrap">
              <figcaption class="table-cap">${escapeHtml(b.caption)}</figcaption>
              <table>
                <thead><tr>${b.headers.map((h, hi) => `<th class="${numSet.has(hi) ? 'num' : ''}">${escapeHtml(h)}</th>`).join('')}</tr></thead>
                <tbody>${b.rows
                  .map(
                    (row) =>
                      `<tr>${row.map((cell, ci) => `<td class="${numSet.has(ci) ? 'num' : ''}">${escapeHtml(String(cell))}</td>`).join('')}</tr>`
                  )
                  .join('')}</tbody>
              </table>
            </figure>`;
          }
          return '';
        })
        .join('\n');

      // Place major part breaks cleanly without blank orphan pages
      const needsPageBreak =
        mode === 'full' &&
        (ch.number === 1 ||
          ch.number === 2 ||
          ch.number === 10 ||
          ch.number === 22 ||
          ch.number === 36 ||
          ch.number === 46 ||
          ch.number === 47 ||
          ch.number === 48);

      return `<article class="chapter ${needsPageBreak && idx > 0 ? 'page-break' : ''}">
        <div class="ch-meta">${escapeHtml(ch.part)} &middot; <span class="ev-tag">${escapeHtml(ch.evidenceClassification)}</span></div>
        <h2>${ch.number}. ${escapeHtml(ch.title)}</h2>
        ${blocksHtml}
      </article>`;
    })
    .join('\n');

  const coverSubtitle =
    mode === 'exec'
      ? 'Executive Summary & Investment Brief (2027–2037)'
      : 'Global Business Plan (2027–2037)';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>AIGAMERIA ${coverSubtitle}</title>
<style>
  @page { size: A4; margin: 20mm 17mm 20mm 17mm; }
  * { box-sizing: border-box; }
  body {
    font-family: "Georgia", "Times New Roman", serif;
    font-size: 10pt;
    line-height: 1.54;
    color: #1C1917;
    margin: 0;
    padding: 0;
  }
  .cover {
    page-break-after: always;
    padding-top: 32mm;
    border-top: 3px solid #1E3A8A;
  }
  .kicker {
    font-family: "Helvetica Neue", Arial, sans-serif;
    font-size: 8.5pt;
    font-weight: 700;
    letter-spacing: 0.14em;
    color: #1E3A8A;
    text-transform: uppercase;
    margin-bottom: 10pt;
  }
  .cover h1 {
    font-size: 30pt;
    line-height: 1.15;
    margin: 0 0 14pt 0;
    color: #0F172A;
    font-weight: 700;
  }
  .cover .deck {
    font-size: 12.5pt;
    line-height: 1.45;
    color: #44403C;
    margin-bottom: 24pt;
    max-width: 92%;
  }
  .cover-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10pt 18pt;
    border-top: 1px solid #D6D3CD;
    border-bottom: 1px solid #D6D3CD;
    padding: 14pt 0;
    margin: 18pt 0 26pt 0;
    font-family: "Helvetica Neue", Arial, sans-serif;
    font-size: 8.5pt;
  }
  .cover-grid strong { display: block; color: #1E3A8A; font-size: 7.5pt; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 2pt; }
  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8pt;
    margin-top: 18pt;
  }
  .kpi-box {
    border: 1px solid #CBD5E1;
    background: #FAF8F4;
    padding: 9pt;
  }
  .kpi-box .lbl { font-family: "Helvetica Neue", Arial, sans-serif; font-size: 7.2pt; text-transform: uppercase; color: #64748B; letter-spacing: 0.05em; }
  .kpi-box .val { font-family: "Helvetica Neue", Arial, sans-serif; font-size: 13pt; font-weight: 700; color: #0F172A; margin-top: 2pt; }
  .toc-page { page-break-after: always; }
  .toc-page h1 { font-size: 20pt; margin: 0 0 14pt 0; color: #0F172A; border-bottom: 1px solid #CBD5E1; padding-bottom: 6pt; }
  .toc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4pt 18pt; }
  .toc-row { display: flex; justify-content: space-between; gap: 6pt; font-family: "Helvetica Neue", Arial, sans-serif; font-size: 8pt; padding: 3pt 0; border-bottom: 1px dotted #E2E8F0; }
  .toc-num { font-weight: 700; color: #1E3A8A; width: 18pt; flex-shrink: 0; }
  .toc-title { flex: 1; color: #1C1917; }
  .toc-tag { font-size: 7pt; color: #64748B; flex-shrink: 0; }

  .chapter { margin-bottom: 18pt; }
  .page-break { page-break-before: always; }
  .ch-meta {
    font-family: "Helvetica Neue", Arial, sans-serif;
    font-size: 7.5pt;
    font-weight: 700;
    letter-spacing: 0.09em;
    color: #64748B;
    text-transform: uppercase;
    margin-bottom: 3pt;
  }
  .ev-tag { color: #1E3A8A; }
  h2 {
    font-size: 14.5pt;
    line-height: 1.25;
    color: #0F172A;
    margin: 0 0 8pt 0;
    padding-bottom: 4pt;
    border-bottom: 1px solid #CBD5E1;
    page-break-after: avoid;
  }
  h3 {
    font-family: "Helvetica Neue", Arial, sans-serif;
    font-size: 10.5pt;
    color: #1E3A8A;
    margin: 12pt 0 5pt 0;
    page-break-after: avoid;
  }
  p { margin: 0 0 7.5pt 0; text-align: justify; }
  ul { margin: 4pt 0 9pt 16pt; padding: 0; }
  li { margin-bottom: 4pt; }
  .callout {
    border: 1px solid #CBD5E1;
    background: #F8FAFC;
    padding: 8pt 10pt;
    margin: 8pt 0 10pt 0;
    page-break-inside: avoid;
  }
  .callout-title {
    font-family: "Helvetica Neue", Arial, sans-serif;
    font-size: 8.5pt;
    font-weight: 700;
    color: #1E3A8A;
    margin-bottom: 3pt;
  }
  .callout p { margin: 0; font-size: 9pt; text-align: left; }
  .diagram {
    margin: 10pt 0 12pt 0;
    page-break-inside: avoid;
  }
  .diagram figcaption, .table-cap {
    font-family: "Helvetica Neue", Arial, sans-serif;
    font-size: 8pt;
    font-weight: 700;
    color: #334155;
    margin: 4pt 0 4pt 0;
  }
  .table-wrap { margin: 8pt 0 12pt 0; }
  table {
    width: 100%;
    border-collapse: collapse;
    font-family: "Helvetica Neue", Arial, sans-serif;
    font-size: 7.4pt;
    line-height: 1.32;
    table-layout: fixed;
  }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  th {
    background: #1E3A8A;
    color: #FFFFFF;
    font-weight: 700;
    text-align: left;
    padding: 4.5pt 5pt;
    border: 1px solid #1E3A8A;
    word-wrap: break-word;
  }
  td {
    padding: 4pt 5pt;
    border: 1px solid #CBD5E1;
    vertical-align: top;
    word-wrap: break-word;
    overflow-wrap: break-word;
  }
  tbody tr:nth-child(even) { background: #F8FAFC; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
</style>
</head>
<body>
  <section class="cover">
    <div class="kicker">INSTITUTIONAL STRATEGY &amp; FINANCIAL PLAN &middot; VERSION 2.0</div>
    <h1>AIGAMERIA<br/>${coverSubtitle}</h1>
    <p class="deck">Global Gaming Intelligence Company &middot; Free-to-User Economic Philosophy &middot; Long-Term Strategic Ambition: Build The Intelligence Layer of the Global Gaming Industry.</p>
    <div class="cover-grid">
      <div><strong>Preparation Date</strong>December 21, 2026</div>
      <div><strong>Planning Horizon</strong>FY 2027 – FY 2037 (10-Year Strategic Horizon)</div>
      <div><strong>Strategic Positioning</strong>Global Gaming Intelligence Company</div>
      <div><strong>Document Classification</strong>Confidential Institutional Draft (Audit-Reconciled)</div>
      <div><strong>Economic Philosophy</strong>Free-to-User (Core Access Permanently Free)</div>
      <div><strong>Financial Architecture</strong>First-Principles 3-Scenario Formula Rebuild</div>
    </div>
    <div class="kpi-strip">
      <div class="kpi-box"><div class="lbl">2027 Base SAM (Projected)</div><div class="val">$6.40B</div></div>
      <div class="kpi-box"><div class="lbl">2031 Base Rec. Revenue</div><div class="val">${fmtUsd(scenarios.base.annual[4].recognizedRevenue)}</div></div>
      <div class="kpi-box"><div class="lbl">2031 Base Exit ARR</div><div class="val">${fmtUsd(scenarios.base.annual[4].exitArr)}</div></div>
      <div class="kpi-box"><div class="lbl">2037 Base Rec. Revenue</div><div class="val">${fmtUsd(scenarios.base.annual[10].recognizedRevenue)}</div></div>
    </div>
  </section>
  ${tocHtml}
  ${chaptersHtml}
</body>
</html>`;
}

async function main() {
  ensureDirs();
  const finBuf = await generateFinancialModelXlsx();
  saveBoth('AIGAMERIA_Financial_Model_2027_2037.xlsx', finBuf);

  const evBuf = await generateEvidenceRegisterXlsx();
  saveBoth('AIGAMERIA_Evidence_and_Assumptions_Register.xlsx', evBuf);

  const mirBuf = await generateMissingInfoXlsx();
  saveBoth('AIGAMERIA_Missing_Information_Register.xlsx', mirBuf);

  const docxBuf = await generateMasterDocx();
  saveBoth('AIGAMERIA_Global_Business_Plan_2027_2037.docx', docxBuf);

  fs.writeFileSync('/tmp/aigameria_full.html', buildPrintHtml('full'));
  fs.writeFileSync('/tmp/aigameria_exec.html', buildPrintHtml('exec'));
  console.log('Wrote /tmp/aigameria_full.html and /tmp/aigameria_exec.html');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
