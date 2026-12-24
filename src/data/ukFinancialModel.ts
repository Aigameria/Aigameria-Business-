import {
  SCENARIO_ASSUMPTIONS,
  runScenarioModel,
  type ScenarioAssumptions,
  type ScenarioKey,
} from '../model/financialModel';

export type UkFinancialScenario = 'best' | 'base' | 'worst';

export type UkEditableAssumptionId =
  | 'initialMauM1'
  | 'mauMonthlyGrowthY1'
  | 'mauMonthlyGrowthY2'
  | 'mauMonthlyGrowthY3'
  | 'proConversionRateY1'
  | 'proConversionRateY5'
  | 'proArpuMonthly'
  | 'b2bNewLogosMonthlyY1'
  | 'b2bNewLogosMonthlyY2'
  | 'b2bNewLogosMonthlyY3'
  | 'b2bArpaMonthlyY1'
  | 'apiCustomersY2'
  | 'apiCustomersY5'
  | 'apiArpaMonthly'
  | 'adAffiliateRpmPerMauY2'
  | 'adAffiliateRpmPerMauY5'
  | 'startingHeadcount'
  | 'blendedAnnualCompUsdY1'
  | 'marketingBaseMonthlyY1'
  | 'legalComplianceAnnualY1'
  | 'taxRateIfProfitable';

export interface UkAssumptionDefinition {
  id: UkEditableAssumptionId;
  label: string;
  unit: string;
  description: string;
  modelSource: string;
  min: number;
  max: number;
  step: number;
}

export interface UkFinancialOverrides {
  best?: Partial<Record<UkEditableAssumptionId, number>>;
  base?: Partial<Record<UkEditableAssumptionId, number>>;
  worst?: Partial<Record<UkEditableAssumptionId, number>>;
}

export interface UkYearFinancials {
  year: number;
  endingMau: number;
  revenueConsumerPro: number;
  revenueB2bSaas: number;
  revenueApiInfra: number;
  revenueCreatorMarketplace: number;
  revenueAdsSponsorsAffiliate: number;
  recognizedRevenue: number;
  exitArr: number;
  cogsAiInference: number;
  cogsCloudInfra: number;
  cogsPaymentFees: number;
  cogsLicensingContent: number;
  totalCogs: number;
  grossProfit: number;
  grossMarginPct: number;
  personnelCost: number;
  operatingExpenses: number;
  ebitda: number;
  taxes: number;
  netIncome: number;
  operatingCashFlow: number;
  capex: number;
  financingCashFlow: number;
  endingCash: number;
  projectedBalanceSheet: {
    cash: number;
    otherNetAssets: number;
    totalAssets: number;
    liabilities: number;
    contributedCapital: number;
    retainedEarnings: number;
    balancingDifference: number;
    totalEquity: number;
    totalLiabilitiesAndEquity: number;
    methodology: string;
  };
}

export interface UkThreeYearModel {
  scenario: UkFinancialScenario;
  scenarioKey: ScenarioKey;
  generatedAt: string;
  assumptions: ScenarioAssumptions;
  years: UkYearFinancials[];
  revenueStreams: {
    label: string;
    year2027: number;
    year2028: number;
    year2029: number;
  }[];
  breakEven: {
    projectedEbitdaBreakevenYear: number | null;
    withinThreeYears: boolean;
    note: string;
  };
  funding: {
    peakCumulativeNegativeFcf3y: number;
    illustrativeFundingIn3y: number;
    unsecuredFundingRequestGbp: number;
    securedFundingVerified: string;
    note: string;
  };
  evidenceStatus: {
    actualRevenue: string;
    contractedRevenue: string;
    forecastRevenue: string;
    proposedInvestment: string;
    securedInvestment: string;
    unsecuredFundingTargets: string;
  };
  totalStatus: string;
}

export const UK_FINANCIAL_OVERRIDES_STORAGE_KEY = 'aigameria.uk-financial-assumptions.v1';

