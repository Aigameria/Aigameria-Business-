import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPARISON_CRITERIA,
  DEFAULT_COMPARISON_WEIGHTS,
  UK_ENDORSING_BODY_COMPARISONS,
  buildEndorsingBodyApplicationPack,
  buildEndorsingBodyApplicationPackHtml,
  compareEndorsingBodies,
  updateComparisonWeights,
  validateEndorsingBodyComparison,
} from './ukEndorsingBodyComparison';
import { createEmptyFounderFactPack, updateFounderFact } from './founderFactPack';

test('endorsing-body comparison validates, scores transparently and recommends based on verified gaps', () => {
  assert.deepEqual(validateEndorsingBodyComparison(), []);
  assert.equal(UK_ENDORSING_BODY_COMPARISONS.length, 3);
  const result = compareEndorsingBodies(DEFAULT_COMPARISON_WEIGHTS);
  assert.equal(result.rows.length, 3);
  assert.equal(result.rows[0].id, 'innovator-international');
  assert.equal(result.rows[0].rank, 1);
  assert.ok(result.rows[0].percentage > 70);
  assert.ok(result.recommendationRationale.includes('4-week'));
  assert.ok(result.disclaimer.includes('not an eligibility claim'));
  const changedWeights = COMPARISON_CRITERIA.reduce((acc, criterion) => {
    acc[criterion.id] = criterion.id === 'support_available' ? 5 : 0;
    return acc;
  }, {} as typeof DEFAULT_COMPARISON_WEIGHTS);
  const supportOnly = compareEndorsingBodies(changedWeights);
  assert.equal(supportOnly.recommendedBodyId, 'envestors');
  const updated = updateComparisonWeights(DEFAULT_COMPARISON_WEIGHTS, 'support_available', 99);
  assert.equal(updated.support_available, 5);
});

test('application packs use separate endorsing-body checklists and do not invent founder facts', () => {
  let pack = createEmptyFounderFactPack('2026-12-22T12:00:00.000Z');
  pack = updateFounderFact(
    pack,
    'professional-experience-cv',
    { value: 'Example CV fact', source: 'Founder confirmation' },
    '2026-12-22T12:05:00.000Z'
  );
  const ukes = buildEndorsingBodyApplicationPack('ukes', pack, '2026-12-22T00:00:00.000Z');
  const ii = buildEndorsingBodyApplicationPack('innovator-international', pack, '2026-12-22T00:00:00.000Z');
  const envestors = buildEndorsingBodyApplicationPack('envestors', pack, '2026-12-22T00:00:00.000Z');
  assert.notDeepEqual(
    ukes.checklist.map((item) => item.id),
    ii.checklist.map((item) => item.id)
  );
  assert.notDeepEqual(
    ii.checklist.map((item) => item.id),
    envestors.checklist.map((item) => item.id)
  );
  assert.ok(ukes.checklist.some((item) => item.id === 'ukes-14'));
  assert.ok(ii.checklist.some((item) => item.id === 'ii-14'));
  assert.equal(envestors.checklist.filter((item) => Number(item.id.split('-')[1]) >= 14).length, 6);
  assert.equal(ukes.status, 'DRAFT — NOT SUBMITTED');
  assert.equal(ukes.founderFactReadinessPct, 0);
  assert.ok(ukes.missingInformationReport.length > 0);
  const cvItem = ukes.checklist.find((item) => item.relatedFactId === 'professional-experience-cv');
  assert.equal(cvItem?.status, 'NEEDS FOUNDER CONFIRMATION');
  const html = buildEndorsingBodyApplicationPackHtml('envestors', pack, '2026-12-22T00:00:00.000Z');
  assert.ok(html.includes('DRAFT — NOT SUBMITTED'));
  assert.ok(html.includes('envestors-16'));
  assert.ok(html.includes('No fees paid, no declarations signed and nothing submitted'));
});
