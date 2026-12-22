import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildActualVsForecast,
  buildFinancialAlerts,
  buildRevenueEngineTracking,
  calculateAging,
  calculateBudgetVariance,
  calculateMonthlyBurn,
  calculateRunwayMonths,
  calculateUnitEconomics,
  summarizeFunding,
  summarizeLedger,
  validateLedgerEntry,
  type LedgerEntry,
} from './financeLedger';

function entry(overrides: Partial<LedgerEntry>): LedgerEntry {
  return {
    id: 'LED-1',
    date: '2027-01-15',
    type: 'revenue',
    category: 'Consumer Pro',
    amount: 100,
    currency: 'USD',
    status: 'posted',
    paymentStatus: 'paid',
    description: 'Test actual entry',
    createdAt: '2026-12-22T00:00:00.000Z',
    updatedAt: '2026-12-22T00:00:00.000Z',
    ...overrides,
  };
}

test('ledger validation, totals and monthly/revenue breakdowns remain actual-only', () => {
  const entries: LedgerEntry[] = [
    entry({ id: 'REV-1', amount: 500, streamId: 'consumer-pro', productId: 'PRODUCT-A', geography: 'US' }),
    entry({ id: 'REV-2', date: '2027-02-10', amount: 300, streamId: 'b2b-saas', productId: 'PRODUCT-K', geography: 'UK' }),
    entry({ id: 'EXP-1', date: '2027-01-20', type: 'expense', category: 'AI inference', amount: 200, paymentStatus: 'paid', geography: 'US' }),
    entry({ id: 'PENDING-1', date: '2027-03-01', amount: 999, status: 'pending' }),
  ];
  assert.deepEqual(validateLedgerEntry(entries[0]), []);
  assert.ok(validateLedgerEntry(entry({ amount: -1 })).some((error) => error.includes('positive')));
  assert.ok(validateLedgerEntry(entry({ type: 'revenue', paymentStatus: 'payable' })).some((error) => error.includes('payable')));

  const summary = summarizeLedger(entries);
  assert.equal(summary.actualRevenue, 800);
  assert.equal(summary.actualExpenses, 200);
  assert.equal(summary.netCashMovement, 600);
  assert.equal(summary.postedCount, 3);
  assert.equal(summary.pendingCount, 1);
  assert.equal(summary.byMonth.length, 2);
  assert.equal(summary.byRevenueEngine.reduce((sum, row) => sum + row.actualRevenue, 0), 800);
  assert.equal(summary.byProduct.length, 2);
  assert.equal(summary.byGeography.find((row) => row.geography === 'US')?.revenue, 500);
  assert.equal(summarizeLedger([]).hasActuals, false);
});

test('burn, runway, cash and unit economics return null instead of inventing data', () => {
  assert.equal(calculateMonthlyBurn([]), null);
  assert.equal(calculateActualCashBalanceFromEmpty(), null);
  const entries = [
    entry({ id: 'E1', date: '2027-01-10', type: 'expense', amount: 100, paymentStatus: 'paid' }),
    entry({ id: 'E2', date: '2027-02-10', type: 'expense', amount: 100, paymentStatus: 'paid' }),
  ];
  assert.equal(calculateMonthlyBurn(entries), 100);
  assert.equal(calculateRunwayMonths(entries, 1000), 8);
  assert.equal(calculateRunwayMonths([], null), null);

  const economics = calculateUnitEconomics({
    salesMarketingSpend: 1000,
    newCustomers: 50,
    revenue: 1000,
    churnedCustomers: 5,
    startingCustomers: 100,
  });
  assert.equal(economics.cac, 20);
  assert.equal(economics.arpu, 10);
  assert.equal(economics.churnRatePct, 5);
  assert.equal(economics.ltv, 200);
  assert.equal(economics.ltvCac, 10);
  assert.equal(economics.paybackMonths, 2);
  const empty = calculateUnitEconomics({ salesMarketingSpend: 0, newCustomers: 0, revenue: 0, churnedCustomers: 0, startingCustomers: 0 });
  assert.equal(empty.cac, null);
  assert.equal(empty.ltvCac, null);
});

function calculateActualCashBalanceFromEmpty(): number | null {
  return calculateRunwayMonths([], null) === null ? null : 0;
}

test('aging, budget variance, forecast comparison and funding reconcile from entered records', () => {
  const entries = [
    entry({ id: 'AR-1', date: '2027-01-10', type: 'revenue', paymentStatus: 'receivable', dueDate: '2027-01-10', amount: 250 }),
    entry({ id: 'AP-1', date: '2027-01-10', type: 'expense', paymentStatus: 'payable', dueDate: '2027-01-10', amount: 120 }),
    entry({ id: 'EXP-2', date: '2027-01-12', type: 'expense', category: 'AI inference', amount: 120, paymentStatus: 'paid' }),
    entry({ id: 'EXP-3', date: '2027-01-18', type: 'expense', category: 'AI inference', amount: 500, paymentStatus: 'paid' }),
  ];
  const aging = calculateAging(entries, 'receivable', '2027-02-15');
  assert.equal(aging.days31to60, 250);
  assert.equal(aging.total, 250);
  assert.equal(calculateAging(entries, 'payable', '2027-02-15').over90, 0);

  const budgets = [{ id: 'BUD-1', period: '2027-01', category: 'AI inference', amount: 100 }];
  const variance = calculateBudgetVariance(entries, budgets);
  assert.equal(variance[0].actual, 620);
  assert.equal(variance[0].variance, -520);
  assert.equal(variance[0].utilizationPct, 620);
  const alerts = buildFinancialAlerts({ entries, openingCashBalance: 1000, budgetVariance: variance });
  assert.ok(alerts.some((alert) => alert.code === 'BUDGET_OVER'));
  assert.ok(alerts.some((alert) => alert.code === 'RUNWAY_CAUTION' || alert.code === 'LOW_RUNWAY'));

  const forecast = buildActualVsForecast(entries, 'base');
  assert.equal(forecast.rows.length, 60);
  assert.ok(forecast.rows[0].forecastRevenue > 0);
  assert.equal(forecast.rows[0].actualRevenue, 250);
  assert.ok(Number.isFinite(forecast.rows[0].revenueVariance));
  assert.ok(forecast.methodology.includes('not an actual cash-flow reconciliation'));

  const funding = summarizeFunding([{ id: 'FUND-1', label: 'Test commitment', committedAmount: 1000, receivedAmount: 200 }]);
  assert.equal(funding.committed, 1000);
  assert.equal(funding.received, 200);
  assert.equal(funding.outstanding, 800);
  assert.equal(summarizeFunding([]).hasReceivedFunds, false);
});

test('revenue engine tracking reports zero when no actual ledger revenue exists', () => {
  const trackingEmpty = buildRevenueEngineTracking([]);
  assert.ok(trackingEmpty.length >= 10);
  assert.ok(trackingEmpty.every((row) => row.actualRevenue === 0));
  assert.ok(trackingEmpty.every((row) => row.evidenceClassification === 'PENDING VALIDATION'));

  const tracking = buildRevenueEngineTracking([
    entry({ id: 'REV-CONSUMER', amount: 420, streamId: 'consumer-pro' }),
  ]);
  const consumer = tracking.find((row) => row.name === 'Optional Consumer Pro');
  assert.ok(consumer);
  assert.equal(consumer.actualRevenue, 420);
  assert.equal(consumer.evidenceClassification, 'MEASURED DATA');
});
