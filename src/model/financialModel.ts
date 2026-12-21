export type ScenarioKey = 'conservative' | 'base' | 'aggressive';

export interface ScenarioAssumptions {
  key: ScenarioKey;
  label: string;
  description: string;
  // User & Engagement Drivers
  initialMauM1: number;
  mauMonthlyGrowthY1: number;
  mauMonthlyGrowthY2: number;
  mauMonthlyGrowthY3: number;
  mauMonthlyGrowthY4: number;
  mauMonthlyGrowthY5: number;
  mauAnnualGrowthY6toY11: number[]; // Y6(2032) .. Y11(2037)
  // Pro Conversion & Pricing
  proConversionRateY1: number;
  proConversionRateY5: number;
  proConversionRateY11: number;
  proArpuMonthly: number;
  proMonthlyChurn: number;
  // B2B Studio / Developer SaaS
  b2bPilotStartMonth: number; // 1-based month index
  b2bNewLogosMonthlyY1: number;
  b2bNewLogosMonthlyY2: number;
  b2bNewLogosMonthlyY3: number;
  b2bNewLogosMonthlyY4: number;
  b2bNewLogosMonthlyY5: number;
  b2bEndCustomersY6toY11: number[];
  b2bArpaMonthlyY1: number;
  b2bArpaAnnualGrowth: number;
  b2bMonthlyLogoChurn: number;
  b2bAnnualPrepayShare: number;
  // API & Data Infrastructure
  apiStartMonth: number;
  apiCustomersY2: number;
  apiCustomersY5: number;
  apiCustomersY11: number;
  apiArpaMonthly: number;
  // Creator Tools & Marketplace
  marketplaceStartMonth: number;
  creatorProShareOfMau: number;
  marketplaceGmvPerMauMonthlyY5: number;
  marketplaceTakeRate: number;
  // Advertising, Sponsorships & Affiliate (Free-to-User Ethical Layer)
  adStartMonth: number;
  adAffiliateRpmPerMauY2: number;
  adAffiliateRpmPerMauY5: number;
  adAffiliateRpmPerMauY11: number;
  // COGS & Unit Cost Drivers
  aiInferenceCostPerFreeMauY1: number;
  aiInferenceCostPerFreeMauY5: number;
  aiInferenceCostPerProUser: number;
  cloudInfraCostPerMau: number;
  paymentProcessingFeeRate: number;
  archiveLicensingShareOfAdRev: number;
  // Operating Cost & Headcount Drivers
  startingHeadcount: number;
  headcountByYearEnd: number[]; // Y1..Y11 (11 values)
  blendedAnnualCompUsdY1: number;
  annualCompInflationRate: number;
  gtmMarketingPercentOfTargetOrFloor: number;
  marketingBaseMonthlyY1: number;
  legalComplianceAnnualY1: number;
  gaToolsPercentOfPayroll: number;
  capexPercentOfPayroll: number;
  // Staged Uncommitted Target Capital Tranches (Month 1-based -> USD)
  fundingSchedule: { month: number; label: string; amount: number }[];
  // Valuation / Discount Rate for Sensitivity
  taxRateIfProfitable: number;
}

export interface MonthlyProjection {
  monthIndex: number; // 1..60
  year: number; // 2027..2031
  monthInYear: number; // 1..12
  periodLabel: string; // e.g., "2027-01"
  mau: number;
  freeMau: number;
  proSubscribers: number;
  b2bCustomers: number;
  apiCustomers: number;
  // Revenue Breakdown (Recognized Revenue)
  revConsumerPro: number;
  revB2bSaas: number;
  revApiInfra: number;
  revCreatorMarketplace: number;
  revAdsSponsorsAffiliate: number;
  recognizedRevenue: number;
  // Non-GAAP / Cash / Commitment Metrics (Strictly Separated)
  mrr: number;
  exitArr: number; // mrr * 12
  bookings: number;
  cashReceipts: number;
  // Cost of Revenue
  cogsAiInference: number;
  cogsCloudInfra: number;
  cogsPaymentFees: number;
  cogsLicensingContent: number;
  totalCogs: number;
  grossProfit: number;
  grossMarginPct: number;
  // Operating Expenses
  headcount: number;
  opexRdEngineering: number;
  opexProductOps: number;
  opexSalesMarketing: number;
  opexLegalGovernance: number;
  opexGaAdmin: number;
  totalOpex: number;
  // Profitability & Cash
  ebitda: number;
  ebitdaMarginPct: number;
  taxes: number;
  netIncome: number;
  capex: number;
  workingCapitalDelta: number;
  operatingCashFlow: number;
  financingCashFlow: number;
  netCashFlow: number;
  beginningCash: number;
  endingCash: number;
  monthlyNetBurn: number; // >0 when cash-burning before financing
  cashRunwayMonths: number | null; // null = Cash Flow Positive
}

export interface AnnualProjection {
  yearIndex: number; // 1..11
  year: number; // 2027..2037
  endingMau: number;
  endingProSubscribers: number;
  endingB2bCustomers: number;
  endingApiCustomers: number;
  // Revenue (Recognized)
  revConsumerPro: number;
  revB2bSaas: number;
  revApiInfra: number;
  revCreatorMarketplace: number;
  revAdsSponsorsAffiliate: number;
  recognizedRevenue: number;
  // Strictly Separated Recurring & Cash Metrics
  endingMrr: number;
  exitArr: number;
  annualBookings: number;
  annualCashReceipts: number;
  // Cost & Margin
  totalCogs: number;
  grossProfit: number;
  grossMarginPct: number;
  // OpEx
  endingHeadcount: number;
  opexRdEngineering: number;
  opexProductOps: number;
  opexSalesMarketing: number;
  opexLegalGovernance: number;
  opexGaAdmin: number;
  totalOpex: number;
  // Profitability & Cash
  ebitda: number;
  ebitdaMarginPct: number;
  netIncome: number;
  capex: number;
  operatingCashFlow: number;
  financingCashFlow: number;
  endingCash: number;
  aiCostPerMauMonthlyAvg: number;
  runwayMonthsAtYearEnd: number | null;
}