export const UK_ASSUMPTION_DEFINITIONS: UkAssumptionDefinition[] = [
  { id: 'initialMauM1', label: 'Starting monthly active users (month 1)', unit: 'users', description: 'Initial MAU at January 2027; acquisition assumption.', modelSource: 'SCENARIO_ASSUMPTIONS.*.initialMauM1', min: 0, max: 5_000_000, step: 1_000 },
  { id: 'mauMonthlyGrowthY1', label: 'MAU monthly growth — 2027', unit: 'rate', description: 'Monthly growth in first forecast year.', modelSource: 'SCENARIO_ASSUMPTIONS.*.mauMonthlyGrowthY1', min: 0, max: 1, step: 0.01 },
  { id: 'mauMonthlyGrowthY2', label: 'MAU monthly growth — 2028', unit: 'rate', description: 'Monthly growth in second forecast year.', modelSource: 'SCENARIO_ASSUMPTIONS.*.mauMonthlyGrowthY2', min: 0, max: 1, step: 0.01 },
  { id: 'mauMonthlyGrowthY3', label: 'MAU monthly growth — 2029', unit: 'rate', description: 'Monthly growth in third forecast year.', modelSource: 'SCENARIO_ASSUMPTIONS.*.mauMonthlyGrowthY3', min: 0, max: 1, step: 0.01 },
  { id: 'proConversionRateY1', label: 'Optional Pro conversion — 2027', unit: 'rate of MAU', description: 'Consumer Pro conversion assumption.', modelSource: 'SCENARIO_ASSUMPTIONS.*.proConversionRateY1', min: 0, max: 0.2, step: 0.001 },
  { id: 'proConversionRateY5', label: 'Optional Pro conversion — year 5 target', unit: 'rate of MAU', description: 'Used by the model to interpolate conversion progression.', modelSource: 'SCENARIO_ASSUMPTIONS.*.proConversionRateY5', min: 0, max: 0.2, step: 0.001 },
  { id: 'proArpuMonthly', label: 'Consumer Pro ARPU', unit: 'USD / month', description: 'Monthly price assumption per Pro subscriber.', modelSource: 'SCENARIO_ASSUMPTIONS.*.proArpuMonthly', min: 0, max: 100, step: 0.01 },
  { id: 'b2bNewLogosMonthlyY1', label: 'B2B new logos / month — 2027', unit: 'logos', description: 'New B2B studio customer acquisition assumption.', modelSource: 'SCENARIO_ASSUMPTIONS.*.b2bNewLogosMonthlyY1', min: 0, max: 500, step: 0.01 },
  { id: 'b2bNewLogosMonthlyY2', label: 'B2B new logos / month — 2028', unit: 'logos', description: 'New B2B studio customer acquisition assumption.', modelSource: 'SCENARIO_ASSUMPTIONS.*.b2bNewLogosMonthlyY2', min: 0, max: 500, step: 0.01 },
  { id: 'b2bNewLogosMonthlyY3', label: 'B2B new logos / month — 2029', unit: 'logos', description: 'New B2B studio customer acquisition assumption.', modelSource: 'SCENARIO_ASSUMPTIONS.*.b2bNewLogosMonthlyY3', min: 0, max: 500, step: 0.01 },
  { id: 'b2bArpaMonthlyY1', label: 'B2B ARPA', unit: 'USD / month', description: 'Monthly B2B revenue per account at start.', modelSource: 'SCENARIO_ASSUMPTIONS.*.b2bArpaMonthlyY1', min: 0, max: 50_000, step: 10 },
  { id: 'apiCustomersY2', label: 'API customers — 2028', unit: 'accounts', description: 'API/data infrastructure account assumption.', modelSource: 'SCENARIO_ASSUMPTIONS.*.apiCustomersY2', min: 0, max: 100_000, step: 1 },
  { id: 'apiCustomersY5', label: 'API customers — 2031 target', unit: 'accounts', description: 'Used by the model to interpolate API customer growth.', modelSource: 'SCENARIO_ASSUMPTIONS.*.apiCustomersY5', min: 0, max: 100_000, step: 1 },
  { id: 'apiArpaMonthly', label: 'API ARPA', unit: 'USD / month', description: 'Monthly API revenue per account assumption.', modelSource: 'SCENARIO_ASSUMPTIONS.*.apiArpaMonthly', min: 0, max: 50_000, step: 10 },
  { id: 'adAffiliateRpmPerMauY2', label: 'Ads/sponsors/affiliate yield — 2028', unit: 'USD per free MAU / month', description: 'Advertising and affiliate yield assumption.', modelSource: 'SCENARIO_ASSUMPTIONS.*.adAffiliateRpmPerMauY2', min: 0, max: 10, step: 0.001 },
  { id: 'adAffiliateRpmPerMauY5', label: 'Ads/sponsors/affiliate yield — 2031 target', unit: 'USD per free MAU / month', description: 'Used by the model to interpolate advertising yield.', modelSource: 'SCENARIO_ASSUMPTIONS.*.adAffiliateRpmPerMauY5', min: 0, max: 10, step: 0.001 },
  { id: 'startingHeadcount', label: 'Starting headcount', unit: 'FTEs', description: 'Starting team assumption in the model.', modelSource: 'SCENARIO_ASSUMPTIONS.*.startingHeadcount', min: 0, max: 500, step: 1 },
  { id: 'blendedAnnualCompUsdY1', label: 'Blended annual compensation — 2027', unit: 'USD per FTE / year', description: 'Personnel cost assumption; model applies inflation.', modelSource: 'SCENARIO_ASSUMPTIONS.*.blendedAnnualCompUsdY1', min: 0, max: 500_000, step: 1_000 },
  { id: 'marketingBaseMonthlyY1', label: 'Base monthly marketing spend — 2027', unit: 'USD / month', description: 'Marketing floor assumption.', modelSource: 'SCENARIO_ASSUMPTIONS.*.marketingBaseMonthlyY1', min: 0, max: 1_000_000, step: 100 },
  { id: 'legalComplianceAnnualY1', label: 'Legal/compliance annual base — 2027', unit: 'USD / year', description: 'Legal and governance base assumption.', modelSource: 'SCENARIO_ASSUMPTIONS.*.legalComplianceAnnualY1', min: 0, max: 5_000_000, step: 1_000 },
  { id: 'taxRateIfProfitable', label: 'Tax rate if profitable', unit: 'rate of positive EBITDA', description: 'Tax provision assumption only; not jurisdiction-specific tax advice.', modelSource: 'SCENARIO_ASSUMPTIONS.*.taxRateIfProfitable', min: 0, max: 0.6, step: 0.01 },
];

