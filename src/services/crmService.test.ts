import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addMeetingNote,
  advanceSponsorWorkflow,
  calculatePipelineMetrics,
  createContact,
  createFundingRound,
  createOpportunity,
  createSponsorshipNeedWorkflow,
  createSponsorshipOfferWorkflow,
  matchSponsorOffersToNeeds,
  summarizeInvestorPipeline,
  validateOpportunity,
  type CrmContact,
  type CrmOpportunity,
  type SponsorshipNeed,
  type SponsorshipOffer,
} from './crmService';

const now = '2026-12-22T00:00:00.000Z';

function opportunity(overrides: Partial<CrmOpportunity> = {}): CrmOpportunity {
  return {
    id: 'OPP-1',
    name: 'Test sponsorship',
    contactIds: ['CON-1'],
    kind: 'sponsorship',
    stage: 'Qualified',
    expectedValue: 1000,
    probabilityPct: 50,
    currency: 'USD',
    source: 'Operator input',
    owner: 'Founder',
    notes: [],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

test('CRM pipeline metrics remain empty and zero until real opportunities are entered', () => {
  const empty = calculatePipelineMetrics([]);
  assert.equal(empty.total, 0);
  assert.equal(empty.weightedPipeline, 0);
  assert.equal(empty.hasRecords, false);

  const metrics = calculatePipelineMetrics([
    opportunity(),
    opportunity({ id: 'OPP-2', stage: 'Negotiation', expectedValue: 2000, probabilityPct: 75 }),
    opportunity({ id: 'OPP-3', stage: 'Won', expectedValue: 3000, probabilityPct: 100, contractId: 'CONTRACT-1' }),
    opportunity({ id: 'OPP-4', stage: 'Lost', expectedValue: 500, probabilityPct: 0 }),
  ]);
  assert.equal(metrics.openCount, 2);
  assert.equal(metrics.wonCount, 1);
  assert.equal(metrics.lostCount, 1);
  assert.equal(metrics.weightedPipeline, 500 + 1500);
  assert.equal(metrics.wonValue, 3000);
  assert.equal(validateOpportunity(opportunity({ stage: 'Won' })).some((error) => error.includes('contract')), true);
  assert.throws(() => createOpportunity(opportunity({ stage: 'Won' })), /contract reference/);
});

test('contact history and next actions are captured without inventing contact records', () => {
  const contact: CrmContact = createContact(
    {
      id: 'CON-1',
      name: 'Test contact',
      role: 'Partnerships',
      type: 'partner',
      owner: 'Founder',
      nextAction: 'Send follow-up',
      nextActionDue: '2027-01-05',
    },
    now
  );
  assert.equal(contact.notes.length, 0);
  const updated = addMeetingNote(contact, {
    id: 'NOTE-1',
    date: '2027-01-03',
    author: 'Founder',
    text: 'Discussed pilot scope.',
    outcome: 'Follow-up requested',
  });
  assert.equal(updated.notes.length, 1);
  assert.equal(updated.lastContactAt, '2027-01-03');
  assert.equal(contact.notes.length, 0);
});

test('sponsor and creator sponsorship workflows enforce stage transitions and approval references', () => {
  const offer: SponsorshipOffer = {
    id: 'SPONSOR-OFFER-1',
    sponsorName: 'Test sponsor',
    campaignObjectives: 'Test campaign',
    budget: 2500,
    eligibility: 'Eligible studios',
    targetAudience: 'FPS',
    opportunities: 'Test creator project',
    stage: 'Draft',
    createdAt: now,
    updatedAt: now,
  };
  let offerFlow = createSponsorshipOfferWorkflow(offer, now);
  offerFlow = advanceSponsorWorkflow(offerFlow, 'Submitted', 'Submitted for review', { at: now });
  assert.throws(() => advanceSponsorWorkflow(offerFlow, 'Approved', 'Approved'), /approval reference/);
  offerFlow = advanceSponsorWorkflow(offerFlow, 'Eligibility Review', 'Review started', { at: now });
  offerFlow = advanceSponsorWorkflow(offerFlow, 'Review', 'Reviewed', { at: now });
  offerFlow = advanceSponsorWorkflow(offerFlow, 'Negotiation', 'Terms discussed', { at: now });
  offerFlow = advanceSponsorWorkflow(offerFlow, 'Approved', 'Approved by operator', {
    at: now,
    approvalReference: 'APPROVAL-1',
  });
  offerFlow = advanceSponsorWorkflow(offerFlow, 'Agreement', 'Agreement recorded', {
    at: now,
    approvalReference: 'APPROVAL-1',
  });
  assert.equal(offerFlow.stage, 'Agreement');
  assert.equal(offerFlow.history.length, 7);

  const need: SponsorshipNeed = {
    id: 'SPONSOR-NEED-1',
    projectName: 'Test creator project',
    creatorProfile: 'Test creator',
    sponsorshipRequest: 'Need campaign sponsor',
    audienceEvidence: 'Audience data attached',
    category: 'FPS',
    stage: 'Draft',
    createdAt: now,
    updatedAt: now,
  };
  let needFlow = createSponsorshipNeedWorkflow(need, now);
  needFlow = advanceSponsorWorkflow(needFlow, 'Submitted', 'Request submitted', { at: now });
  needFlow = advanceSponsorWorkflow(needFlow, 'Matching', 'Matching started', { at: now });
  assert.throws(() => advanceSponsorWorkflow(needFlow, 'Campaign Live', 'Skip'), /Cannot advance/);

  const matches = matchSponsorOffersToNeeds([offer], [need]);
  assert.equal(matches.length, 1);
  assert.ok(matches[0].score >= 70);
});

test('investor pipeline and funding progress only count entered commitments and receipts', () => {
  const empty = summarizeInvestorPipeline([], []);
  assert.equal(empty.committed, 0);
  assert.equal(empty.received, 0);
  assert.equal(empty.receivedRounds, 0);
  assert.ok(empty.note.includes('never fabricated'));

  const round = createFundingRound(
    {
      id: 'ROUND-1',
      roundName: 'Test round',
      targetAmount: 100000,
      committedAmount: 50000,
      receivedAmount: 12500,
      status: 'Open',
      investorIds: ['INV-1'],
      diligenceChecklist: [
        { id: 'D-1', label: 'Incorporate', status: 'Received', evidenceReference: 'DOC-1' },
        { id: 'D-2', label: 'Cap table', status: 'Blocked' },
      ],
    },
    now
  );
  const summary = summarizeInvestorPipeline(
    [{ id: 'INV-1', name: 'Test investor', type: 'VC', stageFocus: ['Seed'], owner: 'Founder', stage: 'Diligence', notes: [], createdAt: now, updatedAt: now }],
    [round]
  );
  assert.equal(summary.investorRecords, 1);
  assert.equal(summary.committed, 50000);
  assert.equal(summary.received, 12500);
  assert.equal(summary.outstanding, 37500);
  assert.equal(summary.diligenceTotal, 2);
  assert.equal(summary.diligenceVerified, 1);
  assert.equal(summary.diligenceBlocked, 1);
  assert.equal(summary.investorStages.Diligence, 1);
});
