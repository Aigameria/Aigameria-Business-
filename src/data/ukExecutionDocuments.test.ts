import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UK_BUSINESS_PLAN_SECTIONS,
  buildUkBusinessPlanHtml,
  getUkBusinessPlanSummary,
  validateUkBusinessPlan,
} from './ukBusinessPlan';
import {
  buildUkFinancialModelHtml,
  buildUkThreeYearModel,
  resetUkScenarioOverrides,
  setUkAssumptionOverride,
  validateUkFinancialModel,
} from './ukFinancialModel';
import { runAllScenarios } from '../model/financialModel';

test('UK business plan covers all 23 sections with evidence and missing-evidence labels', () => {
  assert.equal(UK_BUSINESS_PLAN_SECTIONS.length, 23);
  assert.deepEqual(validateUkBusinessPlan(), []);
  const summary = getUkBusinessPlanSummary();
  assert.equal(summary.sectionCount, 23);
  assert.ok(summary.missingEvidenceCount > 20);
  assert.equal(summary.approved, false);
  const titles = UK_BUSINESS_PLAN_SECTIONS.map((section) => section.title);
  assert.ok(titles.includes('Universal Game Translator'));
  assert.ok(titles.includes('Gaming ecosystem and HTML5 game archive'));
  assert.ok(titles.includes('AIGAMERIA social and community ecosystem'));
  assert.ok(titles.includes('Technology readiness'));
  assert.ok(titles.includes('Financial projections'));
  const html = buildUkBusinessPlanHtml('2026-12-22T00:00:00.000Z');
  assert.ok(html.includes('AIGAMERIA UK Business Plan 2027–2029'));
  assert.ok(html.includes('Section 23'));
  assert.ok(html.includes('No actual users, revenue, signed partners'));
  assert.ok(html.includes('1768bc0'));
  assert.ok(html.includes('Missing evidence'));
  assert.ok(!/patent granted/i.test(html));
});

test('UK three-year model reconciles with the preserved base model by default', () => {
  const model = buildUkThreeYearModel('base', {}, '2026-12-22T00:00:00.000Z');
  const base = runAllScenarios().base;
  assert.equal(model.years.length, 3);
  assert.deepEqual(model.years.map((year) => year.year), [2027, 2028, 2029]);
  for (let index = 0; index < 3; index += 1) {
    assert.ok(Math.abs(model.years[index].recognizedRevenue - base.annual[index].recognizedRevenue) < 0.01);
    assert.ok(Math.abs(model.years[index].ebitda - base.annual[index].ebitda) < 0.01);
    assert.ok(Math.abs(model.years[index].endingCash - base.annual[index].endingCash) < 0.01);
  }
  assert.deepEqual(validateUkFinancialModel(model), []);
  assert.equal(model.revenueStreams.length, 5);
  assert.ok(model.evidenceStatus.proposedInvestment.includes('not secured'));
  assert.ok(model.funding.unsecuredFundingRequestGbp === 250000);
  const html = buildUkFinancialModelHtml('base', {}, '2026-12-22T00:00:00.000Z');
  assert.ok(html.includes('GBP 250,000'));
  assert.ok(html.includes('FORECAST'));
  assert.ok(html.includes('not secured'));
  assert.ok(html.includes('Profit and loss, cash flow and simplified balance sheet'));
});

test('financial assumptions are editable, clamped and scenarios remain distinct', () => {
  const base = buildUkThreeYearModel('base', {}, '2026-12-22T00:00:00.000Z');
  const overrides = setUkAssumptionOverride({}, 'base', 'proArpuMonthly', 12.99);
  const changed = buildUkThreeYearModel('base', overrides, '2026-12-22T00:00:00.000Z');
  assert.notEqual(changed.years[0].recognizedRevenue, base.years[0].recognizedRevenue);
  assert.equal(changed.assumptions.proArpuMonthly, 12.99);
  assert.deepEqual(validateUkFinancialModel(changed), []);
  const reset = resetUkScenarioOverrides(overrides, 'base');
  assert.deepEqual(reset, {});
  const worst = buildUkThreeYearModel('worst', {}, '2026-12-22T00:00:00.000Z');
  const best = buildUkThreeYearModel('best', {}, '2026-12-22T00:00:00.000Z');
  assert.ok(worst.years[2].recognizedRevenue < base.years[2].recognizedRevenue);
  assert.ok(base.years[2].recognizedRevenue < best.years[2].recognizedRevenue);
  assert.deepEqual(validateUkFinancialModel(worst), []);
  assert.deepEqual(validateUkFinancialModel(best), []);
  const missingAssumption = {
    ...base,
    assumptions: {
      ...(base.assumptions as unknown as Record<string, unknown>),
      proArpuMonthly: undefined,
    },
  } as unknown as typeof base;
  const missingIssues = validateUkFinancialModel(missingAssumption);
  assert.ok(missingIssues.some((issue) => issue.includes('proArpuMonthly')));
  const nanAssumption = {
    ...base,
    assumptions: {
      ...(base.assumptions as unknown as Record<string, unknown>),
      proArpuMonthly: Number.NaN,
    },
  } as unknown as typeof base;
  assert.ok(validateUkFinancialModel(nanAssumption).some((issue) => issue.includes('proArpuMonthly')));
});
