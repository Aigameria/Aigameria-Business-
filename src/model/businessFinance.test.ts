import test from 'node:test';
import assert from 'node:assert/strict';
import { runAllScenarios } from './financialModel';
import { runMonteCarlo } from './monteCarlo';
import { runStressTests } from './stressTests';

test('stress suite covers 12 documented scenarios and remains numerically finite', () => {
  const base = runAllScenarios().base;
  const results = runStressTests();
  assert.equal(results.length, 12);
  assert.equal(results[0].id, 'STRESS-00');
  assert.equal(results[0].name, 'Base Case reference');
  assert.ok(Math.abs(results[0].y5RecognizedRevenue - base.annual[4].recognizedRevenue) < 1e-6);
  assert.ok(Math.abs(results[0].y5Ebitda - base.annual[4].ebitda) < 1e-6);

  for (const result of results) {
    assert.ok(result.finite, `${result.id} should be finite`);
    assert.ok(Number.isFinite(result.y5RecognizedRevenue), `${result.id} revenue finite`);
    assert.ok(Number.isFinite(result.y5Ebitda), `${result.id} EBITDA finite`);
    assert.ok(Number.isFinite(result.y5EndingCash), `${result.id} ending cash finite`);
    assert.ok(Number.isFinite(result.peakFundingNeed), `${result.id} funding need finite`);
    assert.ok(Number.isFinite(result.minCashBalance), `${result.id} minimum cash finite`);
  }

  const zeroUsers = results.find((result) => result.id === 'STRESS-01');
  const noFunding = results.find((result) => result.id === 'STRESS-04');
  const highAi = results.find((result) => result.id === 'STRESS-06');
  assert.ok(zeroUsers);
  assert.ok(noFunding);
  assert.ok(highAi);
  assert.equal(zeroUsers.y5RecognizedRevenue, 0);
  assert.ok(noFunding.minCashBalance < base.minCashBalance);
  assert.ok(highAi.y5Ebitda < base.annual[4].ebitda);
});

test('Monte Carlo is seeded, reproduces identical results, and preserves percentile order', () => {
  const first = runMonteCarlo({ iterations: 120, seed: 42 });
  const second = runMonteCarlo({ iterations: 120, seed: 42 });

  assert.deepEqual(first, second);
  assert.equal(first.iterations, 120);
  assert.equal(first.seed, 42);
  assert.ok(first.sampledDrivers.length === 7);
  assert.ok(first.methodology.includes('triangular'));
  assert.ok(first.limitation.includes('Not a statistically validated prediction'));

  for (const distribution of [first.y5Revenue, first.y5Ebitda, first.y5ExitArr, first.peakFundingNeed]) {
    assert.ok(Number.isFinite(distribution.p5));
    assert.ok(Number.isFinite(distribution.p50));
    assert.ok(Number.isFinite(distribution.p95));
    assert.ok(distribution.p5 <= distribution.p50);
    assert.ok(distribution.p50 <= distribution.p95);
  }

  assert.ok(first.probabilityEbitdaBreakevenBy2031 >= 0);
  assert.ok(first.probabilityEbitdaBreakevenBy2031 <= 1);
  assert.ok(first.probabilityFundingGap >= 0);
  assert.ok(first.probabilityFundingGap <= 1);
});
