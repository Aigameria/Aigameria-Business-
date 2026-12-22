export type CrmEntityType = 'lead' | 'investor' | 'sponsor' | 'partner' | 'studio' | 'creator' | 'platform' | 'other';
export type DealStage =
  | 'Prospect'
  | 'Discovery'
  | 'Qualified'
  | 'Proposal'
  | 'Negotiation'
  | 'Verbal Commit'
  | 'Contract Sent'
  | 'Won'
  | 'Lost'
  | 'On Hold'
  | 'Active'
  | 'Completed';

export interface ActivityNote {
  id: string;
  date: string;
  author: string;
  text: string;
  outcome?: string;
}

export interface CrmContact {
  id: string;
  name: string;
  email?: string;
  role?: string;
  companyId?: string;
  type: CrmEntityType;
  owner: string;
  nextAction?: string;
  nextActionDue?: string;
  lastContactAt?: string;
  notes: ActivityNote[];
  createdAt: string;
  updatedAt: string;
}

export interface CrmCompany {
  id: string;
  name: string;
  website?: string;
  type: CrmEntityType;
  geography?: string;
  owner: string;
  notes: ActivityNote[];
  createdAt: string;
  updatedAt: string;
}

export interface CrmOpportunity {
  id: string;
  name: string;
  companyId?: string;
  contactIds: string[];
  kind: 'sponsorship' | 'investment' | 'partnership' | 'b2b_saas' | 'advertising' | 'affiliate' | 'creator' | 'other';
  stage: DealStage;
  expectedValue: number;
  probabilityPct: number;
  currency: 'USD';
  source: string;
  owner: string;
  nextAction?: string;
  nextActionDue?: string;
  contractId?: string;
  sponsorshipWorkflowId?: string;
  fundingRoundId?: string;
  notes: ActivityNote[];
  createdAt: string;
  updatedAt: string;
}

const OPEN_STAGES: DealStage[] = [
  'Prospect',
  'Discovery',
  'Qualified',
  'Proposal',
  'Negotiation',
  'Verbal Commit',
  'Contract Sent',
  'Active',
];

export function calculatePipelineMetrics(opportunities: CrmOpportunity[]) {
  const open = opportunities.filter((item) => OPEN_STAGES.includes(item.stage));
  const won = opportunities.filter((item) => item.stage === 'Won' || item.stage === 'Completed');
  const lost = opportunities.filter((item) => item.stage === 'Lost');
  const weighted = open.reduce(
    (sum, item) => sum + item.expectedValue * (Math.max(0, Math.min(100, item.probabilityPct)) / 100),
    0
  );
  const byStage = new Map<DealStage, { count: number; expectedValue: number; weightedValue: number }>();
  for (const item of opportunities) {
    const row = byStage.get(item.stage) ?? { count: 0, expectedValue: 0, weightedValue: 0 };
    row.count += 1;
    row.expectedValue += item.expectedValue;
    row.weightedValue += item.expectedValue * (Math.max(0, Math.min(100, item.probabilityPct)) / 100);
    byStage.set(item.stage, row);
  }
  return {
    total: opportunities.length,
    openCount: open.length,
    wonCount: won.length,
    lostCount: lost.length,
    openExpectedValue: open.reduce((sum, item) => sum + item.expectedValue, 0),
    weightedPipeline: weighted,
    wonValue: won.reduce((sum, item) => sum + item.expectedValue, 0),
    lostValue: lost.reduce((sum, item) => sum + item.expectedValue, 0),
    byStage: Array.from(byStage.entries()).map(([stage, row]) => ({ stage, ...row })),
    hasRecords: opportunities.length > 0,
  };
}

export function validateOpportunity(opportunity: CrmOpportunity): string[] {
  const errors: string[] = [];
  if (!opportunity.id.trim()) errors.push('Opportunity ID is required');
  if (!opportunity.name.trim()) errors.push('Opportunity name is required');
  if (!Number.isFinite(opportunity.expectedValue) || opportunity.expectedValue < 0) errors.push('Expected value must be non-negative');
  if (!Number.isFinite(opportunity.probabilityPct) || opportunity.probabilityPct < 0 || opportunity.probabilityPct > 100) {
    errors.push('Probability must be between 0 and 100');
  }
  if (opportunity.stage === 'Won' && !opportunity.contractId) {
    errors.push('A Won opportunity requires a contract reference');
  }
  if (opportunity.kind === 'investment' && opportunity.stage === 'Won' && !opportunity.fundingRoundId) {
    errors.push('A won investment requires a funding-round reference');
  }
  return errors;
}