export interface UnitEconomicsSummary {
  consumerProArpu: number;
  consumerProGrossMarginPct: number;
  consumerProCac: number;
  consumerProLtv: number;
  consumerProLtvCac: number;
  consumerProPaybackMonths: number;
  b2bArpaMonthlyY3: number;
  b2bGrossMarginPct: number;
  b2bCac: number;
  b2bLtv: number;
  b2bLtvCac: number;
  b2bPaybackMonths: number;
  freeUserAnnualAiInfraCost: number;
  freeUserAnnualAdAffiliateYieldY5: number;
}

export interface SensitivityRow {
  parameter: string;
  variationLabel: string;
  y5RecognizedRevenue: number;
  y5Ebitda: number;
  y5EndingCash: number;
  peakFundingNeed: number;
}

export interface ScenarioOutput {
  assumptions: ScenarioAssumptions;
  monthly: MonthlyProjection[];
  annual: AnnualProjection[];
  unitEconomics: UnitEconomicsSummary;
  peakCumulativeNegativeFcf: number;
  totalTargetCapitalRaisedY1toY5: number;
  ebitdaBreakevenYear: number | null;
  minCashBalance: number;
}

export const SCENARIO_ASSUMPTIONS: Record<ScenarioKey, ScenarioAssumptions> = {
  conservative: {
    key: 'conservative',
    label: 'Conservative',
    description:
      'Slower organic adoption, delayed B2B enterprise cycles, restrained ad monetization, and disciplined headcount pacing.',
    initialMauM1: 12_000,
    mauMonthlyGrowthY1: 0.21,
    mauMonthlyGrowthY2: 0.10,
    mauMonthlyGrowthY3: 0.065,
    mauMonthlyGrowthY4: 0.045,
    mauMonthlyGrowthY5: 0.035,
    mauAnnualGrowthY6toY11: [0.30, 0.24, 0.19, 0.15, 0.12, 0.09],
    proConversionRateY1: 0.005,
    proConversionRateY5: 0.015,
    proConversionRateY11: 0.022,
    proArpuMonthly: 7.99,
    proMonthlyChurn: 0.055,
    b2bPilotStartMonth: 9,
    b2bNewLogosMonthlyY1: 0.85,
    b2bNewLogosMonthlyY2: 1.8,
    b2bNewLogosMonthlyY3: 3.2,
    b2bNewLogosMonthlyY4: 5.0,
    b2bNewLogosMonthlyY5: 7.2,
    b2bEndCustomersY6toY11: [275, 375, 490, 615, 750, 900],
    b2bArpaMonthlyY1: 1100,
    b2bArpaAnnualGrowth: 0.05,
    b2bMonthlyLogoChurn: 0.018,
    b2bAnnualPrepayShare: 0.20,
    apiStartMonth: 18,
    apiCustomersY2: 16,
    apiCustomersY5: 175,
    apiCustomersY11: 680,
    apiArpaMonthly: 340,
    marketplaceStartMonth: 21,
    creatorProShareOfMau: 0.002,
    marketplaceGmvPerMauMonthlyY5: 0.12,
    marketplaceTakeRate: 0.10,
    adStartMonth: 15,
    adAffiliateRpmPerMauY2: 0.028,
    adAffiliateRpmPerMauY5: 0.080,
    adAffiliateRpmPerMauY11: 0.135,
    aiInferenceCostPerFreeMauY1: 0.032,
    aiInferenceCostPerFreeMauY5: 0.018,
    aiInferenceCostPerProUser: 0.72,
    cloudInfraCostPerMau: 0.012,
    paymentProcessingFeeRate: 0.032,
    archiveLicensingShareOfAdRev: 0.15,
    startingHeadcount: 4,
    headcountByYearEnd: [7, 13, 20, 28, 36, 46, 56, 66, 76, 86, 96],
    blendedAnnualCompUsdY1: 106_000,
    annualCompInflationRate: 0.03,
    gtmMarketingPercentOfTargetOrFloor: 0.20,
    marketingBaseMonthlyY1: 7_500,
    legalComplianceAnnualY1: 90_000,
    gaToolsPercentOfPayroll: 0.15,
    capexPercentOfPayroll: 0.025,
    fundingSchedule: [
      { month: 1, label: 'Illustrative Pre-Seed / Seed', amount: 1_500_000 },
      { month: 15, label: 'Illustrative Series A', amount: 4_500_000 },
      { month: 36, label: 'Illustrative Series B (Growth)', amount: 5_500_000 },
    ],
    taxRateIfProfitable: 0.21,
  },
  base: {
    key: 'base',
    label: 'Base',
    description:
      'Balanced execution: community-led PLG launch, steady B2B studio adoption from Q3 2027, and multi-model AI routing efficiency.',
    initialMauM1: 15_000,
    mauMonthlyGrowthY1: 0.25,
    mauMonthlyGrowthY2: 0.115,
    mauMonthlyGrowthY3: 0.075,
    mauMonthlyGrowthY4: 0.052,
    mauMonthlyGrowthY5: 0.042,
    mauAnnualGrowthY6toY11: [0.34, 0.27, 0.22, 0.18, 0.14, 0.11],
    proConversionRateY1: 0.008,
    proConversionRateY5: 0.020,
    proConversionRateY11: 0.028,
    proArpuMonthly: 8.99,
    proMonthlyChurn: 0.045,
    b2bPilotStartMonth: 7,
    b2bNewLogosMonthlyY1: 1.6,
    b2bNewLogosMonthlyY2: 3.4,
    b2bNewLogosMonthlyY3: 6.2,
    b2bNewLogosMonthlyY4: 9.8,
    b2bNewLogosMonthlyY5: 13.5,
    b2bEndCustomersY6toY11: [520, 740, 1000, 1300, 1630, 2000],
    b2bArpaMonthlyY1: 1450,
    b2bArpaAnnualGrowth: 0.05,
    b2bMonthlyLogoChurn: 0.014,
    b2bAnnualPrepayShare: 0.30,
    apiStartMonth: 15,
    apiCustomersY2: 45,
    apiCustomersY5: 420,
    apiCustomersY11: 1650,
    apiArpaMonthly: 460,
    marketplaceStartMonth: 18,
    creatorProShareOfMau: 0.003,
    marketplaceGmvPerMauMonthlyY5: 0.20,
    marketplaceTakeRate: 0.12,
    adStartMonth: 13,
    adAffiliateRpmPerMauY2: 0.045,
    adAffiliateRpmPerMauY5: 0.115,
    adAffiliateRpmPerMauY11: 0.19,
    aiInferenceCostPerFreeMauY1: 0.029,
    aiInferenceCostPerFreeMauY5: 0.017,
    aiInferenceCostPerProUser: 0.68,
    cloudInfraCostPerMau: 0.011,
    paymentProcessingFeeRate: 0.032,
    archiveLicensingShareOfAdRev: 0.15,
    startingHeadcount: 5,
    headcountByYearEnd: [10, 20, 34, 52, 72, 96, 122, 148, 174, 200, 225],
    blendedAnnualCompUsdY1: 116_000,
    annualCompInflationRate: 0.035,
    gtmMarketingPercentOfTargetOrFloor: 0.22,
    marketingBaseMonthlyY1: 11_000,
    legalComplianceAnnualY1: 120_000,
    gaToolsPercentOfPayroll: 0.15,
    capexPercentOfPayroll: 0.025,
    fundingSchedule: [
      { month: 1, label: 'Illustrative Seed Round', amount: 2_200_000 },
      { month: 15, label: 'Illustrative Series A', amount: 6_500_000 },
      { month: 36, label: 'Illustrative Series B', amount: 10_000_000 },
    ],
    taxRateIfProfitable: 0.21,
  },
  aggressive: {
    key: 'aggressive',
    label: 'Aggressive',
    description:
      'Viral creator-led breakout, rapid Game Sub & HTML5 Archive syndication, and accelerated global B2B enterprise expansion.',
    initialMauM1: 18_000,
    mauMonthlyGrowthY1: 0.29,
    mauMonthlyGrowthY2: 0.13,
    mauMonthlyGrowthY3: 0.082,
    mauMonthlyGrowthY4: 0.058,
    mauMonthlyGrowthY5: 0.044,
    mauAnnualGrowthY6toY11: [0.36, 0.29, 0.23, 0.19, 0.15, 0.12],
    proConversionRateY1: 0.010,
    proConversionRateY5: 0.023,
    proConversionRateY11: 0.031,
    proArpuMonthly: 9.49,
    proMonthlyChurn: 0.040,
    b2bPilotStartMonth: 6,
    b2bNewLogosMonthlyY1: 2.2,
    b2bNewLogosMonthlyY2: 4.8,
    b2bNewLogosMonthlyY3: 9.0,
    b2bNewLogosMonthlyY4: 14.5,
    b2bNewLogosMonthlyY5: 20.0,
    b2bEndCustomersY6toY11: [820, 1180, 1600, 2080, 2600, 3200],
    b2bArpaMonthlyY1: 1650,
    b2bArpaAnnualGrowth: 0.06,
    b2bMonthlyLogoChurn: 0.012,
    b2bAnnualPrepayShare: 0.35,
    apiStartMonth: 13,
    apiCustomersY2: 80,
    apiCustomersY5: 680,
    apiCustomersY11: 2600,
    apiArpaMonthly: 520,
    marketplaceStartMonth: 15,
    creatorProShareOfMau: 0.004,
    marketplaceGmvPerMauMonthlyY5: 0.26,
    marketplaceTakeRate: 0.13,
    adStartMonth: 12,
    adAffiliateRpmPerMauY2: 0.055,
    adAffiliateRpmPerMauY5: 0.135,
    adAffiliateRpmPerMauY11: 0.22,
    aiInferenceCostPerFreeMauY1: 0.028,
    aiInferenceCostPerFreeMauY5: 0.016,
    aiInferenceCostPerProUser: 0.66,
    cloudInfraCostPerMau: 0.011,
    paymentProcessingFeeRate: 0.031,
    archiveLicensingShareOfAdRev: 0.16,
    startingHeadcount: 6,
    headcountByYearEnd: [14, 30, 52, 82, 118, 160, 205, 250, 295, 340, 385],
    blendedAnnualCompUsdY1: 122_000,
    annualCompInflationRate: 0.035,
    gtmMarketingPercentOfTargetOrFloor: 0.23,
    marketingBaseMonthlyY1: 17_000,
    legalComplianceAnnualY1: 145_000,
    gaToolsPercentOfPayroll: 0.15,
    capexPercentOfPayroll: 0.025,
    fundingSchedule: [
      { month: 1, label: 'Illustrative Seed Round', amount: 3_000_000 },
      { month: 14, label: 'Illustrative Series A', amount: 9_500_000 },
      { month: 33, label: 'Illustrative Series B', amount: 18_000_000 },
    ],
    taxRateIfProfitable: 0.21,
  },
};

