import { runAllScenarios } from '../model/financialModel';
import { REVENUE_STREAM_RECORDS } from '../data/businessOS';

export interface LedgerEntry {
  id: string;
  date: string;
  type: 'revenue' | 'expense';
  category: string;
  amount: number;
  currency: 'USD';
  streamId?: string;
  productId?: string;
  geography?: string;
  status: 'posted' | 'pending';
  paymentStatus: 'paid' | 'receivable' | 'payable';
  dueDate?: string;
  description: string;
  evidenceReference?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LedgerSummary {
  entryCount: number;
  actualRevenue: number;
  actualExpenses: number;
  netCashMovement: number;
  postedCount: number;
  pendingCount: number;
  hasActuals: boolean;
  byMonth: { month: string; revenue: number; expenses: number; net: number }[];
  byRevenueEngine: { streamId: string; name: string; actualRevenue: number }[];
  byProduct: { productId: string; actualRevenue: number }[];
  byGeography: { geography: string; actualRevenue: number; expenses: number }[];
}

export function validateLedgerEntry(entry: LedgerEntry): string[] {
  const errors: string[] = [];
  if (!entry.id.trim()) errors.push('Ledger entry ID is required');
  if (!/^\d{4}-\d{2}-\d{2}/.test(entry.date) || Number.isNaN(Date.parse(entry.date))) {
    errors.push('Ledger entry date must be a valid ISO date');
  }
  if (!Number.isFinite(entry.amount) || entry.amount <= 0) {
    errors.push('Ledger amount must be a positive number');
  }
  if (entry.type !== 'revenue' && entry.type !== 'expense') errors.push('Ledger type is invalid');
  if (!entry.category.trim()) errors.push('Ledger category is required');
  if (!entry.description.trim()) errors.push('Ledger description is required');
  if (entry.type === 'revenue' && entry.paymentStatus === 'payable') {
    errors.push('Revenue cannot have payable payment status');
  }
  if (entry.type === 'expense' && entry.paymentStatus === 'receivable') {
    errors.push('Expense cannot have receivable payment status');
  }
  return errors;
}

export function summarizeLedger(entries: LedgerEntry[]): LedgerSummary {
  const posted = entries.filter((entry) => entry.status === 'posted');
  const revenue = posted.filter((entry) => entry.type === 'revenue').reduce((sum, entry) => sum + entry.amount, 0);
  const expenses = posted.filter((entry) => entry.type === 'expense').reduce((sum, entry) => sum + entry.amount, 0);
  const monthMap = new Map<string, { revenue: number; expenses: number }>();
  const engineMap = new Map<string, number>();
  const productMap = new Map<string, number>();
  const geographyMap = new Map<string, { revenue: number; expenses: number }>();

  for (const entry of posted) {
    const month = entry.date.slice(0, 7);
    const monthRow = monthMap.get(month) ?? { revenue: 0, expenses: 0 };
    const geo = entry.geography ?? 'Unspecified';
    const geoRow = geographyMap.get(geo) ?? { revenue: 0, expenses: 0 };
    if (entry.type === 'revenue') {
      monthRow.revenue += entry.amount;
      geoRow.revenue += entry.amount;
      engineMap.set(entry.streamId ?? 'unassigned', (engineMap.get(entry.streamId ?? 'unassigned') ?? 0) + entry.amount);
      if (entry.productId) {
        productMap.set(entry.productId, (productMap.get(entry.productId) ?? 0) + entry.amount);
      }
    } else {
      monthRow.expenses += entry.amount;
      geoRow.expenses += entry.amount;
    }
    monthMap.set(month, monthRow);
    geographyMap.set(geo, geoRow);
  }

  return {
    entryCount: entries.length,
    actualRevenue: revenue,
    actualExpenses: expenses,
    netCashMovement: revenue - expenses,
    postedCount: posted.length,
    pendingCount: entries.filter((entry) => entry.status === 'pending').length,
    hasActuals: posted.length > 0,
    byMonth: Array.from(monthMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, row]) => ({ month, revenue: row.revenue, expenses: row.expenses, net: row.revenue - row.expenses })),
    byRevenueEngine: Array.from(engineMap.entries()).map(([streamId, actualRevenue]) => ({
      streamId,
      name: REVENUE_STREAM_RECORDS.find((stream) => stream.id === `REV-${streamId.toUpperCase()}`)?.name ?? streamId,
      actualRevenue,
    })),
    byProduct: Array.from(productMap.entries()).map(([productId, actualRevenue]) => ({ productId, actualRevenue })),
    byGeography: Array.from(geographyMap.entries()).map(([geography, row]) => ({ geography, revenue: row.revenue, expenses: row.expenses })),
  };
}