export type SponsorWorkflowType = 'I WANT TO SPONSOR' | 'I NEED A SPONSOR';
export type SponsorWorkflowStage =
  | 'Draft'
  | 'Submitted'
  | 'Eligibility Review'
  | 'Matching'
  | 'Review'
  | 'Negotiation'
  | 'Approved'
  | 'Agreement'
  | 'Campaign Live'
  | 'Results Reported'
  | 'Completed';

export interface SponsorshipNeed {
  id: string;
  projectName: string;
  creatorProfile: string;
  sponsorshipRequest: string;
  audienceEvidence: string;
  performanceEvidence?: string;
  budgetAsk?: number;
  category: string;
  contactId?: string;
  stage: SponsorWorkflowStage;
  createdAt: string;
  updatedAt: string;
}

export interface SponsorshipOffer {
  id: string;
  sponsorName: string;
  campaignObjectives: string;
  budget: number;
  eligibility: string;
  targetAudience: string;
  opportunities: string;
  contactId?: string;
  stage: SponsorWorkflowStage;
  approvalReference?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SponsorCampaign {
  workflowId: string;
  type: SponsorWorkflowType;
  stage: SponsorWorkflowStage;
  campaignId?: string;
  startedAt?: string;
  completedAt?: string;
  results?: string;
  approvalReference?: string;
  history: { stage: SponsorWorkflowStage; at: string; note: string; approvalReference?: string }[];
}

const ALLOWED_TRANSITIONS: Record<SponsorWorkflowType, Record<SponsorWorkflowStage, SponsorWorkflowStage[]>> = {
  'I WANT TO SPONSOR': {
    Draft: ['Submitted'],
    Submitted: ['Eligibility Review', 'Review'],
    'Eligibility Review': ['Review', 'Negotiation'],
    Matching: ['Review'],
    Review: ['Negotiation', 'Approved'],
    Negotiation: ['Approved', 'Agreement'],
    Approved: ['Agreement', 'Campaign Live'],
    Agreement: ['Campaign Live'],
    'Campaign Live': ['Results Reported'],
    'Results Reported': ['Completed'],
    Completed: [],
  },
  'I NEED A SPONSOR': {
    Draft: ['Submitted'],
    Submitted: ['Matching', 'Review'],
    'Eligibility Review': ['Review'],
    Matching: ['Review', 'Negotiation'],
    Review: ['Negotiation', 'Agreement'],
    Negotiation: ['Agreement'],
    Approved: ['Agreement'],
    Agreement: ['Campaign Live'],
    'Campaign Live': ['Results Reported'],
    'Results Reported': ['Completed'],
    Completed: [],
  },
};

export function createSponsorshipOfferWorkflow(
  offer: SponsorshipOffer,
  now = new Date().toISOString()
): SponsorCampaign {
  return {
    workflowId: offer.id,
    type: 'I WANT TO SPONSOR',
    stage: offer.stage,
    approvalReference: offer.approvalReference,
    history: [{ stage: offer.stage, at: now, note: 'Sponsor offer workflow created.', approvalReference: offer.approvalReference }],
  };
}

export function createSponsorshipNeedWorkflow(
  need: SponsorshipNeed,
  now = new Date().toISOString()
): SponsorCampaign {
  return {
    workflowId: need.id,
    type: 'I NEED A SPONSOR',
    stage: need.stage,
    history: [{ stage: need.stage, at: now, note: 'Sponsor need workflow created.' }],
  };
}

export function advanceSponsorWorkflow(
  workflow: SponsorCampaign,
  nextStage: SponsorWorkflowStage,
  note: string,
  options: { at?: string; approvalReference?: string } = {}
): SponsorCampaign {
  const allowed = ALLOWED_TRANSITIONS[workflow.type][workflow.stage] ?? [];
  if (!allowed.includes(nextStage)) {
    throw new Error(`Cannot advance ${workflow.type} from ${workflow.stage} to ${nextStage}`);
  }
  if ((nextStage === 'Approved' || nextStage === 'Agreement') && !options.approvalReference && !workflow.approvalReference) {
    throw new Error(`${nextStage} requires an approval reference`);
  }
  const at = options.at ?? new Date().toISOString();
  return {
    ...workflow,
    stage: nextStage,
    approvalReference: options.approvalReference ?? workflow.approvalReference,
    startedAt: nextStage === 'Campaign Live' ? at : workflow.startedAt,
    completedAt: nextStage === 'Completed' ? at : workflow.completedAt,
    history: [
      ...workflow.history,
      { stage: nextStage, at, note, approvalReference: options.approvalReference ?? workflow.approvalReference },
    ],
  };
}

export function matchSponsorOffersToNeeds(
  offers: SponsorshipOffer[],
  needs: SponsorshipNeed[]
): { offerId: string; needId: string; score: number; reasons: string[] }[] {
  const matches: { offerId: string; needId: string; score: number; reasons: string[] }[] = [];
  for (const offer of offers) {
    for (const need of needs) {
      const reasons: string[] = [];
      let score = 0;
      if (offer.targetAudience.trim().toLowerCase() === need.category.trim().toLowerCase()) {
        score += 40;
        reasons.push('Audience category matches.');
      }
      if (offer.budget > 0 && need.budgetAsk !== undefined && need.budgetAsk <= offer.budget) {
        score += 30;
        reasons.push('Request fits within sponsor budget.');
      }
      if (offer.opportunities.toLowerCase().includes(need.projectName.toLowerCase())) {
        score += 20;
        reasons.push('Offer references the project.');
      }
      if (offer.eligibility.trim() && need.audienceEvidence.trim()) {
        score += 10;
        reasons.push('Eligibility and audience evidence provided for review.');
      }
      if (score > 0) matches.push({ offerId: offer.id, needId: need.id, score, reasons });
    }
  }
  return matches.sort((a, b) => b.score - a.score);
}

export interface InvestorRecord {
  id: string;
  name: string;
  firm?: string;
  type: 'VC' | 'strategic' | 'angel' | 'family office' | 'institutional' | 'other';
  stageFocus: string[];
  checkSizeMin?: number;
  checkSizeMax?: number;
  geography?: string;
  owner: string;
  stage: 'Prospect' | 'Contacted' | 'Meeting' | 'Diligence' | 'Term Sheet' | 'Committed' | 'Passed';
  nextAction?: string;
  notes: ActivityNote[];
  createdAt: string;
  updatedAt: string;
}

export interface DiligenceItem {
  id: string;
  label: string;
  status: 'Pending' | 'Requested' | 'Received' | 'Verified' | 'Blocked';
  evidenceReference?: string;
}

export interface FundingRoundRecord {
  id: string;
  roundName: string;
  targetAmount: number;
  committedAmount: number;
  receivedAmount: number;
  status: 'Planned' | 'Open' | 'Closing' | 'Closed';
  investorIds: string[];
  diligenceChecklist: DiligenceItem[];
  communications: ActivityNote[];
  createdAt: string;
  updatedAt: string;
}

export function summarizeInvestorPipeline(investors: InvestorRecord[], rounds: FundingRoundRecord[]) {
  const committed = rounds.reduce((sum, round) => sum + round.committedAmount, 0);
  const received = rounds.reduce((sum, round) => sum + round.receivedAmount, 0);
  const diligenceItems = rounds.flatMap((round) => round.diligenceChecklist);
  const receivedRounds = rounds.filter((round) => round.receivedAmount > 0);
  return {
    investorRecords: investors.length,
    investorStages: investors.reduce<Record<string, number>>((counts, investor) => {
      counts[investor.stage] = (counts[investor.stage] ?? 0) + 1;
      return counts;
    }, {}),
    fundingRounds: rounds.length,
    committed,
    received,
    outstanding: Math.max(0, committed - received),
    receivedRounds: receivedRounds.length,
    diligenceTotal: diligenceItems.length,
    diligenceVerified: diligenceItems.filter((item) => item.status === 'Verified').length,
    diligenceBlocked: diligenceItems.filter((item) => item.status === 'Blocked').length,
    note:
      'No investor, commitment or received fund is included unless an operator enters the corresponding record. The pipeline is never fabricated.',
  };
}

export function createFundingRound(
  input: Omit<FundingRoundRecord, 'createdAt' | 'updatedAt' | 'communications' | 'diligenceChecklist'> & {
    diligenceChecklist?: DiligenceItem[];
  },
  now = new Date().toISOString()
): FundingRoundRecord {
  return {
    ...input,
    diligenceChecklist: input.diligenceChecklist ?? [],
    communications: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function addMeetingNote(
  contact: CrmContact,
  note: ActivityNote
): CrmContact {
  return {
    ...contact,
    notes: [...contact.notes, note],
    lastContactAt: note.date,
    updatedAt: note.date,
  };
}

export function createContact(
  input: Omit<CrmContact, 'notes' | 'createdAt' | 'updatedAt'>,
  now = new Date().toISOString()
): CrmContact {
  return { ...input, notes: [], createdAt: now, updatedAt: now };
}

export function createOpportunity(
  input: Omit<CrmOpportunity, 'notes' | 'createdAt' | 'updatedAt'>,
  now = new Date().toISOString()
): CrmOpportunity {
  const opportunity: CrmOpportunity = { ...input, notes: [], createdAt: now, updatedAt: now };
  const errors = validateOpportunity(opportunity);
  if (errors.length > 0) throw new Error(errors.join('; '));
  return opportunity;
}