function lerp(start: number, end: number, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return start + (end - start) * clamped;
}

export function runScenarioModel(
  assumptions: ScenarioAssumptions
): ScenarioOutput {
  const monthly: MonthlyProjection[] = [];
  let currentMau = assumptions.initialMauM1;
  let b2bCustomers = 0;
  let apiCustomers = 0;
  let beginningCash = 0;
  let prevB2bAnnualPrepayDeferred = 0;
  let prevRevenueForWc = 0;

  let cumulativeFcf = 0;
  let peakCumulativeNegativeFcf = 0;
  let minCashBalance = Infinity;

  const fundingByMonth = new Map<number, number>();
  for (const tranche of assumptions.fundingSchedule) {
    fundingByMonth.set(
      tranche.month,
      (fundingByMonth.get(tranche.month) ?? 0) + tranche.amount
    );
  }

  for (let m = 1; m <= 60; m++) {
    const yearIdx = Math.ceil(m / 12); // 1..5
    const year = 2026 + yearIdx; // 2027..2031
    const monthInYear = ((m - 1) % 12) + 1;
    const periodLabel = `${year}-${String(monthInYear).padStart(2, '0')}`;

    // MAU progression
    if (m > 1) {
      const growthRate =
        yearIdx === 1
          ? assumptions.mauMonthlyGrowthY1
          : yearIdx === 2
            ? assumptions.mauMonthlyGrowthY2
            : yearIdx === 3
              ? assumptions.mauMonthlyGrowthY3
              : yearIdx === 4
                ? assumptions.mauMonthlyGrowthY4
                : assumptions.mauMonthlyGrowthY5;
      currentMau = currentMau * (1 + growthRate);
    }
    const mau = Math.round(currentMau);

    // Pro Conversion progression (linear ramp from M1 to M60)
    const proConvRate = lerp(
      assumptions.proConversionRateY1,
      assumptions.proConversionRateY5,
      (m - 1) / 59
    );
    const proSubscribers = Math.round(mau * proConvRate);
    const freeMau = Math.max(0, mau - proSubscribers);

    // B2B Studio / Publisher Logos
    if (m >= assumptions.b2bPilotStartMonth) {
      const newLogos =
        yearIdx === 1
          ? assumptions.b2bNewLogosMonthlyY1
          : yearIdx === 2
            ? assumptions.b2bNewLogosMonthlyY2
            : yearIdx === 3
              ? assumptions.b2bNewLogosMonthlyY3
              : yearIdx === 4
                ? assumptions.b2bNewLogosMonthlyY4
                : assumptions.b2bNewLogosMonthlyY5;
      b2bCustomers = Math.max(
        0,
        b2bCustomers * (1 - assumptions.b2bMonthlyLogoChurn) + newLogos
      );
    }
    const b2bRounded = Math.round(b2bCustomers);
    const b2bArpaMonthly =
      assumptions.b2bArpaMonthlyY1 *
      Math.pow(1 + assumptions.b2bArpaAnnualGrowth, (m - 1) / 12);

    // API Customers
    if (m >= assumptions.apiStartMonth) {
      const target =
        m <= 24
          ? lerp(2, assumptions.apiCustomersY2, (m - assumptions.apiStartMonth) / Math.max(1, 24 - assumptions.apiStartMonth))
          : lerp(assumptions.apiCustomersY2, assumptions.apiCustomersY5, (m - 24) / 36);
      apiCustomers = Math.max(0, Math.round(target));
    }

    // Recognized Monthly Revenues
    const revConsumerPro = proSubscribers * assumptions.proArpuMonthly;
    const revB2bSaas = b2bRounded * b2bArpaMonthly;
    const revApiInfra = apiCustomers * assumptions.apiArpaMonthly;

    let revCreatorMarketplace = 0;
    if (m >= assumptions.marketplaceStartMonth) {
      const mktT =
        (m - assumptions.marketplaceStartMonth) /
        Math.max(1, 60 - assumptions.marketplaceStartMonth);
      const gmvPerMau = lerp(0.02, assumptions.marketplaceGmvPerMauMonthlyY5, mktT);
      revCreatorMarketplace = mau * gmvPerMau * assumptions.marketplaceTakeRate;
    }

    let revAdsSponsorsAffiliate = 0;
    if (m >= assumptions.adStartMonth) {
      const rpm =
        m <= 24
          ? lerp(
              0.01,
              assumptions.adAffiliateRpmPerMauY2,
              (m - assumptions.adStartMonth) /
                Math.max(1, 24 - assumptions.adStartMonth)
            )
          : lerp(
              assumptions.adAffiliateRpmPerMauY2,
              assumptions.adAffiliateRpmPerMauY5,
              (m - 24) / 36
            );
      revAdsSponsorsAffiliate = freeMau * rpm;
    }

    const recognizedRevenue =
      revConsumerPro +
      revB2bSaas +
      revApiInfra +
      revCreatorMarketplace +
      revAdsSponsorsAffiliate;

    // Strictly Separated Recurring & Cash Commitments
    const mrr = revConsumerPro + revB2bSaas + revApiInfra;
    const exitArr = mrr * 12;

    // Bookings include annual B2B prepayments committed this month
    const newB2bMrrAdded =
      m >= assumptions.b2bPilotStartMonth
        ? (yearIdx === 1
            ? assumptions.b2bNewLogosMonthlyY1
            : yearIdx === 2
              ? assumptions.b2bNewLogosMonthlyY2
              : yearIdx === 3
                ? assumptions.b2bNewLogosMonthlyY3
                : yearIdx === 4
                  ? assumptions.b2bNewLogosMonthlyY4
                  : assumptions.b2bNewLogosMonthlyY5) * b2bArpaMonthly
        : 0;
    const annualB2bUpfrontBookingBoost =
      newB2bMrrAdded * assumptions.b2bAnnualPrepayShare * 11;
    const bookings = recognizedRevenue + annualB2bUpfrontBookingBoost;

    // Deferred revenue cash receipt timing (B2B annual prepay collected upfront, amortized over 12 months)
    const deferredBalanceTarget =
      revB2bSaas * assumptions.b2bAnnualPrepayShare * 5.5;
    const deferredDelta = deferredBalanceTarget - prevB2bAnnualPrepayDeferred;
    prevB2bAnnualPrepayDeferred = deferredBalanceTarget;
    const cashReceipts = Math.max(0, recognizedRevenue + deferredDelta);

    // Cost of Revenue (COGS)
    const aiCostPerFreeMau = lerp(
      assumptions.aiInferenceCostPerFreeMauY1,
      assumptions.aiInferenceCostPerFreeMauY5,
      (m - 1) / 59
    );
    const cogsAiInference =
      freeMau * aiCostPerFreeMau +
      proSubscribers * assumptions.aiInferenceCostPerProUser;
    const cogsCloudInfra =
      mau * assumptions.cloudInfraCostPerMau + b2bRounded * 65 + apiCustomers * 28;
    const cogsPaymentFees =
      (revConsumerPro + revCreatorMarketplace) *
      assumptions.paymentProcessingFeeRate;
    const cogsLicensingContent =
      revAdsSponsorsAffiliate * assumptions.archiveLicensingShareOfAdRev +
      recognizedRevenue * 0.035;
    const totalCogs =
      cogsAiInference +
      cogsCloudInfra +
      cogsPaymentFees +
      cogsLicensingContent;

    const grossProfit = recognizedRevenue - totalCogs;
    const grossMarginPct =
      recognizedRevenue > 0 ? (grossProfit / recognizedRevenue) * 100 : 0;

    // Headcount & Payroll-linked OpEx
    const prevYearHc =
      yearIdx === 1
        ? assumptions.startingHeadcount
        : assumptions.headcountByYearEnd[yearIdx - 2];
    const targetYearHc = assumptions.headcountByYearEnd[yearIdx - 1];
    const headcount = Math.round(
      lerp(prevYearHc, targetYearHc, monthInYear / 12)
    );

    const monthlyCompPerPerson =
      (assumptions.blendedAnnualCompUsdY1 *
        Math.pow(1 + assumptions.annualCompInflationRate, yearIdx - 1)) /
      12;
    const totalPayroll = headcount * monthlyCompPerPerson;

    // Functional Payroll + Ecosystem Scaling Allocation
    const opexRdEngineering = totalPayroll * 0.48 + 5_000 * yearIdx + recognizedRevenue * 0.05;
    const opexProductOps = totalPayroll * 0.18 + mau * 0.004;
    const paidMarketingSpend = Math.max(
      assumptions.marketingBaseMonthlyY1 * Math.pow(1.25, yearIdx - 1),
      recognizedRevenue * assumptions.gtmMarketingPercentOfTargetOrFloor
    );
    const opexSalesMarketing = totalPayroll * 0.22 + paidMarketingSpend;
    const opexLegalGovernance =
      (assumptions.legalComplianceAnnualY1 * Math.pow(1.22, yearIdx - 1)) / 12 +
      recognizedRevenue * 0.015;
    const opexGaAdmin =
      totalPayroll * 0.12 +
      totalPayroll * assumptions.gaToolsPercentOfPayroll +
      recognizedRevenue * 0.025;

    const totalOpex =
      opexRdEngineering +
      opexProductOps +
      opexSalesMarketing +
      opexLegalGovernance +
      opexGaAdmin;

    const ebitda = grossProfit - totalOpex;
    const ebitdaMarginPct =
      recognizedRevenue > 0 ? (ebitda / recognizedRevenue) * 100 : 0;
    const taxes = ebitda > 0 ? ebitda * assumptions.taxRateIfProfitable : 0;
    const netIncome = ebitda - taxes;

    const capex = totalPayroll * assumptions.capexPercentOfPayroll;
    const revDelta = recognizedRevenue - prevRevenueForWc;
    prevRevenueForWc = recognizedRevenue;
    const workingCapitalDelta = deferredDelta - revDelta * 0.35;

    const operatingCashFlow = netIncome + workingCapitalDelta;
    const financingCashFlow = fundingByMonth.get(m) ?? 0;
    const netCashFlow = operatingCashFlow - capex + financingCashFlow;
    const endingCash = beginningCash + netCashFlow;

    const preFinancingFcf = operatingCashFlow - capex;
    cumulativeFcf += preFinancingFcf;
    if (cumulativeFcf < peakCumulativeNegativeFcf) {
      peakCumulativeNegativeFcf = cumulativeFcf;
    }
    if (endingCash < minCashBalance) {
      minCashBalance = endingCash;
    }

    const monthlyNetBurn = preFinancingFcf < 0 ? Math.abs(preFinancingFcf) : 0;
    const cashRunwayMonths =
      monthlyNetBurn > 0 ? Math.max(0, endingCash / monthlyNetBurn) : null;

    monthly.push({
      monthIndex: m,
      year,
      monthInYear,
      periodLabel,
      mau,
      freeMau,
      proSubscribers,
      b2bCustomers: b2bRounded,
      apiCustomers,
      revConsumerPro,
      revB2bSaas,
      revApiInfra,
      revCreatorMarketplace,
      revAdsSponsorsAffiliate,
      recognizedRevenue,
      mrr,
      exitArr,
      bookings,
      cashReceipts,
      cogsAiInference,
      cogsCloudInfra,
      cogsPaymentFees,
      cogsLicensingContent,
      totalCogs,
      grossProfit,
      grossMarginPct,
      headcount,
      opexRdEngineering,
      opexProductOps,
      opexSalesMarketing,
      opexLegalGovernance,
      opexGaAdmin,
      totalOpex,
      ebitda,
      ebitdaMarginPct,
      taxes,
      netIncome,
      capex,
      workingCapitalDelta,
      operatingCashFlow,
      financingCashFlow,
      netCashFlow,
      beginningCash,
      endingCash,
      monthlyNetBurn,
      cashRunwayMonths,
    });

    beginningCash = endingCash;
  }

  // Aggregate Years 1..5 (2027..2031) directly from monthly schedule
  const annual: AnnualProjection[] = [];
  for (let y = 1; y <= 5; y++) {
    const slice = monthly.filter((r) => r.year === 2026 + y);
    const last = slice[slice.length - 1];
    const sum = (fn: (r: MonthlyProjection) => number) =>
      slice.reduce((acc, r) => acc + fn(r), 0);

    const recognizedRevenue = sum((r) => r.recognizedRevenue);
    const totalCogs = sum((r) => r.totalCogs);
    const grossProfit = recognizedRevenue - totalCogs;
    const totalOpex = sum((r) => r.totalOpex);
    const ebitda = grossProfit - totalOpex;
    const netIncome = sum((r) => r.netIncome);
    const avgAiPerMau =
      slice.reduce(
        (acc, r) => acc + (r.mau > 0 ? r.cogsAiInference / r.mau : 0),
        0
      ) / 12;

    annual.push({
      yearIndex: y,
      year: 2026 + y,
      endingMau: last.mau,
      endingProSubscribers: last.proSubscribers,
      endingB2bCustomers: last.b2bCustomers,
      endingApiCustomers: last.apiCustomers,
      revConsumerPro: sum((r) => r.revConsumerPro),
      revB2bSaas: sum((r) => r.revB2bSaas),
      revApiInfra: sum((r) => r.revApiInfra),
      revCreatorMarketplace: sum((r) => r.revCreatorMarketplace),
      revAdsSponsorsAffiliate: sum((r) => r.revAdsSponsorsAffiliate),
      recognizedRevenue,
      endingMrr: last.mrr,
      exitArr: last.exitArr,
      annualBookings: sum((r) => r.bookings),
      annualCashReceipts: sum((r) => r.cashReceipts),
      totalCogs,
      grossProfit,
      grossMarginPct:
        recognizedRevenue > 0 ? (grossProfit / recognizedRevenue) * 100 : 0,
      endingHeadcount: last.headcount,
      opexRdEngineering: sum((r) => r.opexRdEngineering),
      opexProductOps: sum((r) => r.opexProductOps),
      opexSalesMarketing: sum((r) => r.opexSalesMarketing),
      opexLegalGovernance: sum((r) => r.opexLegalGovernance),
      opexGaAdmin: sum((r) => r.opexGaAdmin),
      totalOpex,
      ebitda,
      ebitdaMarginPct:
        recognizedRevenue > 0 ? (ebitda / recognizedRevenue) * 100 : 0,
      netIncome,
      capex: sum((r) => r.capex),
      operatingCashFlow: sum((r) => r.operatingCashFlow),
      financingCashFlow: sum((r) => r.financingCashFlow),
      endingCash: last.endingCash,
      aiCostPerMauMonthlyAvg: avgAiPerMau,
      runwayMonthsAtYearEnd: last.cashRunwayMonths,
    });
  }

  // Extend Years 6..11 (2032..2037) transparently from Year 5 baseline
  for (let y = 6; y <= 11; y++) {
    const prev = annual[annual.length - 1];
    const idx = y - 6; // 0..5
    const mauGrowth = assumptions.mauAnnualGrowthY6toY11[idx];
    const endingMau = Math.round(prev.endingMau * (1 + mauGrowth));
    const avgMau = (prev.endingMau + endingMau) / 2;

    const proConv = lerp(
      assumptions.proConversionRateY5,
      assumptions.proConversionRateY11,
      (y - 5) / 6
    );
    const endingProSubscribers = Math.round(endingMau * proConv);
    const avgPro = (prev.endingProSubscribers + endingProSubscribers) / 2;
    const avgFreeMau = Math.max(0, avgMau - avgPro);

    const endingB2bCustomers = assumptions.b2bEndCustomersY6toY11[idx];
    const avgB2b = (prev.endingB2bCustomers + endingB2bCustomers) / 2;
    const b2bArpaMonthly =
      assumptions.b2bArpaMonthlyY1 *
      Math.pow(1 + assumptions.b2bArpaAnnualGrowth, y - 0.5);

    const endingApiCustomers = Math.round(
      lerp(assumptions.apiCustomersY5, assumptions.apiCustomersY11, (y - 5) / 6)
    );
    const avgApi = (prev.endingApiCustomers + endingApiCustomers) / 2;

    const revConsumerPro = avgPro * assumptions.proArpuMonthly * 12;
    const revB2bSaas = avgB2b * b2bArpaMonthly * 12;
    const revApiInfra = avgApi * assumptions.apiArpaMonthly * 12;
    const gmvPerMauMonthly = lerp(
      assumptions.marketplaceGmvPerMauMonthlyY5,
      assumptions.marketplaceGmvPerMauMonthlyY5 * 1.4,
      (y - 5) / 6
    );
    const revCreatorMarketplace =
      avgMau * gmvPerMauMonthly * 12 * assumptions.marketplaceTakeRate;
    const adRpm = lerp(
      assumptions.adAffiliateRpmPerMauY5,
      assumptions.adAffiliateRpmPerMauY11,
      (y - 5) / 6
    );
    const revAdsSponsorsAffiliate = avgFreeMau * adRpm * 12;

    const recognizedRevenue =
      revConsumerPro +
      revB2bSaas +
      revApiInfra +
      revCreatorMarketplace +
      revAdsSponsorsAffiliate;

    const endingB2bArpa =
      assumptions.b2bArpaMonthlyY1 *
      Math.pow(1 + assumptions.b2bArpaAnnualGrowth, y);
    const endingMrr =
      endingProSubscribers * assumptions.proArpuMonthly +
      endingB2bCustomers * endingB2bArpa +
      endingApiCustomers * assumptions.apiArpaMonthly;
    const exitArr = endingMrr * 12;

    const annualBookings =
      recognizedRevenue +
      Math.max(0, endingB2bCustomers - prev.endingB2bCustomers) *
        endingB2bArpa *
        assumptions.b2bAnnualPrepayShare *
        11;
    const annualCashReceipts =
      recognizedRevenue +
      Math.max(0, revB2bSaas - prev.revB2bSaas) *
        assumptions.b2bAnnualPrepayShare *
        0.45;

    const aiCostPerFreeMau = lerp(
      assumptions.aiInferenceCostPerFreeMauY5,
      assumptions.aiInferenceCostPerFreeMauY5 * 0.78,
      (y - 5) / 6
    );
    const cogsAi =
      avgFreeMau * aiCostPerFreeMau * 12 +
      avgPro * assumptions.aiInferenceCostPerProUser * 0.9 * 12;
    const cogsInfra =
      avgMau * assumptions.cloudInfraCostPerMau * 0.9 * 12 +
      avgB2b * 65 * 12 +
      avgApi * 28 * 12;
    const cogsPay =
      (revConsumerPro + revCreatorMarketplace) *
      assumptions.paymentProcessingFeeRate;
    const cogsLic =
      revAdsSponsorsAffiliate * assumptions.archiveLicensingShareOfAdRev +
      recognizedRevenue * 0.035;
    const totalCogs = cogsAi + cogsInfra + cogsPay + cogsLic;
    const grossProfit = recognizedRevenue - totalCogs;

    const endingHeadcount = assumptions.headcountByYearEnd[y - 1];
    const avgHc = (prev.endingHeadcount + endingHeadcount) / 2;
    const annualComp =
      assumptions.blendedAnnualCompUsdY1 *
      Math.pow(1 + assumptions.annualCompInflationRate, y - 1);
    const payroll = avgHc * annualComp;

    const opexRdEngineering =
      payroll * 0.48 + 5_000 * y * 12 + recognizedRevenue * 0.06;
    const opexProductOps = payroll * 0.18 + avgMau * 0.004 * 12;
    const opexSalesMarketing =
      payroll * 0.22 + Math.max(300_000, recognizedRevenue * 0.18);
    const opexLegalGovernance =
      assumptions.legalComplianceAnnualY1 * Math.pow(1.18, y - 1) +
      recognizedRevenue * 0.015;
    const opexGaAdmin =
      payroll * 0.12 +
      payroll * assumptions.gaToolsPercentOfPayroll +
      recognizedRevenue * 0.025;
    const totalOpex =
      opexRdEngineering +
      opexProductOps +
      opexSalesMarketing +
      opexLegalGovernance +
      opexGaAdmin;

    const ebitda = grossProfit - totalOpex;
    const taxes = ebitda > 0 ? ebitda * assumptions.taxRateIfProfitable : 0;
    const netIncome = ebitda - taxes;
    const capex = payroll * assumptions.capexPercentOfPayroll;
    const operatingCashFlow =
      netIncome + (annualCashReceipts - recognizedRevenue);
    const endingCash = prev.endingCash + operatingCashFlow - capex;

    annual.push({
      yearIndex: y,
      year: 2026 + y,
      endingMau,
      endingProSubscribers,
      endingB2bCustomers,
      endingApiCustomers,
      revConsumerPro,
      revB2bSaas,
      revApiInfra,
      revCreatorMarketplace,
      revAdsSponsorsAffiliate,
      recognizedRevenue,
      endingMrr,
      exitArr,
      annualBookings,
      annualCashReceipts,
      totalCogs,
      grossProfit,
      grossMarginPct:
        recognizedRevenue > 0 ? (grossProfit / recognizedRevenue) * 100 : 0,
      endingHeadcount,
      opexRdEngineering,
      opexProductOps,
      opexSalesMarketing,
      opexLegalGovernance,
      opexGaAdmin,
      totalOpex,
      ebitda,
      ebitdaMarginPct:
        recognizedRevenue > 0 ? (ebitda / recognizedRevenue) * 100 : 0,
      netIncome,
      capex,
      operatingCashFlow,
      financingCashFlow: 0,
      endingCash,
      aiCostPerMauMonthlyAvg: avgMau > 0 ? cogsAi / (avgMau * 12) : 0,
      runwayMonthsAtYearEnd:
        operatingCashFlow - capex >= 0
          ? null
          : Math.max(0, endingCash / Math.abs((operatingCashFlow - capex) / 12)),
    });
  }

  // Unit Economics Summary (Anchored to Y3 stabilized operational maturity)
  const y3 = annual[2];
  const y5 = annual[4];
  const consumerGmPct =
    100 *
    (1 -
      (assumptions.aiInferenceCostPerProUser +
        assumptions.cloudInfraCostPerMau +
        assumptions.proArpuMonthly * assumptions.paymentProcessingFeeRate) /
        assumptions.proArpuMonthly);
  const consumerProCac =
    assumptions.key === 'conservative'
      ? 24.5
      : assumptions.key === 'base'
        ? 19.0
        : 15.5;
  const consumerLifespanMonths = 1 / assumptions.proMonthlyChurn;
  const consumerProLtv =
    assumptions.proArpuMonthly *
    (consumerGmPct / 100) *
    consumerLifespanMonths;

  const b2bArpaY3 =
    assumptions.b2bArpaMonthlyY1 *
    Math.pow(1 + assumptions.b2bArpaAnnualGrowth, 2.5);
  const b2bGmPct = 84.0;
  const b2bCac =
    assumptions.key === 'conservative'
      ? 6800
      : assumptions.key === 'base'
        ? 6200
        : 5800;
  const b2bLtv =
    b2bArpaY3 * (b2bGmPct / 100) * (1 / assumptions.b2bMonthlyLogoChurn);

  const unitEconomics: UnitEconomicsSummary = {
    consumerProArpu: assumptions.proArpuMonthly,
    consumerProGrossMarginPct: consumerGmPct,
    consumerProCac,
    consumerProLtv,
    consumerProLtvCac: consumerProLtv / consumerProCac,
    consumerProPaybackMonths:
      consumerProCac / (assumptions.proArpuMonthly * (consumerGmPct / 100)),
    b2bArpaMonthlyY3: b2bArpaY3,
    b2bGrossMarginPct: b2bGmPct,
    b2bCac,
    b2bLtv,
    b2bLtvCac: b2bLtv / b2bCac,
    b2bPaybackMonths: b2bCac / (b2bArpaY3 * (b2bGmPct / 100)),
    freeUserAnnualAiInfraCost:
      (assumptions.aiInferenceCostPerFreeMauY5 +
        assumptions.cloudInfraCostPerMau) *
      12,
    freeUserAnnualAdAffiliateYieldY5:
      y5.endingMau > 0
        ? y5.revAdsSponsorsAffiliate /
          ((annual[3].endingMau + y5.endingMau) / 2)
        : 0,
  };

  const totalTargetCapitalRaisedY1toY5 = assumptions.fundingSchedule.reduce(
    (acc, f) => acc + f.amount,
    0
  );
  const breakevenYearObj = annual.find((a) => a.ebitda > 0);

  return {
    assumptions,
    monthly,
    annual,
    unitEconomics,
    peakCumulativeNegativeFcf: Math.abs(peakCumulativeNegativeFcf),
    totalTargetCapitalRaisedY1toY5,
    ebitdaBreakevenYear: breakevenYearObj ? breakevenYearObj.year : null,
    minCashBalance,
  };
}