export function calculateActualCashBalance(entries: LedgerEntry[], openingCashBalance?: number | null): number | null {
  const posted = entries.filter((entry) => entry.status === 'posted');
  if (posted.length === 0 && openingCashBalance === undefined) return null;
  if (openingCashBalance === null) return null;
  const revenue = posted.filter((entry) => entry.type === 'revenue').reduce((sum, entry) => sum + entry.amount, 0);
  const expenses = posted.filter((entry) => entry.type === 'expense').reduce((sum, entry) => sum + entry.amount, 0);
  return (openingCashBalance ?? 0) + revenue - expenses;
}

export function calculateMonthlyBurn(entries: LedgerEntry[], months = 3): number | null {
  const posted = entries.filter((entry) => entry.status === 'posted');
  if (posted.length === 0) return null;
  const monthRows = summarizeLedger(posted).byMonth.slice(-Math.max(1, months));
  if (monthRows.length === 0) return null;
  const net = monthRows.reduce((sum, row) => sum + row.net, 0);
  return net < 0 ? Math.abs(net) / monthRows.length : 0;
}

export function calculateRunwayMonths(
  entries: LedgerEntry[],
  openingCashBalance?: number | null,
  months = 3
): number | null {
  const cash = calculateActualCashBalance(entries, openingCashBalance);
  const burn = calculateMonthlyBurn(entries, months);
  if (cash === null || burn === null) return null;
  if (burn === 0) return null;
  return cash > 0 ? cash / burn : 0;
}

export interface UnitEconomicsInput {
  salesMarketingSpend: number;
  newCustomers: number;
  revenue: number;
  churnedCustomers: number;
  startingCustomers: number;
}

export interface UnitEconomicsResult {
  cac: number | null;
  arpu: number | null;
  churnRatePct: number | null;
  ltv: number | null;
  ltvCac: number | null;
  paybackMonths: number | null;
  note: string;
}

export function calculateUnitEconomics(input: UnitEconomicsInput): UnitEconomicsResult {
  const cac = input.newCustomers > 0 ? input.salesMarketingSpend / input.newCustomers : null;
  const arpu = input.startingCustomers > 0 ? input.revenue / input.startingCustomers : null;
  const churnRate = input.startingCustomers > 0 ? input.churnedCustomers / input.startingCustomers : null;
  const ltv = arpu !== null && churnRate !== null && churnRate > 0 ? arpu / churnRate : null;
  const ltvCac = ltv !== null && cac !== null && cac > 0 ? ltv / cac : null;
  const paybackMonths = cac !== null && arpu !== null && arpu > 0 ? cac / arpu : null;
  return {
    cac,
    arpu,
    churnRatePct: churnRate === null ? null : churnRate * 100,
    ltv,
    ltvCac,
    paybackMonths,
    note:
      'CAC and LTV are calculated only from operator-entered actual inputs. No customers, spend or churn are assumed when the inputs are zero.',
  };
}

export interface AgingResult {
  current: number;
  days1to30: number;
  days31to60: number;
  days61to90: number;
  over90: number;
  total: number;
}

export function calculateAging(
  entries: LedgerEntry[],
  paymentStatus: 'receivable' | 'payable',
  asOfDate: string
): AgingResult {
  const result: AgingResult = { current: 0, days1to30: 0, days31to60: 0, days61to90: 0, over90: 0, total: 0 };
  const asOf = new Date(`${asOfDate.slice(0, 10)}T00:00:00Z`).getTime();
  for (const entry of entries) {
    if (entry.status !== 'posted' || entry.paymentStatus !== paymentStatus || !entry.dueDate) continue;
    const days = Math.floor((asOf - new Date(`${entry.dueDate}T00:00:00Z`).getTime()) / 86_400_000);
    if (days <= 0) result.current += entry.amount;
    else if (days <= 30) result.days1to30 += entry.amount;
    else if (days <= 60) result.days31to60 += entry.amount;
    else if (days <= 90) result.days61to90 += entry.amount;
    else result.over90 += entry.amount;
    result.total += entry.amount;
  }
  return result;
}

export interface BudgetRecord {
  id: string;
  period: string;
  category: string;
  amount: number;
}

export function calculateBudgetVariance(entries: LedgerEntry[], budgets: BudgetRecord[]) {
  return budgets.map((budget) => {
    const actual = entries
      .filter(
        (entry) =>
          entry.status === 'posted' &&
          entry.type === 'expense' &&
          entry.category === budget.category &&
          entry.date.slice(0, 7) === budget.period
      )
      .reduce((sum, entry) => sum + entry.amount, 0);
    return {
      budgetId: budget.id,
      period: budget.period,
      category: budget.category,
      budget: budget.amount,
      actual,
      variance: budget.amount - actual,
      utilizationPct: budget.amount > 0 ? (actual / budget.amount) * 100 : null,
    };
  });
}

export interface ActualVsForecastRow {
  month: string;
  actualRevenue: number | null;
  forecastRevenue: number;
  revenueVariance: number | null;
  actualExpenses: number | null;
  forecastOperatingCost: number;
  expenseVariance: number | null;
  note: string;
}