const SCENARIO_KEY: Record<UkFinancialScenario, ScenarioKey> = {
  best: 'aggressive',
  base: 'base',
  worst: 'conservative',
};

const getDefaultValue = (
  scenario: UkFinancialScenario,
  id: UkEditableAssumptionId
): number => SCENARIO_ASSUMPTIONS[SCENARIO_KEY[scenario]][id] as number;

export function getEffectiveUkAssumption(
  scenario: UkFinancialScenario,
  id: UkEditableAssumptionId,
  overrides: UkFinancialOverrides = {}
): number {
  const override = overrides[scenario]?.[id];
  return typeof override === 'number' && Number.isFinite(override)
    ? override
    : getDefaultValue(scenario, id);
}

export function applyUkAssumptionOverrides(
  scenario: UkFinancialScenario,
  overrides: UkFinancialOverrides = {}
): ScenarioAssumptions {
  const base = SCENARIO_ASSUMPTIONS[SCENARIO_KEY[scenario]];
  const next: ScenarioAssumptions = { ...base };
  for (const definition of UK_ASSUMPTION_DEFINITIONS) {
    const value = overrides[scenario]?.[definition.id];
    if (typeof value === 'number' && Number.isFinite(value)) {
      (next as unknown as Record<string, unknown>)[definition.id] = Math.min(
        definition.max,
        Math.max(definition.min, value)
      );
    }
  }
  return next;
}

const sumMonthly = (
  monthly: ReturnType<typeof runScenarioModel>['monthly'],
  year: number,
  pick: (row: (typeof monthly)[number]) => number
) =>
  monthly
    .filter((row) => row.year === year)
    .reduce((total, row) => total + pick(row), 0);

