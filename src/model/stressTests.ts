import {
  SCENARIO_ASSUMPTIONS,
  runScenarioModel,
  type ScenarioAssumptions,
} from './financialModel';

export interface StressTestResult {
  id: string;
  name: string;
  category: string;
  description: string;
  y5RecognizedRevenue: number;
  y5Ebitda: number;
  y5EndingCash: number;
  peakFundingNeed: number;
  minCashBalance: number;
  ebitdaBreakevenYear: number | null;
  firstCashPositiveYear: number | null;
  finite: boolean;
}

interface StressTestDefinition {
  id: string;
  name: string;
  category: string;
  description: string;
  mutate: (base: ScenarioAssumptions) => ScenarioAssumptions;
}

const base = SCENARIO_ASSUMPTIONS.base;

const noGrowth = {
  mauMonthlyGrowthY1: 0,
  mauMonthlyGrowthY2: 0,
  mauMonthlyGrowthY3: 0,
  mauMonthlyGrowthY4: 0,
  mauMonthlyGrowthY5: 0,
};

export const STRESS_TEST_DEFINITIONS: StressTestDefinition[] = [
  {
    id: 'STRESS-00',
    name: 'Base Case reference',
    category: 'Reference',
    description: 'Plan anchor used for every stress comparison.',
    mutate: (a) => ({ ...a }),
  },
  {
    id: 'STRESS-01',
    name: 'Zero users',
    category: 'Demand collapse',
    description:
      'No starting MAU or growth, no Pro conversion, no B2B/API logos, no marketplace or ad yield. Fixed payroll and compliance costs remain.',
    mutate: (a) => ({
      ...a,
      ...noGrowth,
      initialMauM1: 0,
      proConversionRateY1: 0,
      proConversionRateY5: 0,
      proConversionRateY11: 0,
      b2bNewLogosMonthlyY1: 0,
      b2bNewLogosMonthlyY2: 0,
      b2bNewLogosMonthlyY3: 0,
      b2bNewLogosMonthlyY4: 0,
      b2bNewLogosMonthlyY5: 0,
      b2bEndCustomersY6toY11: [0, 0, 0, 0, 0, 0],
      b2bPilotStartMonth: 1,
      apiStartMonth: 100,
      apiCustomersY2: 0,
      apiCustomersY5: 0,
      apiCustomersY11: 0,
      marketplaceStartMonth: 100,
      adStartMonth: 100,
      adAffiliateRpmPerMauY5: 0,
      adAffiliateRpmPerMauY11: 0,
    }),
  },
  {
    id: 'STRESS-02',
    name: 'Negative growth',
    category: 'Demand contraction',
    description:
      'MAU contracts throughout Years 1–5 instead of growing, while pricing, conversion and B2B acquisition remain at Base Case.',
    mutate: (a) => ({
      ...a,
      mauMonthlyGrowthY1: -0.1,
      mauMonthlyGrowthY2: -0.05,
      mauMonthlyGrowthY3: -0.02,
      mauMonthlyGrowthY4: 0,
      mauMonthlyGrowthY5: 0,
    }),
  },
  {
    id: 'STRESS-03',
    name: 'High churn',
    category: 'Retention shock',
    description:
      'Consumer Pro monthly churn triples from 4.5% to 13.5%, and B2B monthly logo churn rises from 1.4% to 4.2%.',
    mutate: (a) => ({
      ...a,
      proMonthlyChurn: a.proMonthlyChurn * 3,
      b2bMonthlyLogoChurn: a.b2bMonthlyLogoChurn * 3,
    }),
  },
  {
    id: 'STRESS-04',
    name: 'No funding',
    category: 'Capital shock',
    description:
      'All illustrative equity tranches are removed. This tests whether operations remain numerically valid and where cash turns negative.',
    mutate: (a) => ({ ...a, fundingSchedule: [] }),
  },
  {
    id: 'STRESS-05',
    name: 'Delayed funding',
    category: 'Capital timing shock',
    description:
      'Every illustrative tranche is delayed by 12 months, testing a prolonged cash-trough period without removing the capital envelope.',
    mutate: (a) => ({
      ...a,
      fundingSchedule: a.fundingSchedule.map((tranche) => ({
        ...tranche,
        month: Math.min(60, tranche.month + 12),
      })),
    }),
  },
  {
    id: 'STRESS-06',
    name: 'High AI inference cost',
    category: 'Unit-cost shock',
    description:
      'Free-user AI inference cost triples and per-Pro-user inference cost doubles, with caching and model routing unchanged.',
    mutate: (a) => ({
      ...a,
      aiInferenceCostPerFreeMauY1: a.aiInferenceCostPerFreeMauY1 * 3,
      aiInferenceCostPerFreeMauY5: a.aiInferenceCostPerFreeMauY5 * 3,
      aiInferenceCostPerProUser: a.aiInferenceCostPerProUser * 2,
    }),
  },
  {
    id: 'STRESS-07',
    name: 'Low advertising yield',
    category: 'Monetization shock',
    description:
      'Year 5 ad and affiliate RPM falls by 75%, with no corresponding reduction in free-user cost.',
    mutate: (a) => ({
      ...a,
      adAffiliateRpmPerMauY5: a.adAffiliateRpmPerMauY5 * 0.25,
      adAffiliateRpmPerMauY11: a.adAffiliateRpmPerMauY11 * 0.25,
    }),
  },
  {
    id: 'STRESS-08',
    name: 'B2B acquisition failure',
    category: 'Commercial shock',
    description:
      'New B2B studio logos fall to zero and monthly logo churn rises to 10%, while consumer assumptions remain at Base Case.',
    mutate: (a) => ({
      ...a,
      b2bNewLogosMonthlyY1: 0,
      b2bNewLogosMonthlyY2: 0,
      b2bNewLogosMonthlyY3: 0,
      b2bNewLogosMonthlyY4: 0,
      b2bNewLogosMonthlyY5: 0,
      b2bMonthlyLogoChurn: 0.1,
    }),
  },
  {
    id: 'STRESS-09',
    name: 'High operating expenses',
    category: 'Cost shock',
    description:
      'Blended compensation rises 50%, marketing floor doubles, legal and governance cost rises 150%, and GTM spend rises to 30% of revenue.',
    mutate: (a) => ({
      ...a,
      blendedAnnualCompUsdY1: a.blendedAnnualCompUsdY1 * 1.5,
      marketingBaseMonthlyY1: a.marketingBaseMonthlyY1 * 2,
      legalComplianceAnnualY1: a.legalComplianceAnnualY1 * 2.5,
      gtmMarketingPercentOfTargetOrFloor: 0.3,
    }),
  },
  {
    id: 'STRESS-10',
    name: 'Negative cash trough',
    category: 'Liquidity shock',
    description:
      'No funding, high operating expenses and high AI cost combine to force a negative unrestricted cash balance.',
    mutate: (a) => ({
      ...a,
      fundingSchedule: [],
      blendedAnnualCompUsdY1: a.blendedAnnualCompUsdY1 * 1.5,
      marketingBaseMonthlyY1: a.marketingBaseMonthlyY1 * 2,
      legalComplianceAnnualY1: a.legalComplianceAnnualY1 * 2.5,
      aiInferenceCostPerFreeMauY1: a.aiInferenceCostPerFreeMauY1 * 3,
      aiInferenceCostPerFreeMauY5: a.aiInferenceCostPerFreeMauY5 * 3,
    }),
  },
  {
    id: 'STRESS-11',
    name: 'Extreme combined downside',
    category: 'Combined shock',
    description:
      'Almost-flat MAU, 8% Pro churn, tripled AI inference cost, 75% lower ad yield, near-zero B2B acquisition and no funding.',
    mutate: (a) => ({
      ...a,
      mauMonthlyGrowthY1: 0.03,
      mauMonthlyGrowthY2: 0.015,
      mauMonthlyGrowthY3: 0.01,
      mauMonthlyGrowthY4: 0.005,
      mauMonthlyGrowthY5: 0.005,
      proConversionRateY1: a.proConversionRateY1 * 0.5,
      proConversionRateY5: a.proConversionRateY5 * 0.5,
      proMonthlyChurn: 0.08,
      aiInferenceCostPerFreeMauY1: a.aiInferenceCostPerFreeMauY1 * 3,
      aiInferenceCostPerFreeMauY5: a.aiInferenceCostPerFreeMauY5 * 3,
      aiInferenceCostPerProUser: a.aiInferenceCostPerProUser * 2,
      adAffiliateRpmPerMauY5: a.adAffiliateRpmPerMauY5 * 0.25,
      adAffiliateRpmPerMauY11: a.adAffiliateRpmPerMauY11 * 0.25,
      b2bNewLogosMonthlyY1: a.b2bNewLogosMonthlyY1 * 0.2,
      b2bNewLogosMonthlyY2: a.b2bNewLogosMonthlyY2 * 0.2,
      b2bNewLogosMonthlyY3: a.b2bNewLogosMonthlyY3 * 0.2,
      b2bNewLogosMonthlyY4: a.b2bNewLogosMonthlyY4 * 0.2,
      b2bNewLogosMonthlyY5: a.b2bNewLogosMonthlyY5 * 0.2,
      b2bMonthlyLogoChurn: 0.03,
      fundingSchedule: [],
    }),
  },
];

function isFiniteResult(values: number[]): boolean {
  return values.every((value) => Number.isFinite(value));
}

export function runStressTests(): StressTestResult[] {
  return STRESS_TEST_DEFINITIONS.map((definition) => {
    const out = runScenarioModel(definition.mutate({ ...base }));
    const y5 = out.annual[4];
    const firstCashPositive = out.annual.find((year) => year.operatingCashFlow > 0);
    const finite = isFiniteResult([
      y5.recognizedRevenue,
      y5.ebitda,
      y5.endingCash,
      y5.exitArr,
      out.peakCumulativeNegativeFcf,
      out.minCashBalance,
    ]);

    return {
      id: definition.id,
      name: definition.name,
      category: definition.category,
      description: definition.description,
      y5RecognizedRevenue: y5.recognizedRevenue,
      y5Ebitda: y5.ebitda,
      y5EndingCash: y5.endingCash,
      peakFundingNeed: out.peakCumulativeNegativeFcf,
      minCashBalance: out.minCashBalance,
      ebitdaBreakevenYear: out.ebitdaBreakevenYear,
      firstCashPositiveYear: firstCashPositive ? firstCashPositive.year : null,
      finite,
    };
  });
}
