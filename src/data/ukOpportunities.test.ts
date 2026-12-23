import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AIGAMERIA_DOSSIER_ARTIFACTS,
  UK_EMAIL_INTEGRATION_REQUIREMENTS,
  UK_LEGACY_ENDORSING_BODIES,
  UK_MISSING_DOCUMENT_CHECKLIST,
  UK_OPPORTUNITIES,
  UK_VERIFICATION_DATE,
  assessUkOpportunity,
  buildUkOpportunityReportMarkdown,
  buildUkOutreachDraft,
  getUkOpportunitySummary,
  validateUkOpportunities,
  validateUkOutreachDraft,
  validateUkOutreachDrafts,
} from './ukOpportunities';

test('UK opportunity database passes validation and preserves the official active endorsing bodies', () => {
  assert.deepEqual(validateUkOpportunities(), []);
  assert.equal(UK_OPPORTUNITIES.length, 16);
  assert.equal(UK_VERIFICATION_DATE, '2026-12-22');
  assert.equal(AIGAMERIA_DOSSIER_ARTIFACTS.length, 13);
  assert.ok(UK_LEGACY_ENDORSING_BODIES.length >= 50);
  assert.ok(UK_MISSING_DOCUMENT_CHECKLIST.length >= 15);
  const activeEndorsers = UK_OPPORTUNITIES.filter(
    (item) => item.category === 'Approved endorsing body' || item.id === 'gep'
  );
  assert.equal(activeEndorsers.length, 4);
  for (const id of ['ukes', 'innovator-international', 'envestors', 'gep']) {
    assert.ok(UK_OPPORTUNITIES.some((item) => item.id === id), `${id} should exist`);
  }
  const ukes = UK_OPPORTUNITIES.find((item) => item.id === 'ukes');
  const ii = UK_OPPORTUNITIES.find((item) => item.id === 'innovator-international');
  const envestors = UK_OPPORTUNITIES.find((item) => item.id === 'envestors');
  const gep = UK_OPPORTUNITIES.find((item) => item.id === 'gep');
  assert.equal(ukes?.officialContactEmail, 'info@ukesapp.co.uk');
  assert.equal(ii?.officialContactEmail, 'info@innovatorinternational.com');
  assert.equal(envestors?.officialContactEmail, 'oliver@envestors.co.uk');
  assert.equal(gep?.officialContactEmail, 'global.entrepreneurs@businessandtrade.gov.uk');
  assert.ok(
    UK_OPPORTUNITIES.every(
      (item) =>
        item.lastVerificationDate === UK_VERIFICATION_DATE &&
        item.officialSourceUrls.length > 0 &&
        item.officialSourceUrls.every((url) => url.startsWith('https://')) &&
        item.missingFields.length > 0
    )
  );
  for (const item of UK_OPPORTUNITIES) {
    if (item.officialContactEmail === null) {
      assert.ok(
        item.missingFields.some((field) => /email/i.test(field)),
        `${item.id} should declare missing contact email`
      );
    }
  }
});

test('closed Start-up visa is explicitly excluded while active UK founder routes are covered', () => {
  const startUp = UK_OPPORTUNITIES.find((item) => item.id === 'uk-start-up-visa-closed');
  assert.ok(startUp);
  assert.equal(startUp.category, 'Closed pathway');
  assert.match(startUp.currentApplicationStatus, /closed/i);
  assert.equal(assessUkOpportunity(startUp).eligibility, 'Not Eligible');
  for (const id of [
    'uk-innovator-founder-visa',
    'uk-global-talent-digital-technology',
    'uk-high-potential-individual-visa',
    'uk-skilled-worker-visa',
  ]) {
    const opportunity = UK_OPPORTUNITIES.find((item) => item.id === id);
    assert.ok(opportunity, `${id} should be present`);
    assert.match(opportunity.currentApplicationStatus, /active/i);
  }
});