export function buildUkThreeYearModel(
  scenario: UkFinancialScenario = 'base',
  overrides: UkFinancialOverrides = {},
  generatedAt: string = new Date().toISOString()
): UkThreeYearModel {
  const assumptions = applyUkAssumptionOverrides(scenario, overrides);
  const out = runScenarioModel(assumptions);
  const annual = out.annual.slice(0, 3);
  const monthly = out.monthly.filter((row) => row.year <= 2029);

  let cumulativeFinancing = 0;
  let cumulativeNetIncome = 0;
  let cumulativePreFinancingFcf = 0;
  let peakCumulativeNegativeFcf3y = 0;

  for (const row of monthly) {
    const preFinancing = row.operatingCashFlow - row.capex;
    cumulativePreFinancingFcf += preFinancing;
    if (cumulativePreFinancingFcf < peakCumulativeNegativeFcf3y) {
      peakCumulativeNegativeFcf3y = cumulativePreFinancingFcf;
    }
  }

  const years: UkYearFinancials[] = annual.map((yearRow) => {
    cumulativeFinancing += yearRow.financingCashFlow;
    cumulativeNetIncome += yearRow.netIncome;
    const taxes = sumMonthly(out.monthly, yearRow.year, (row) => row.taxes);
    const cogsAiInference = sumMonthly(out.monthly, yearRow.year, (row) => row.cogsAiInference);
    const cogsCloudInfra = sumMonthly(out.monthly, yearRow.year, (row) => row.cogsCloudInfra);
    const cogsPaymentFees = sumMonthly(out.monthly, yearRow.year, (row) => row.cogsPaymentFees);
    const cogsLicensingContent = sumMonthly(out.monthly, yearRow.year, (row) => row.cogsLicensingContent);
    const personnelCost = out.monthly
      .filter((row) => row.year === yearRow.year)
      .reduce((total, row) => {
        const yearIndex = yearRow.year - 2026;
        const monthlyComp =
          (assumptions.blendedAnnualCompUsdY1 *
            Math.pow(1 + assumptions.annualCompInflationRate, yearIndex - 1)) /
          12;
        return total + row.headcount * monthlyComp;
      }, 0);
    const cash = yearRow.endingCash;
    const contributedCapital = cumulativeFinancing;
    const retainedEarnings = cumulativeNetIncome;
    const liabilities = 0;
    const otherNetAssets = 0;
    const totalAssets = cash + otherNetAssets;
    const balancingDifference = cash - (contributedCapital + retainedEarnings);
    const totalEquity = contributedCapital + retainedEarnings + balancingDifference;
    const totalLiabilitiesAndEquity = liabilities + totalEquity;
    return {
      year: yearRow.year,
      endingMau: yearRow.endingMau,
      revenueConsumerPro: yearRow.revConsumerPro,
      revenueB2bSaas: yearRow.revB2bSaas,
      revenueApiInfra: yearRow.revApiInfra,
      revenueCreatorMarketplace: yearRow.revCreatorMarketplace,
      revenueAdsSponsorsAffiliate: yearRow.revAdsSponsorsAffiliate,
      recognizedRevenue: yearRow.recognizedRevenue,
      exitArr: yearRow.exitArr,
      cogsAiInference,
      cogsCloudInfra,
      cogsPaymentFees,
      cogsLicensingContent,
      totalCogs: yearRow.totalCogs,
      grossProfit: yearRow.grossProfit,
      grossMarginPct: yearRow.grossMarginPct,
      personnelCost,
      operatingExpenses: yearRow.totalOpex,
      ebitda: yearRow.ebitda,
      taxes,
      netIncome: yearRow.netIncome,
      operatingCashFlow: yearRow.operatingCashFlow,
      capex: yearRow.capex,
      financingCashFlow: yearRow.financingCashFlow,
      endingCash: yearRow.endingCash,
      projectedBalanceSheet: {
        cash,
        otherNetAssets,
        totalAssets,
        liabilities,
        contributedCapital,
        retainedEarnings,
        balancingDifference,
        totalEquity,
        totalLiabilitiesAndEquity,
        methodology:
          'Simplified derived projection from the financial model. Assets = cash + identified other net assets; liabilities = 0 (no debt assumption in the model); equity = cumulative financing + cumulative net income + a derived balancing difference for working capital, capex and tax timing. Not statutory accounts and not audited.',
      },
    };
  });

  const illustrativeFundingIn3y = assumptions.fundingSchedule
    .filter((tranche) => tranche.month <= 36)
    .reduce((total, tranche) => total + tranche.amount, 0);
  const breakevenYear = out.ebitdaBreakevenYear;

  return {
    scenario,
    scenarioKey: SCENARIO_KEY[scenario],
    generatedAt,
    assumptions,
    years,
    revenueStreams: [
      { label: 'Consumer Pro', year2027: years[0]?.revenueConsumerPro ?? 0, year2028: years[1]?.revenueConsumerPro ?? 0, year2029: years[2]?.revenueConsumerPro ?? 0 },
      { label: 'B2B SaaS', year2027: years[0]?.revenueB2bSaas ?? 0, year2028: years[1]?.revenueB2bSaas ?? 0, year2029: years[2]?.revenueB2bSaas ?? 0 },
      { label: 'API infrastructure', year2027: years[0]?.revenueApiInfra ?? 0, year2028: years[1]?.revenueApiInfra ?? 0, year2029: years[2]?.revenueApiInfra ?? 0 },
      { label: 'Creator marketplace', year2027: years[0]?.revenueCreatorMarketplace ?? 0, year2028: years[1]?.revenueCreatorMarketplace ?? 0, year2029: years[2]?.revenueCreatorMarketplace ?? 0 },
      { label: 'Ads, sponsors & affiliate', year2027: years[0]?.revenueAdsSponsorsAffiliate ?? 0, year2028: years[1]?.revenueAdsSponsorsAffiliate ?? 0, year2029: years[2]?.revenueAdsSponsorsAffiliate ?? 0 },
    ],
    breakEven: {
      projectedEbitdaBreakevenYear: breakevenYear,
      withinThreeYears: breakevenYear !== null && breakevenYear <= 2029,
      note:
        breakevenYear === null
          ? 'No EBITDA breakeven in the model horizon.'
          : breakevenYear <= 2029
            ? `Projected EBITDA breakeven in ${breakevenYear} (within the three-year window).`
            : `Projected EBITDA breakeven in ${breakevenYear}, beyond the 2027–2029 three-year window.`,
    },
    funding: {
      peakCumulativeNegativeFcf3y: Math.abs(peakCumulativeNegativeFcf3y),
      illustrativeFundingIn3y,
      unsecuredFundingRequestGbp: 250_000,
      securedFundingVerified: 'None verified — no bank receipt, investor subscription or signed funding agreement is in the dossier.',
      note:
        'Funding need is derived from projected pre-financing free cash flow. Illustrative model tranches are uncommitted. The £250,000 ask is proposed and not secured; USD and GBP are not converted.',
    },
    evidenceStatus: {
      actualRevenue: 'No actual revenue verified in the approved dossier.',
      contractedRevenue: 'No signed customer contract or contracted revenue verified.',
      forecastRevenue: 'Projected from the preserved financial model; not achieved results.',
      proposedInvestment: '£250,000 milestone-gated proposal; terms not fixed; not secured.',
      securedInvestment: 'None verified.',
      unsecuredFundingTargets: 'Illustrative model funding tranches; uncommitted and unsecured.',
    },
    totalStatus: 'MODEL GENERATED — forecast only; no actual financial history or secured funding is claimed.',
  };
}

