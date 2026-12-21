import test from 'node:test';
import assert from 'node:assert/strict';
import {
  runAllScenarios,
  buildBaseSensitivityMatrix,
} from './financialModel';

test('all three scenarios reconcile monthly and annual accounting identities', () => {
  const scenarios = runAllScenarios();

  for (const key of ['conservative', 'base', 'aggressive'] as const) {
    const out = scenarios[key];
    assert.equal(out.monthly.length, 60, `${key} should have 60 monthly rows`);
    assert.equal(out.annual.length, 11, `${key} should have 11 annual rows (2027-2037)`);

    // Monthly reconciliation checks
    for (const m of out.monthly) {
      assert.ok(Number.isFinite(m.recognizedRevenue), `${key} M${m.monthIndex} revenue finite`);
      assert.ok(Number.isFinite(m.endingCash), `${key} M${m.monthIndex} ending cash finite`);

      const gpDiff = Math.abs((m.recognizedRevenue - m.totalCogs) - m.grossProfit);
      assert.ok(gpDiff < 1e-6, `${key} M${m.monthIndex} gross profit reconciles`);

      const ebitdaDiff = Math.abs((m.grossProfit - m.totalOpex) - m.ebitda);
      assert.ok(ebitdaDiff < 1e-6, `${key} M${m.monthIndex} EBITDA reconciles`);

      const cashDiff = Math.abs(
        (m.beginningCash + m.operatingCashFlow - m.capex + m.financingCashFlow) - m.endingCash
      );
      assert.ok(cashDiff < 1e-6, `${key} M${m.monthIndex} cash balance reconciles`);

      // Strictly separate Exit ARR from Recognized Monthly Revenue
      assert.ok(
        Math.abs(m.exitArr - m.mrr * 12) < 1e-6,
        `${key} M${m.monthIndex} Exit ARR = MRR * 12`
      );
    }

    // Annual Y1-Y5 sum equals monthly sum
    for (let y = 0; y < 5; y++) {
      const ann = out.annual[y];
      const slice = out.monthly.filter((m) => m.year === ann.year);
      const revSum = slice.reduce((acc, m) => acc + m.recognizedRevenue, 0);
      assert.ok(Math.abs(revSum - ann.recognizedRevenue) < 1e-4, `${key} Y${y + 1} annual rev matches monthly`);
      assert.equal(ann.endingCash, slice[11].endingCash, `${key} Y${y + 1} ending cash matches M12`);
      assert.equal(ann.exitArr, slice[11].exitArr, `${key} Y${y + 1} Exit ARR matches M12 Exit ARR`);
    }

    // Minimum cash must stay positive under staged funding
    assert.ok(
      out.minCashBalance > 0,
      `${key} maintains positive cash balance (${out.minCashBalance}) with staged funding`
    );
  }
});

test('scenario ordering holds: conservative < base < aggressive on Y5 & Y11 revenue and MAU', () => {
  const { conservative, base, aggressive } = runAllScenarios();
  assert.ok(conservative.annual[4].recognizedRevenue < base.annual[4].recognizedRevenue);
  assert.ok(base.annual[4].recognizedRevenue < aggressive.annual[4].recognizedRevenue);
  assert.ok(conservative.annual[10].recognizedRevenue < base.annual[10].recognizedRevenue);
  assert.ok(base.annual[10].recognizedRevenue < aggressive.annual[10].recognizedRevenue);
  assert.ok(conservative.annual[4].endingMau < base.annual[4].endingMau);
  assert.ok(base.annual[4].endingMau < aggressive.annual[4].endingMau);
});

test('sensitivity matrix produces 7 valid scenarios without NaN', () => {
  const rows = buildBaseSensitivityMatrix();
  assert.equal(rows.length, 7);
  for (const r of rows) {
    assert.ok(Number.isFinite(r.y5RecognizedRevenue));
    assert.ok(Number.isFinite(r.y5Ebitda));
    assert.ok(Number.isFinite(r.y5EndingCash));
    assert.ok(r.peakFundingNeed > 0);
  }
});