export function runAllScenarios(): Record<ScenarioKey, ScenarioOutput> {
  return {
    conservative: runScenarioModel(SCENARIO_ASSUMPTIONS.conservative),
    base: runScenarioModel(SCENARIO_ASSUMPTIONS.base),
    aggressive: runScenarioModel(SCENARIO_ASSUMPTIONS.aggressive),
  };
}

export function buildBaseSensitivityMatrix(): SensitivityRow[] {
  const base = SCENARIO_ASSUMPTIONS.base;
  const variants: {
    parameter: string;
    variationLabel: string;
    mutate: (a: ScenarioAssumptions) => ScenarioAssumptions;
  }[] = [
    {
      parameter: 'Base Case Reference',
      variationLabel: '0% (Baseline)',
      mutate: (a) => ({ ...a }),
    },
    {
      parameter: 'AI Inference Cost / Free MAU',
      variationLabel: '+50% Higher AI Cost',
      mutate: (a) => ({
        ...a,
        aiInferenceCostPerFreeMauY1: a.aiInferenceCostPerFreeMauY1 * 1.5,
        aiInferenceCostPerFreeMauY5: a.aiInferenceCostPerFreeMauY5 * 1.5,
      }),
    },
    {
      parameter: 'AI Inference Cost / Free MAU',
      variationLabel: '-35% Lower AI Cost',
      mutate: (a) => ({
        ...a,
        aiInferenceCostPerFreeMauY1: a.aiInferenceCostPerFreeMauY1 * 0.65,
        aiInferenceCostPerFreeMauY5: a.aiInferenceCostPerFreeMauY5 * 0.65,
      }),
    },
    {
      parameter: 'Optional Pro Conversion Rate',
      variationLabel: '-35% Lower Conversion',
      mutate: (a) => ({
        ...a,
        proConversionRateY1: a.proConversionRateY1 * 0.65,
        proConversionRateY5: a.proConversionRateY5 * 0.65,
      }),
    },
    {
      parameter: 'Optional Pro Conversion Rate',
      variationLabel: '+35% Higher Conversion',
      mutate: (a) => ({
        ...a,
        proConversionRateY1: a.proConversionRateY1 * 1.35,
        proConversionRateY5: a.proConversionRateY5 * 1.35,
      }),
    },
    {
      parameter: 'B2B Customer Acquisition',
      variationLabel: '-30% Slower B2B Logos',
      mutate: (a) => ({
        ...a,
        b2bNewLogosMonthlyY1: a.b2bNewLogosMonthlyY1 * 0.7,
        b2bNewLogosMonthlyY2: a.b2bNewLogosMonthlyY2 * 0.7,
        b2bNewLogosMonthlyY3: a.b2bNewLogosMonthlyY3 * 0.7,
        b2bNewLogosMonthlyY4: a.b2bNewLogosMonthlyY4 * 0.7,
        b2bNewLogosMonthlyY5: a.b2bNewLogosMonthlyY5 * 0.7,
      }),
    },
    {
      parameter: 'MAU Organic Growth Rate',
      variationLabel: '-20% Slower MAU Ramp',
      mutate: (a) => ({
        ...a,
        mauMonthlyGrowthY1: a.mauMonthlyGrowthY1 * 0.8,
        mauMonthlyGrowthY2: a.mauMonthlyGrowthY2 * 0.8,
        mauMonthlyGrowthY3: a.mauMonthlyGrowthY3 * 0.8,
        mauMonthlyGrowthY4: a.mauMonthlyGrowthY4 * 0.8,
        mauMonthlyGrowthY5: a.mauMonthlyGrowthY5 * 0.8,
      }),
    },
  ];

  return variants.map((v) => {
    const out = runScenarioModel(v.mutate(base));
    const y5 = out.annual[4];
    return {
      parameter: v.parameter,
      variationLabel: v.variationLabel,
      y5RecognizedRevenue: y5.recognizedRevenue,
      y5Ebitda: y5.ebitda,
      y5EndingCash: y5.endingCash,
      peakFundingNeed: out.peakCumulativeNegativeFcf,
    };
  });
}