export function buildActualVsForecast(
  entries: LedgerEntry[],
  scenario: 'conservative' | 'base' | 'aggressive' = 'base'
): { rows: ActualVsForecastRow[]; scenario: string; methodology: string } {
  const forecast = runAllScenarios()[scenario];
  const actual = summarizeLedger(entries);
  const actualByMonth = new Map(actual.byMonth.map((row) => [row.month, row]));
  const rows = forecast.monthly.map((month) => {
    const actualMonth = actualByMonth.get(month.periodLabel);
    return {
      month: month.periodLabel,
      actualRevenue: actualMonth ? actualMonth.revenue : null,
      forecastRevenue: month.recognizedRevenue,
      revenueVariance: actualMonth ? actualMonth.revenue - month.recognizedRevenue : null,
      actualExpenses: actualMonth ? actualMonth.expenses : null,
      forecastOperatingCost: month.totalCogs + month.totalOpex,
      expenseVariance: actualMonth ? actualMonth.expenses - (month.totalCogs + month.totalOpex) : null,
      note: actualMonth
        ? 'Actual ledger revenue compared with model recognized revenue; expenses compared with forecast COGS + OpEx, not cash.'
        : 'No posted actual ledger entry for this month.',
    };
  });
  return {
    rows,
    scenario,
    methodology:
      'Forecast comes from financialModel.ts. Actual comes only from operator-entered posted ledger entries. Actual expenses are compared with forecast COGS + OpEx; this is not an actual cash-flow reconciliation.',
  };
}

export interface FundingRecord {
  id: string;
  label: string;
  committedAmount: number;
  receivedAmount: number;
  date?: string;
  evidenceReference?: string;
}

export function summarizeFunding(records: FundingRecord[]) {
  const committed = records.reduce((sum, record) => sum + record.committedAmount, 0);
  const received = records.reduce((sum, record) => sum + record.receivedAmount, 0);
  return {
    commitments: records.length,
    committed,
    received,
    outstanding: Math.max(0, committed - received),
    receivedCoveragePct: committed > 0 ? (received / committed) * 100 : null,
    hasReceivedFunds: received > 0,
    note: records.length === 0 ? 'No investor commitment or received-fund record exists.' : 'Only operator-entered funding records are counted.',
  };
}

export function buildFinancialAlerts(input: {
  entries: LedgerEntry[];
  openingCashBalance?: number | null;
  budgetVariance?: ReturnType<typeof calculateBudgetVariance>;
}): { severity: 'Critical' | 'High' | 'Medium' | 'Info'; code: string; message: string }[] {
  const alerts: { severity: 'Critical' | 'High' | 'Medium' | 'Info'; code: string; message: string }[] = [];
  const summary = summarizeLedger(input.entries);
  const runway = calculateRunwayMonths(input.entries, input.openingCashBalance);
  if (!summary.hasActuals) {
    alerts.push({ severity: 'Info', code: 'NO_ACTUALS', message: 'No posted actual ledger entries exist. Forecast values remain model projections, not actual results.' });
  }
  if (summary.pendingCount > 0) {
    alerts.push({ severity: 'Medium', code: 'PENDING_ENTRIES', message: `${summary.pendingCount} ledger entries are pending and excluded from posted totals.` });
  }
  if (runway !== null && runway < 6) {
    alerts.push({ severity: 'Critical', code: 'LOW_RUNWAY', message: `Actual-entry runway is ${runway.toFixed(1)} months; below the 6-month survival threshold.` });
  } else if (runway !== null && runway < 12) {
    alerts.push({ severity: 'High', code: 'RUNWAY_CAUTION', message: `Actual-entry runway is ${runway.toFixed(1)} months; below the 12-month planning buffer.` });
  }
  for (const row of input.budgetVariance ?? []) {
    if (row.utilizationPct !== null && row.utilizationPct > 100) {
      alerts.push({ severity: 'High', code: 'BUDGET_OVER', message: `${row.category} ${row.period} is ${row.utilizationPct.toFixed(0)}% of budget.` });
    }
  }
  return alerts;
}

export function buildRevenueEngineTracking(entries: LedgerEntry[]) {
  const summary = summarizeLedger(entries);
  return REVENUE_STREAM_RECORDS.map((engine) => {
    const actual = summary.byRevenueEngine.find((row) => row.streamId.toLowerCase() === engine.id.replace(/^REV-/, '').toLowerCase())?.actualRevenue ?? 0;
    return {
      engineId: engine.id,
      name: engine.name,
      payer: engine.treatment,
      pricing: engine.financialBucket ?? 'Not separately modeled',
      actualRevenue: actual,
      validationStatus: actual > 0 ? 'Actual revenue recorded from ledger entries' : 'No actual revenue recorded',
      evidenceClassification: actual > 0 ? 'MEASURED DATA' : 'PENDING VALIDATION',
    };
  });
}
