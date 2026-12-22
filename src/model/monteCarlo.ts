import {
  SCENARIO_ASSUMPTIONS,
  runScenarioModel,
  type ScenarioAssumptions,
} from './financialModel';

export interface MonteCarloConfig {
  iterations: number;
  seed: number;
}

export interface MonteCarloSummary {
  y5Revenue: { p5: number; p50: number; p95: number };
  y5Ebitda: { p5: number; p50: number; p95: number };
  y5ExitArr: { p5: number; p50: number; p95: number };
  peakFundingNeed: { p5: number; p50: number; p95: number };
  probabilityEbitdaBreakevenBy2031: number;
  probabilityFundingGap: number;
  iterations: number;
  seed: number;
  sampledDrivers: string[];
  methodology: string;
  limitation: string;
}

interface SampleRecord {
  y5Revenue: number;
  y5Ebitda: number;
  y5ExitArr: number;
  peakFundingNeed: number;
  breakevenYear: number | null;
}

/** Deterministic PRNG so every result is reproducible from a recorded seed. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function triangular(min: number, mode: number, max: number, u: number): number {
  if (max <= min) return mode;
  const safeMode = Math.min(max, Math.max(min, mode));
  const c = (safeMode - min) / (max - min);
  if (u <= c) return min + Math.sqrt(u * (max - min) * (safeMode - min));
  return max - Math.sqrt((1 - u) * (max - min) * (max - safeMode));
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const position = (sorted.length - 1) * p;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
}

function distributionSummary(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    p5: percentile(sorted, 0.05),
    p50: percentile(sorted, 0.5),
    p95: percentile(sorted, 0.95),
  };
}

const SAMPLED_DRIVERS = [
  'MAU monthly growth · Years 1–5',
  'Consumer Pro conversion · Years 1 & 5',
  'Consumer Pro monthly churn',
  'Free-user AI inference cost · Years 1 & 5',
  'B2B new studio logos · Years 1–5',
  'B2B monthly logo churn',
  'Advertising and affiliate RPM · Year 5',
] as const;

function sampleAssumptions(
  base: ScenarioAssumptions,
  rand: () => number
): ScenarioAssumptions {
  const cons = SCENARIO_ASSUMPTIONS.conservative;
  const aggr = SCENARIO_ASSUMPTIONS.aggressive;

  const bounds = (key: 'mauMonthlyGrowthY1' | 'mauMonthlyGrowthY2' | 'mauMonthlyGrowthY3' | 'mauMonthlyGrowthY4' | 'mauMonthlyGrowthY5' | 'proConversionRateY1' | 'proConversionRateY5' | 'proMonthlyChurn' | 'aiInferenceCostPerFreeMauY1' | 'aiInferenceCostPerFreeMauY5' | 'b2bMonthlyLogoChurn' | 'adAffiliateRpmPerMauY5') => [
    Math.min(cons[key], aggr[key]),
    base[key],
    Math.max(cons[key], aggr[key]),
  ] as const;

  const sample = (key: Parameters<typeof bounds>[0]) => {
    const [min, mode, max] = bounds(key);
    return triangular(min, mode, max, rand());
  };

  const logoLo = (key: 'b2bNewLogosMonthlyY1' | 'b2bNewLogosMonthlyY2' | 'b2bNewLogosMonthlyY3' | 'b2bNewLogosMonthlyY4' | 'b2bNewLogosMonthlyY5') =>
    triangular(
      Math.min(cons[key], aggr[key]),
      base[key],
      Math.max(cons[key], aggr[key]),
      rand()
    );

  return {
    ...base,
    mauMonthlyGrowthY1: sample('mauMonthlyGrowthY1'),
    mauMonthlyGrowthY2: sample('mauMonthlyGrowthY2'),
    mauMonthlyGrowthY3: sample('mauMonthlyGrowthY3'),
    mauMonthlyGrowthY4: sample('mauMonthlyGrowthY4'),
    mauMonthlyGrowthY5: sample('mauMonthlyGrowthY5'),
    proConversionRateY1: sample('proConversionRateY1'),
    proConversionRateY5: sample('proConversionRateY5'),
    proMonthlyChurn: sample('proMonthlyChurn'),
    aiInferenceCostPerFreeMauY1: sample('aiInferenceCostPerFreeMauY1'),
    aiInferenceCostPerFreeMauY5: sample('aiInferenceCostPerFreeMauY5'),
    b2bNewLogosMonthlyY1: logoLo('b2bNewLogosMonthlyY1'),
    b2bNewLogosMonthlyY2: logoLo('b2bNewLogosMonthlyY2'),
    b2bNewLogosMonthlyY3: logoLo('b2bNewLogosMonthlyY3'),
    b2bNewLogosMonthlyY4: logoLo('b2bNewLogosMonthlyY4'),
    b2bNewLogosMonthlyY5: logoLo('b2bNewLogosMonthlyY5'),
    b2bMonthlyLogoChurn: sample('b2bMonthlyLogoChurn'),
    adAffiliateRpmPerMauY5: sample('adAffiliateRpmPerMauY5'),
  };
}

/**
 * Seeded triangular-distribution planning simulation.
 *
 * Bounds are the existing Conservative and Aggressive scenarios; the mode is the
 * Base Case assumption. Long-term Years 6–11 growth is held at the Base Case.
 * This is a decision-support sensitivity range, not a statistically validated
 * forecast or a guarantee of any outcome.
 */
export function runMonteCarlo(config: Partial<MonteCarloConfig> = {}): MonteCarloSummary {
  const iterations = Math.max(50, Math.min(5000, Math.round(config.iterations ?? 500)));
  const seed = (config.seed ?? 20261221) >>> 0;
  const rand = mulberry32(seed);
  const base = SCENARIO_ASSUMPTIONS.base;
  const samples: SampleRecord[] = [];

  for (let i = 0; i < iterations; i += 1) {
    const assumptions = sampleAssumptions(base, rand);
    const out = runScenarioModel(assumptions);
    const y5 = out.annual[4];
    samples.push({
      y5Revenue: y5.recognizedRevenue,
      y5Ebitda: y5.ebitda,
      y5ExitArr: y5.exitArr,
      peakFundingNeed: out.peakCumulativeNegativeFcf,
      breakevenYear: out.ebitdaBreakevenYear,
    });
  }

  const totalRaised = base.fundingSchedule.reduce((sum, tranche) => sum + tranche.amount, 0);
  const fundingGapCount = samples.filter((sample) => sample.peakFundingNeed > totalRaised).length;
  const breakevenBy2031 = samples.filter(
    (sample) => sample.breakevenYear !== null && sample.breakevenYear <= 2031
  ).length;

  return {
    y5Revenue: distributionSummary(samples.map((sample) => sample.y5Revenue)),
    y5Ebitda: distributionSummary(samples.map((sample) => sample.y5Ebitda)),
    y5ExitArr: distributionSummary(samples.map((sample) => sample.y5ExitArr)),
    peakFundingNeed: distributionSummary(samples.map((sample) => sample.peakFundingNeed)),
    probabilityEbitdaBreakevenBy2031: breakevenBy2031 / samples.length,
    probabilityFundingGap: fundingGapCount / samples.length,
    iterations,
    seed,
    sampledDrivers: [...SAMPLED_DRIVERS],
    methodology:
      'Seeded triangular distributions bounded by the Conservative and Aggressive scenario assumptions, with the Base Case as mode. Percentiles are computed from the simulated sample.',
    limitation:
      'Not a statistically validated prediction. Correlations are not modeled; Years 6–11 growth is held at Base Case; regulatory, competitive and financing shocks are tested separately.',
  };
}