test('eligibility assessments never claim eligibility without evidence and identify missing requirements', () => {
  const summary = getUkOpportunitySummary();
  assert.equal(summary.insufficientInformation + summary.notEligible + summary.qualified, UK_OPPORTUNITIES.length);
  assert.equal(summary.emailsActuallySent, 0);
  assert.equal(summary.repliesReceived, 0);
  assert.equal(summary.applicationsSubmitted, 0);
  assert.equal(summary.acceptancesReceived, 0);
  assert.match(summary.emailIntegrationStatus, /not connected/i);
  assert.ok(summary.qualified > 0);
  for (const opportunity of UK_OPPORTUNITIES) {
    const assessment = assessUkOpportunity(opportunity);
    assert.notEqual(assessment.eligibility, 'Eligible', `${opportunity.id} must not claim full eligibility`);
    assert.ok(assessment.rationale.length > 40);
    assert.ok(assessment.missingDocuments.length > 0);
    assert.ok(assessment.requiredBusinessChanges.length > 0);
    assert.ok(assessment.financialRequirements.length > 0);
    assert.ok(assessment.innovationRequirements.length > 0);
    assert.ok(assessment.founderRequirements.length > 0);
    assert.ok(assessment.endorsementRequirements.length > 0);
    assert.ok(assessment.estimatedApplicationCost.length > 5);
    assert.ok(assessment.nextAction.length > 20);
    assert.ok(assessment.evidenceAvailable.some((item) => item.includes('22-chapter')));
    assert.ok(assessment.evidenceMissing.some((item) => /founder/i.test(item)));
  }
  assert.equal(assessUkOpportunity(UK_OPPORTUNITIES.find((item) => item.id === 'uk-innovator-founder-visa')!).eligibility, 'Potentially Eligible');
  assert.equal(assessUkOpportunity(UK_OPPORTUNITIES.find((item) => item.id === 'ukes')!).eligibility, 'Potentially Eligible');
  assert.equal(assessUkOpportunity(UK_OPPORTUNITIES.find((item) => item.id === 'innovator-international')!).eligibility, 'Potentially Eligible');
  assert.equal(assessUkOpportunity(UK_OPPORTUNITIES.find((item) => item.id === 'envestors')!).eligibility, 'Potentially Eligible');
  assert.equal(assessUkOpportunity(UK_OPPORTUNITIES.find((item) => item.id === 'gep')!).eligibility, 'Not Eligible');
  const gepAssessment = assessUkOpportunity(UK_OPPORTUNITIES.find((item) => item.id === 'gep')!);
  assert.ok(gepAssessment.rationale.includes('£250,000'));
});

test('personalized outreach emails are prepared per opportunity, not sent, and contain required questions', () => {
  const active = UK_OPPORTUNITIES.filter((item) => item.category !== 'Closed pathway');
  const drafts = active.map(buildUkOutreachDraft);
  assert.equal(drafts.length, 15);
  assert.deepEqual(validateUkOutreachDrafts(drafts), []);
  const ids = new Set<string>();
  for (const draft of drafts) {
    assert.ok(!ids.has(draft.opportunityId));
    ids.add(draft.opportunityId);
    assert.equal(draft.status, 'EMAIL_PREPARED');
    assert.equal(draft.sentAt, null);
    assert.equal(draft.deliveryConfirmed, false);
    assert.equal(draft.replyReceived, false);
    assert.ok(draft.subject.includes('AIGAMERIA'));
    assert.ok(draft.body.includes('pre-launch'));
    assert.ok(draft.body.includes('not committed or received'));
    assert.ok(draft.body.includes('projections are not achieved results'));
    assert.ok(draft.body.includes('remote'));
    assert.ok(draft.body.includes('endorsement'));
    assert.ok(draft.body.includes('official application procedure'));
    assert.ok(draft.body.includes('No actual users, revenue, signed partners, funding, employees or registered IP'));
    assert.ok(draft.body.includes('Kind regards'));
    assert.ok(draft.safetyNote.includes('Not sent'));
    assert.deepEqual(validateUkOutreachDraft(draft), []);
  }
  const ukesDraft = drafts.find((draft) => draft.opportunityId === 'ukes');
  assert.ok(ukesDraft?.channel.includes('info@ukesapp.co.uk'));
  const foundersFactoryDraft = drafts.find((draft) => draft.opportunityId === 'founders-factory');
  assert.ok(foundersFactoryDraft?.channel.includes('Official contact form/portal'));
  assert.ok(UK_EMAIL_INTEGRATION_REQUIREMENTS.some((item) => /webhook/i.test(item.requirement)));
  assert.ok(UK_EMAIL_INTEGRATION_REQUIREMENTS.some((item) => /approval gate/i.test(item.requirement)));
  assert.ok(UK_EMAIL_INTEGRATION_REQUIREMENTS.every((item) => item.currentStatus.length > 10));
  const report = buildUkOpportunityReportMarkdown('2026-12-22T00:00:00.000Z');
  assert.ok(report.includes('Emails actually sent: 0'));
  assert.ok(report.includes('Applications submitted: 0'));
  assert.ok(report.includes('Start-up visa (closed to new applicants)'));
  assert.ok(report.includes('UK Endorsing Services'));
  assert.ok(report.includes('No email has been sent and no application has been submitted'));
});
