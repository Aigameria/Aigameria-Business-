import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ECONOMIC_EVIDENCE_AS_OF,
  ECONOMIC_EVIDENCE_TYPES,
  ECONOMIC_IMPACT_CATEGORIES,
  ECONOMIC_IMPACT_EVIDENCE,
  detectEconomicValueConflicts,
  formatCompactEconomicMoney,
  formatEconomicMoney,
  getCategorySummaries,
  getEconomicImpactSummary,
  getMissingWarnings,
  isApprovedEconomicSourceUrl,
  isKnownTraceId,
  isValidEconomicPeriod,
  normalizeFinancialValue,
  validateEconomicImpactRegister,
  type EconomicImpactEvidenceItem,
} from './economicImpactEvidence';

const byId = (id: string): EconomicImpactEvidenceItem => {
  const item = ECONOMIC_IMPACT_EVIDENCE.find((candidate) => candidate.id === id);
  assert.ok(item, `Missing evidence item ${id}`);
  return item;
};

const cloneItem = (
  id: string,
  overrides: Partial<EconomicImpactEvidenceItem>
): EconomicImpactEvidenceItem => ({ ...byId(id), ...overrides });

test('economic impact evidence register covers all 12 categories and passes validation', () => {
  assert.deepEqual(validateEconomicImpactRegister(), []);
  assert.equal(ECONOMIC_IMPACT_EVIDENCE.length, 30);
  assert.equal(ECONOMIC_IMPACT_CATEGORIES.length, 12);
  assert.equal(new Set(ECONOMIC_IMPACT_EVIDENCE.map((item) => item.id)).size, 30);
  assert.deepEqual(
    [...new Set(ECONOMIC_IMPACT_EVIDENCE.map((item) => item.category))].sort(),
    [...ECONOMIC_IMPACT_CATEGORIES].sort()
  );
  for (const type of ECONOMIC_EVIDENCE_TYPES) {
    assert.ok(
      ECONOMIC_IMPACT_EVIDENCE.some((item) => item.evidenceType === type),
      `Evidence type should be represented: ${type}`
    );
  }
  for (const category of ECONOMIC_IMPACT_CATEGORIES) {
    const items = ECONOMIC_IMPACT_EVIDENCE.filter((item) => item.category === category);
    assert.ok(items.length > 0, `${category} should have evidence items`);
    assert.ok(
      items.some((item) => item.evidenceType === 'Missing evidence'),
      `${category} should explicitly identify missing evidence`
    );
    assert.ok(items.every((item) => item.missingEvidence.length > 0));
    assert.ok(items.every((item) => item.traceIds.length > 0));
    assert.ok(items.every((item) => item.dossierReferences.length > 0));
  }
  const summary = getEconomicImpactSummary();
  assert.equal(summary.categoryCount, 12);
  assert.equal(summary.coveredCategories, 12);
  assert.equal(summary.actualVerifiedContributionCount, 0);
  assert.equal(summary.financialValuesByBasis.Actual, 0);
  assert.ok(summary.financialValuesByBasis.Projected > 0);
  assert.ok(summary.financialValuesByBasis.Estimated > 0);
  assert.equal(summary.missingEvidenceItemCount, 12);
  assert.equal(summary.warnings.length, 12);
  assert.deepEqual(summary.validationIssues, []);
  assert.equal(summary.completenessPct, 60);
});

test('validator catches duplicate IDs, missing categories, missing evidence and missing financial values', () => {
  const duplicate = cloneItem('EI-08', { id: 'EI-01' });
  assert.ok(
    validateEconomicImpactRegister([...ECONOMIC_IMPACT_EVIDENCE, duplicate]).some(
      (issue) => issue.includes('Duplicate evidence ID: EI-01')
    )
  );

  const withoutRevenueMissing = ECONOMIC_IMPACT_EVIDENCE.filter(
    (item) => item.evidenceType !== 'Missing evidence' || item.category !== 'Tax contributions'
  );
  const missingCategoryIssues = validateEconomicImpactRegister(withoutRevenueMissing);
  assert.ok(
    missingCategoryIssues.some((issue) =>
      issue.includes('Category Tax contributions must explicitly identify missing evidence')
    )
  );

  const noMissingRequirements = cloneItem('EI-08', { missingEvidence: [] });
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-08' ? noMissingRequirements : item))
    ).some((issue) => issue.includes('EI-08: missing evidence requirements are missing'))
  );

  const revenueWithoutValue = cloneItem('EI-08', { financialValue: null });
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-08' ? revenueWithoutValue : item))
    ).some((issue) => issue.includes('requires a financial value or Missing evidence classification'))
  );

  const removedCategory = ECONOMIC_IMPACT_EVIDENCE.filter(
    (item) => item.category !== 'Export potential'
  );
  assert.ok(
    validateEconomicImpactRegister(removedCategory).some((issue) =>
      issue.includes('Missing evidence category: Export potential')
    )
  );
});