export function validateUkFinancialModel(model: UkThreeYearModel): string[] {
  const issues: string[] = [];
  if (model.years.length !== 3) issues.push('Three-year forecast must contain 3 years');
  if (model.years.map((year) => year.year).join(',') !== '2027,2028,2029') {
    issues.push('Forecast years must be 2027, 2028, 2029');
  }
  for (const year of model.years) {
    if (Math.abs(year.grossProfit - (year.recognizedRevenue - year.totalCogs)) > 0.05) {
      issues.push(`${year.year}: gross profit does not reconcile`);
    }
    if (Math.abs(year.ebitda - (year.grossProfit - year.operatingExpenses)) > 0.05) {
      issues.push(`${year.year}: EBITDA does not reconcile`);
    }
    if (Math.abs(year.netIncome - (year.ebitda - year.taxes)) > 0.05) {
      issues.push(`${year.year}: net income does not reconcile`);
    }
    const bs = year.projectedBalanceSheet;
    if (Math.abs(bs.totalAssets - bs.totalLiabilitiesAndEquity) > 0.05) {
      issues.push(`${year.year}: simplified balance sheet does not balance`);
    }
    if (year.endingCash < 0) issues.push(`${year.year}: projected cash is negative`);
  }
  if (model.evidenceStatus.proposedInvestment.includes('secured') && !model.evidenceStatus.proposedInvestment.includes('not secured')) {
    issues.push('Proposed investment must not be presented as secured');
  }
  return issues;
}

