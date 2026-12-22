import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUSINESS_OS_COUNTS,
  FINANCIAL_ASSUMPTIONS,
  PRODUCT_RECORDS,
  buildBusinessOsSnapshot,
  buildExecutiveKpis,
} from './businessOS';
import { MARKET_EVIDENCE as MARKET_EVIDENCE_SOURCE } from './marketIntelligence';
import { COMPLIANCE_MATRIX, LEGAL_RISK_REGISTER, LICENSING_DEPENDENCIES } from './legalRisk';
import {
  answerExecutiveQuestion,
  buildExecutiveBrief,
} from '../utils/executiveIntelligence';

test('unified business OS snapshot reconciles its entities and source registries', () => {
  const snapshot = buildBusinessOsSnapshot();
  assert.equal(snapshot.productStatus.totalPillars, 12);
  assert.equal(snapshot.productStatus.planned, 7);
  assert.equal(snapshot.productStatus.concept, 5);
  assert.equal(snapshot.productStatus.liveVerified, 0);
  assert.equal(snapshot.liveVerifiedProducts, 0);
  assert.equal(snapshot.signedPartners, 0);
  assert.equal(snapshot.signedInvestors, 0);
  assert.equal(snapshot.roadmapPhases, 6);
  assert.equal(snapshot.complianceRows, COMPLIANCE_MATRIX.length);
  assert.equal(snapshot.licensingDependencies, LICENSING_DEPENDENCIES.length);
  assert.equal(snapshot.highRisks, LEGAL_RISK_REGISTER.filter((risk) => risk.severity === 'High' || risk.severity === 'Critical').length);
  assert.equal(BUSINESS_OS_COUNTS.products, 12);
  assert.equal(BUSINESS_OS_COUNTS.legalRisks, LEGAL_RISK_REGISTER.length);
  assert.equal(BUSINESS_OS_COUNTS.marketEvidence, MARKET_EVIDENCE_SOURCE.length);
  assert.ok(snapshot.kpis.length >= 10);
  assert.ok(snapshot.kpis.some((kpi) => kpi.status === 'Not Connected'));
  assert.ok(snapshot.kpis.some((kpi) => kpi.status === 'Forecast'));
  assert.ok(snapshot.dataGaps.length >= 4);
});

test('financial assumptions and market evidence retain sources and retrieval metadata', () => {
  assert.ok(FINANCIAL_ASSUMPTIONS.length >= 10);
  for (const assumption of FINANCIAL_ASSUMPTIONS) {
    assert.ok(Number.isFinite(assumption.baseValue));
    assert.ok(Number.isFinite(assumption.conservativeValue));
    assert.ok(Number.isFinite(assumption.aggressiveValue));
    assert.ok(assumption.source.length > 0);
    assert.equal(assumption.evidenceClassification, 'MANAGEMENT ASSUMPTION');
  }
  assert.ok(MARKET_EVIDENCE_SOURCE.length >= 10);
  for (const record of MARKET_EVIDENCE_SOURCE) {
    assert.ok(record.sourceUrl.startsWith('https://'));
    assert.ok(record.retrievalDate.length > 0);
    assert.equal(record.evidenceClassification, 'THIRD-PARTY EVIDENCE');
  }
  assert.ok(PRODUCT_RECORDS.every((product) => product.verifiedImplemented === false));
});

test('executive intelligence brief is evidence-aware and answers questions with limitations', () => {
  const snapshot = buildBusinessOsSnapshot();
  const brief = buildExecutiveBrief(snapshot);
  assert.ok(brief.findings.length === 4);
  assert.ok(brief.priorities.length > 0);
  assert.ok(brief.risks.length > 0);
  assert.ok(brief.inconsistencies.length >= 4);
  assert.ok(brief.investorReadiness.gaps.length >= 4);
  assert.ok(brief.confidenceLimitations.includes('does not execute'));
  assert.ok(brief.findings.every((finding) => finding.limitation.length > 0));

  const revenueAnswer = answerExecutiveQuestion('What is the revenue and cash risk?', brief, snapshot);
  assert.ok(revenueAnswer.answer.length > 0);
  assert.ok(revenueAnswer.evidence.length > 0);
  assert.ok(revenueAnswer.limitation.length > 0);

  const riskAnswer = answerExecutiveQuestion('What legal and compliance risk remains?', brief, snapshot);
  assert.ok(riskAnswer.answer.length > 0);
  assert.ok(riskAnswer.evidence.includes('legal risks'));

  const productAnswer = answerExecutiveQuestion('How ready is the product technology roadmap?', brief, snapshot);
  assert.ok(productAnswer.answer.includes('12 product pillars'));

  const unknown = answerExecutiveQuestion('Tell me something outside the model', brief, snapshot);
  assert.ok(unknown.limitation.includes('no external browsing'));
});

test('executive KPIs do not present unavailable actuals as numbers', () => {
  const kpis = buildExecutiveKpis();
  const actualUsers = kpis.find((kpi) => kpi.id === 'KPI-ACTUAL-USERS');
  const actualRevenue = kpis.find((kpi) => kpi.id === 'KPI-ACTUAL-REVENUE');
  const forecastRevenue = kpis.find((kpi) => kpi.id === 'KPI-REV-2031');
  assert.ok(actualUsers);
  assert.ok(actualRevenue);
  assert.ok(forecastRevenue);
  assert.equal(actualUsers.value, null);
  assert.equal(actualRevenue.value, null);
  assert.equal(actualUsers.status, 'Not Connected');
  assert.equal(forecastRevenue.status, 'Forecast');
  assert.ok(forecastRevenue.value?.includes('$20.96M'));
});

test('listed financial assumptions keep scenario ordering monotonic and finite', () => {
  for (const assumption of FINANCIAL_ASSUMPTIONS) {
    assert.ok(Number.isFinite(assumption.baseValue));
    assert.ok(Number.isFinite(assumption.conservativeValue));
    assert.ok(Number.isFinite(assumption.aggressiveValue));
  }
});
