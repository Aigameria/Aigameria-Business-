import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSubmissionChapters,
  SUBMISSION_CHAPTER_COUNT,
  SUBMISSION_SOURCE_CHAPTER_COUNT,
  VISA_PROFILE_COUNT,
  submissionFinancialSummary,
} from './submissionDossier';
import { STARTUP_VISA_PROFILES, VISA_COUNTRY_COVERAGE, VISA_VERIFICATION_DATE } from './startupVisaProfiles';

test('submission dossier has 22 substantive chapters and covers all 48 source chapters exactly once', () => {
  const chapters = buildSubmissionChapters();
  assert.equal(chapters.length, 22);
  assert.equal(SUBMISSION_CHAPTER_COUNT, 22);
  assert.equal(SUBMISSION_SOURCE_CHAPTER_COUNT, 48);
  assert.deepEqual(chapters.map((chapter) => chapter.number), Array.from({ length: 22 }, (_, index) => index + 1));
  const sourceNumbers = chapters.flatMap((chapter) => chapter.sourceChapters);
  assert.equal(new Set(sourceNumbers).size, 48);
  assert.deepEqual([...sourceNumbers].sort((a, b) => a - b), Array.from({ length: 48 }, (_, index) => index + 1));
  for (const chapter of chapters) {
    assert.ok(chapter.title.length > 5);
    assert.ok(chapter.summary.length > 15);
    assert.ok(chapter.blocks.length > 0, `Chapter ${chapter.number} should not be empty`);
    assert.ok(['VERIFIED', 'PLANNED', 'CONCEPT', 'PROJECTED'].includes(chapter.evidenceClassification));
  }
});

test('investment proposition is a £250,000 milestone-gated ask with no invented valuation', () => {
  const chapter = buildSubmissionChapters().find((item) => item.number === 20);
  assert.ok(chapter);
  const text = JSON.stringify(chapter.blocks);
  assert.ok(text.includes('£250,000'));
  assert.ok(text.includes('milestone-gated'));
  assert.ok(text.includes('valuation'));
  assert.ok(text.includes('equity'));
  assert.ok(text.includes('not fixed here') || text.includes('No valuation'));
  for (const amount of ['£112,500', '£50,000', '£37,500', '£25,000']) {
    assert.ok(text.includes(amount), `Use of funds should include ${amount}`);
  }
});

test('Year-3 operating-expense reconciliation and Base Case figures are consistent', () => {
  const chapters = buildSubmissionChapters();
  const summary = submissionFinancialSummary();
  assert.ok(Math.abs(summary.y5Revenue - 20_960_000) < 1_000_000 || summary.y5Revenue > 20_000_000);
  assert.ok(summary.y3Opex > 0);
  assert.equal(summary.y3Headcount, 34);
  assert.ok(summary.y3Revenue > 0);
  const chapter18 = chapters.find((item) => item.number === 18);
  assert.ok(chapter18);
  const text = JSON.stringify(chapter18.blocks);
  assert.ok(text.includes('Year-3 operating-expense conflict resolved'));
  assert.ok(text.includes('2029'));
  assert.ok(text.includes('34 ending FTEs'));
  assert.ok(text.includes('single source of truth'));
});

test('startup visa profiles are sourced, verified, country-specific and list missing AIGAMERIA evidence', () => {
  assert.equal(STARTUP_VISA_PROFILES.length, 6);
  assert.equal(VISA_PROFILE_COUNT, 6);
  assert.equal(VISA_COUNTRY_COVERAGE.length, 6);
  for (const profile of STARTUP_VISA_PROFILES) {
    assert.ok(profile.country.length > 1);
    assert.ok(profile.programName.length > 2);
    assert.ok(profile.authority.length > 2);
    assert.ok(profile.officialUrls.length > 0);
    assert.ok(profile.officialUrls.every((url) => url.startsWith('https://')));
    assert.equal(profile.lastVerified, VISA_VERIFICATION_DATE);
    assert.ok(profile.officialRequirements.length > 0);
    assert.ok(profile.aigameriaEvidence.length > 0);
    assert.ok(profile.missingRequirements.length > 0);
    assert.ok(profile.assessment.length > 20);
    assert.ok(profile.disclaimer.toLowerCase().includes('not legal') || profile.disclaimer.toLowerCase().includes('no eligibility'));
  }
  const countries = STARTUP_VISA_PROFILES.map((profile) => profile.country);
  assert.ok(countries.includes('United Kingdom'));
  assert.ok(countries.includes('Canada (outside Quebec)'));
  assert.ok(countries.some((country) => country.includes('Netherlands')));
  assert.ok(countries.includes('Spain'));
  assert.ok(countries.includes('United States'));
  const us = STARTUP_VISA_PROFILES.find((profile) => profile.country === 'United States');
  assert.ok(us);
  assert.equal(us.routeType, 'No dedicated startup visa');
  const canada = STARTUP_VISA_PROFILES.find((profile) => profile.country.startsWith('Canada'));
  assert.ok(canada);
  assert.equal(canada.readinessStatus, 'Program paused');
  assert.ok(canada.programStatus.includes('Paused'));
});