export function loadUkFinancialOverrides(): UkFinancialOverrides {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(UK_FINANCIAL_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as UkFinancialOverrides;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveUkFinancialOverrides(overrides: UkFinancialOverrides): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(UK_FINANCIAL_OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
}

export function setUkAssumptionOverride(
  overrides: UkFinancialOverrides,
  scenario: UkFinancialScenario,
  id: UkEditableAssumptionId,
  value: number
): UkFinancialOverrides {
  return {
    ...overrides,
    [scenario]: { ...(overrides[scenario] ?? {}), [id]: value },
  };
}

export function resetUkScenarioOverrides(
  overrides: UkFinancialOverrides,
  scenario: UkFinancialScenario
): UkFinancialOverrides {
  const next = { ...overrides };
  delete next[scenario];
  return next;
}

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const money = (value: number, currency = 'USD') =>
  `${currency} ${Math.round(value).toLocaleString('en-US')}`;

export function buildUkFinancialModelHtml(
  scenario: UkFinancialScenario = 'base',
  overrides: UkFinancialOverrides = {},
  generatedAt = new Date().toISOString()
): string {
  const model = buildUkThreeYearModel(scenario, overrides, generatedAt);
  const rows = model.years
    .map(
      (year) => `<tr>
<td>${year.year}</td><td>${year.endingMau.toLocaleString('en-US')}</td>
<td>${money(year.recognizedRevenue)}</td><td>${money(year.totalCogs)}</td><td>${money(year.grossProfit)}</td>
<td>${money(year.personnelCost)}</td><td>${money(year.operatingExpenses)}</td><td>${money(year.ebitda)}</td>
<td>${money(year.endingCash)}</td><td>${money(year.projectedBalanceSheet.totalAssets)}</td>
<td>${money(year.projectedBalanceSheet.totalLiabilitiesAndEquity)}</td></tr>`
    )
    .join('');
  const streams = model.revenueStreams
    .map(
      (stream) =>
        `<tr><td>${escapeHtml(stream.label)}</td><td>${money(stream.year2027)}</td><td>${money(stream.year2028)}</td><td>${money(stream.year2029)}</td></tr>`
    )
    .join('');
  return `<!doctype html>
<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>AIGAMERIA UK Three-Year Financial Model 2027–2029</title>
<style>
:root{--bg:#050914;--panel:#0d162b;--text:#f0f5ff;--muted:#9aa9c4;--line:rgba(148,180,255,.2);--orange:#ffb15c;--blue:#6fc7ff;--green:#5fe0a0;--red:#ff9d9d;--font:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;--mono:ui-monospace,SFMono-Regular,Menlo,monospace}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font-family:var(--font);line-height:1.55}.wrap{max-width:1200px;margin:0 auto;padding:28px}.cover,.panel{padding:24px;border:1px solid var(--line);border-radius:20px;background:var(--panel)}h1{font-size:clamp(2rem,5vw,3.2rem);line-height:1.05;margin:0 0 12px;letter-spacing:-.04em}.eyebrow{font-family:var(--mono);font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;color:var(--orange)}.lede,p,li{color:var(--muted);font-size:.82rem}.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:16px}.metrics>div{padding:12px;border:1px solid var(--line);border-radius:12px;background:rgba(5,10,20,.42)}.metrics span{display:block;font-family:var(--mono);font-size:.55rem;text-transform:uppercase;color:var(--orange)}.metrics strong{display:block;margin-top:4px}.panel{margin-top:16px}.scroll{overflow-x:auto;border:1px solid var(--line);border-radius:12px}table{width:100%;border-collapse:collapse;font-size:.72rem}th,td{padding:8px;border-bottom:1px solid var(--line);text-align:left;white-space:nowrap}th{font-family:var(--mono);font-size:.55rem;text-transform:uppercase;color:var(--orange)}.notice{margin-top:14px;padding:12px;border:1px solid rgba(255,177,92,.35);border-radius:12px;background:rgba(255,177,92,.06);color:var(--text);font-size:.78rem}.fine{font-size:.7rem}
@page{size:A4 landscape;margin:12mm}
@media print{body{background:#fff;color:#111}.wrap{padding:0}.cover,.panel,.metrics>div{background:#fff;border-color:#bbb;color:#111}h1,p,li,.lede{color:#333}th{color:#7a3d05}td,th{border-color:#ccc}.scroll{overflow:visible;border-color:#bbb}}
@media(max-width:650px){.wrap{padding:14px}.cover,.panel{padding:14px}}
</style></head><body><div class="wrap">
<header class="cover"><p class="eyebrow">AIGAMERIA · UK three-year financial model</p><h1>2027–2029 Financial Model</h1><p class="lede">Three-year forecast derived from the preserved AIGAMERIA financial model. Assumptions are editable in the application and remain traceable to model sources. This document is a forecast, not historical financial statements or secured funding evidence.</p>
<div class="metrics"><div><span>Scenario</span><strong>${escapeHtml(scenario.toUpperCase())}</strong><small>Model source: ${escapeHtml(model.scenarioKey)}</small></div><div><span>Generated</span><strong>${escapeHtml(generatedAt)}</strong><small>UK model v1</small></div><div><span>3-year funding need</span><strong>${money(model.funding.peakCumulativeNegativeFcf3y)}</strong><small>Peak cumulative negative pre-financing FCF (derived)</small></div><div><span>Proposed GBP request</span><strong>GBP ${model.funding.unsecuredFundingRequestGbp.toLocaleString('en-US')}</strong><small>Not secured; separate from USD</small></div><div><span>Projected EBITDA breakeven</span><strong>${model.breakEven.projectedEbitdaBreakevenYear ?? 'Not in horizon'}</strong><small>${escapeHtml(model.breakEven.note)}</small></div><div><span>Status</span><strong>FORECAST</strong><small>No actual revenue/contracted revenue verified</small></div></div>
<p class="notice">${escapeHtml(model.totalStatus)} ${escapeHtml(model.funding.note)}</p></header>
<section class="panel"><h2>Evidence separation</h2><ul>${Object.entries(model.evidenceStatus).map(([key, value]) => `<li><strong>${escapeHtml(key)}:</strong> ${escapeHtml(value)}</li>`).join('')}</ul></section>
<section class="panel"><h2>Revenue by business stream</h2><div class="scroll"><table><thead><tr><th>Stream</th><th>2027</th><th>2028</th><th>2029</th></tr></thead><tbody>${streams}</tbody></table></div></section>
<section class="panel"><h2>Profit and loss, cash flow and simplified balance sheet</h2><div class="scroll"><table><thead><tr><th>Year</th><th>Ending MAU</th><th>Recognized revenue</th><th>Total COGS</th><th>Gross profit</th><th>Personnel (est. allocation)</th><th>Operating expenses</th><th>EBITDA</th><th>Ending cash</th><th>Total assets</th><th>Total liabilities &amp; equity</th></tr></thead><tbody>${rows}</tbody></table></div><p class="fine">${escapeHtml(model.years[0]?.projectedBalanceSheet.methodology ?? '')}</p></section>
<section class="panel"><h2>Break-even and funding requirements</h2><p>${escapeHtml(model.breakEven.note)}</p><p>Peak cumulative negative pre-financing free cash flow in 2027–2029: <strong>${money(model.funding.peakCumulativeNegativeFcf3y)}</strong>. Illustrative funding schedule in the first 36 months: <strong>${money(model.funding.illustrativeFundingIn3y)}</strong> (uncommitted). Proposed GBP request: <strong>GBP 250,000</strong> (not secured).</p><p>${escapeHtml(model.funding.securedFundingVerified)}</p></section>
</div></body></html>`;
}