test('validator catches invalid sources, unsupported financial claims and broken dossier references', () => {
  const badSource = cloneItem('EI-08', {
    sourceUrl: 'https://example.com/unsupported-financial-claim',
  });
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-08' ? badSource : item))
    ).some((issue) => issue.includes('EI-08: invalid source URL'))
  );

  const httpSource = cloneItem('EI-19', {
    sourceUrl: 'http://newzoo.com/resources/blog',
  });
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-19' ? httpSource : item))
    ).some((issue) => issue.includes('EI-19: invalid source URL'))
  );

  const unsupportedTrace = cloneItem('EI-08', {
    traceIds: ['REF-01', 'UNKNOWN-TRACE'],
  });
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-08' ? unsupportedTrace : item))
    ).some((issue) => issue.includes('EI-08: unsupported financial claim trace UNKNOWN-TRACE'))
  );

  const noTrace = cloneItem('EI-12', { traceIds: [] });
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-12' ? noTrace : item))
    ).some((issue) => issue.includes('EI-12: unsupported financial claim has no source trace'))
  );

  const brokenDossier = cloneItem('EI-08', {
    dossierReferences: ['Chapter 99'],
  });
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-08' ? brokenDossier : item))
    ).some((issue) => issue.includes('EI-08: broken dossier reference Chapter 99'))
  );

  assert.equal(isApprovedEconomicSourceUrl('https://github.com/Aigameria/Aigameria-Business-'), true);
  assert.equal(isApprovedEconomicSourceUrl('https://github.com/other/repo'), false);
  assert.equal(isApprovedEconomicSourceUrl('http://newzoo.com/resources/blog'), false);
  assert.equal(isKnownTraceId('EV-012'), true);
  assert.equal(isKnownTraceId('SRC-FINANCIAL-MODEL'), true);
  assert.equal(isKnownTraceId('NOPE'), false);
});

test('validator catches incorrect currencies, inconsistent periods and forecast-versus-actual errors', () => {
  const invalidCurrency = cloneItem('EI-08', {
    financialValue: {
      amount: byId('EI-08').financialValue?.amount ?? 0,
      currency: 'BTC' as never,
      basis: 'Projected',
    },
  });
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-08' ? invalidCurrency : item))
    ).some((issue) => issue.includes('EI-08: invalid currency (BTC)'))
  );

  const currencyMismatch = cloneItem('EI-08', {
    financialValue: {
      amount: byId('EI-08').financialValue?.amount ?? 0,
      currency: 'GBP',
      basis: 'Projected',
    },
  });
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-08' ? currencyMismatch : item))
    ).some((issue) => issue.includes('EI-08: financial model values must be normalized to USD'))
  );

  const badPeriod = cloneItem('EI-08', { reportingPeriod: 'Year 5' });
  assert.equal(isValidEconomicPeriod('FY2031'), true);
  assert.equal(isValidEconomicPeriod('Year 5'), false);
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-08' ? badPeriod : item))
    ).some((issue) => issue.includes('EI-08: inconsistent reporting period (Year 5)'))
  );

  const forecastAsActual = cloneItem('EI-09', {
    financialValue: {
      amount: byId('EI-09').financialValue?.amount ?? 0,
      currency: 'USD',
      basis: 'Actual',
    },
  });
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-09' ? forecastAsActual : item))
    ).some((issue) => issue.includes('EI-09: forecast must be classified Projected, not Actual'))
  );

  const wrongStatus = cloneItem('EI-09', {
    verificationStatus: 'Verified',
  });
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-09' ? wrongStatus : item))
    ).some((issue) => issue.includes('EI-09: verificationStatus must be Forecast'))
  );

  const missingWithValue = cloneItem('EI-11', {
    financialValue: {
      amount: 1_000,
      currency: 'USD',
      basis: 'Estimated',
    },
  });
  assert.ok(
    validateEconomicImpactRegister(
      ECONOMIC_IMPACT_EVIDENCE.map((item) => (item.id === 'EI-11' ? missingWithValue : item))
    ).some((issue) => issue.includes('EI-11: missing evidence cannot have a financial value'))
  );
});

test('financial normalization, conflict detection and summaries expose missing evidence warnings', () => {
  assert.deepEqual(
    normalizeFinancialValue({ amount: 1_234.567, currency: 'USD', basis: 'Projected' }),
    { amount: 1_234.57, currency: 'USD', basis: 'Projected' }
  );
  assert.equal(
    formatEconomicMoney({ amount: 20_960_000, currency: 'USD', basis: 'Projected' }),
    'USD 20,960,000'
  );
  assert.equal(
    formatCompactEconomicMoney({ amount: 20_960_000, currency: 'USD', basis: 'Projected' }),
    'USD 20.96M'
  );
  assert.equal(formatCompactEconomicMoney({ amount: 250_000, currency: 'GBP', basis: 'Estimated' }), 'GBP 250.0K');

  const conflict = cloneItem('EI-08', {
    id: 'EI-08B',
    financialValue: {
      amount: (byId('EI-08').financialValue?.amount ?? 0) + 1_000_000,
      currency: 'USD',
      basis: 'Projected',
    },
  });
  assert.ok(
    detectEconomicValueConflicts([...ECONOMIC_IMPACT_EVIDENCE, conflict]).some((issue) =>
      issue.includes('Conflicting financial value')
    )
  );
  assert.ok(
    validateEconomicImpactRegister([...ECONOMIC_IMPACT_EVIDENCE, conflict]).some((issue) =>
      issue.includes('Conflicting financial value')
    )
  );

  const summaries = getCategorySummaries();
  assert.equal(summaries.length, 12);
  for (const summary of summaries) {
    assert.ok(summary.itemCount > 0);
    assert.ok(summary.missingEvidenceItems > 0);
    assert.ok(summary.completenessPct < 100);
    assert.ok(summary.warnings.length > 0);
  }
  const warnings = getMissingWarnings();
  assert.equal(warnings.length, 12);
  assert.ok(warnings.every((warning) => warning.missingEvidence.length > 0));
  assert.ok(warnings.every((warning) => warning.id.startsWith('EI-')));
  assert.equal(ECONOMIC_EVIDENCE_AS_OF, '2026-12-22');
});
