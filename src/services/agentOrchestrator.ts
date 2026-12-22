import {
  buildBusinessOsSnapshot,
  type BusinessOsSnapshot,
} from '../data/businessOS';
import {
  buildExecutiveBrief,
  type ExecutiveBrief,
} from '../utils/executiveIntelligence';

export type AgentId =
  | 'ceo-strategy'
  | 'cfo-finance'
  | 'market-research'
  | 'product-management'
  | 'technology-rd'
  | 'marketing-growth'
  | 'sales-partnerships'
  | 'operations'
  | 'legal-compliance'
  | 'investor-relations';

export interface AgentDefinition {
  id: AgentId;
  name: string;
  responsibility: string;
  permissions: string[];
  dataSources: string[];
  executionBoundaries: string[];
  approvalRequirements: string[];
  auditLog: string;
}

export const AGENT_DEFINITIONS: AgentDefinition[] = [
  {
    id: 'ceo-strategy',
    name: 'CEO / Executive Strategy Agent',
    responsibility: 'Prioritize company-level actions from the unified snapshot, surface trade-offs and escalate decisions that require founder approval.',
    permissions: ['read:business-os', 'propose:tasks', 'request:approval', 'read:execution-history'],
    dataSources: ['businessOS snapshot', 'executive brief', 'initiatives', 'roadmap phases'],
    executionBoundaries: ['Does not change financial assumptions without approval', 'Does not sign or publish external commitments', 'Does not execute payments'],
    approvalRequirements: ['Any financial assumption change', 'Any external commitment', 'Any production deployment'],
    auditLog: 'auditLogs collection records each proposed and executed task with actor and run id.',
  },
  {
    id: 'cfo-finance',
    name: 'CFO / Financial Intelligence Agent',
    responsibility: 'Compare forecast to actual ledger records, explain cash and margin movement, and prepare reconciliation tasks without fabricating actuals.',
    permissions: ['read:financial-model', 'read:ledger', 'propose:tasks', 'propose:reconciliation', 'request:approval'],
    dataSources: ['financialModel.ts', 'ledger collection', 'budgets collection', 'businessOS KPI snapshot'],
    executionBoundaries: ['Forecast is never written as actual cash', 'Cannot post a payment or transfer', 'Cannot change base assumptions without approval'],
    approvalRequirements: ['Financial assumption changes', 'Ledger corrections', 'Payment or transfer instructions'],
    auditLog: 'Every reconciliation task and assumption change request is written to auditLogs.',
  },
  {
    id: 'market-research',
    name: 'Market Research Agent',
    responsibility: 'Maintain source provenance, TAM/SAM/SOM method notes and competitor evidence; flag stale or disconnected market data.',
    permissions: ['read:market-evidence', 'propose:tasks', 'propose:evidence-update'],
    dataSources: ['marketIntelligence.ts', 'EVIDENCE_REGISTER', 'REFERENCES'],
    executionBoundaries: ['Cannot fabricate market size', 'Cannot claim live retrieval when the source register was used', 'Cannot sign partnerships'],
    approvalRequirements: ['Any change to TAM/SAM/SOM assumptions', 'Any external publication of market claims'],
    auditLog: 'Market evidence changes and verification tasks are recorded in auditLogs.',
  },
  {
    id: 'product-management',
    name: 'Product Management Agent',
    responsibility: 'Track product pillars, readiness evidence, owners, milestones and dependency blockers.',
    permissions: ['read:product-register', 'propose:tasks', 'propose:status-change'],
    dataSources: ['PRODUCT_RECORDS', 'PRODUCT_READINESS', 'TECHNOLOGY_ROADMAP', 'projects collection'],
    executionBoundaries: ['Cannot mark a product live without repository and test evidence', 'Cannot invent users or usage'],
    approvalRequirements: ['Any live/verified readiness claim', 'Any public release commitment'],
    auditLog: 'Product readiness changes and milestones are recorded in auditLogs.',
  },
  {
    id: 'technology-rd',
    name: 'Technology & R&D Agent',
    responsibility: 'Translate product dependencies into technical tasks, test evidence and reusable infrastructure decisions.',
    permissions: ['read:technology-roadmap', 'propose:tasks', 'read:integration-status'],
    dataSources: ['TECHNOLOGY_ROADMAP', 'productReadiness.ts', 'integrations collection', 'GitHub metadata if configured'],
    executionBoundaries: ['Does not merge code or deploy to production', 'Does not claim tests passed without a test record'],
    approvalRequirements: ['Production deployment', 'New external infrastructure', 'Any credential change'],
    auditLog: 'Technical task proposals and execution outcomes are recorded in auditLogs.',
  },
  {
    id: 'marketing-growth',
    name: 'Marketing & Growth Agent',
    responsibility: 'Connect acquisition channels, CAC/LTV assumptions and campaign tasks to actual analytics and billing evidence.',
    permissions: ['read:revenue-architecture', 'read:analytics-status', 'propose:tasks', 'propose:experiment'],
    dataSources: ['revenueArchitecture.ts', 'businessOS KPI snapshot', 'integrations collection'],
    executionBoundaries: ['No fabricated CAC, conversion or campaign result', 'No spend without human approval'],
    approvalRequirements: ['Any paid campaign budget', 'Any external marketing claim or publication'],
    auditLog: 'Experiment proposals and budget approvals are recorded in auditLogs.',
  },
  {
    id: 'sales-partnerships',
    name: 'Sales & Partnerships Agent',
    responsibility: 'Identify missing CRM evidence, prioritize sponsor/partner outreach and track pipeline conversion.',
    permissions: ['read:crm', 'read:opportunities', 'propose:tasks', 'propose:follow-up'],
    dataSources: ['opportunities collection', 'contacts collection', 'partners collection', 'CRM integration status'],
    executionBoundaries: ['No unverified contact is treated as a lead', 'No deal is marked signed without a contract record', 'No external message without approval'],
    approvalRequirements: ['Any external sponsor/investor communication', 'Any contract acceptance', 'Any pricing commitment'],
    auditLog: 'Pipeline changes and follow-up proposals are recorded in auditLogs.',
  },
  {
    id: 'operations',
    name: 'Operations Agent',
    responsibility: 'Convert approved priorities into owned tasks, dependencies, milestones and progress reviews.',
    permissions: ['read:tasks', 'propose:tasks', 'propose:schedule', 'update:approved-task-status'],
    dataSources: ['tasks collection', 'projects collection', 'approvals collection', 'ROADMAP_MILESTONES'],
    executionBoundaries: ['Cannot approve its own sensitive task', 'Cannot delete audit history', 'Cannot complete a task without an outcome note'],
    approvalRequirements: ['Task with budget impact', 'Task with external dependency', 'Destructive data operation'],
    auditLog: 'All task execution and completion actions are recorded in auditLogs.',
  },
  {
    id: 'legal-compliance',
    name: 'Legal & Compliance Agent',
    responsibility: 'Flag launch-blocking legal, privacy, licensing and contract obligations and prepare counsel-review tasks.',
    permissions: ['read:legal-risk', 'read:compliance-matrix', 'read:licensing', 'propose:tasks', 'request:approval'],
    dataSources: ['LEGAL_RISK_REGISTER', 'COMPLIANCE_MATRIX', 'LICENSING_DEPENDENCIES', 'legalDocuments collection'],
    executionBoundaries: ['Does not provide legal advice or claim compliance certification', 'Cannot sign contracts', 'Cannot accept legal terms'],
    approvalRequirements: ['Any legal commitment', 'Any compliance claim', 'Any external legal communication'],
    auditLog: 'Legal tasks and counsel-review requests are recorded in auditLogs.',
  },
  {
    id: 'investor-relations',
    name: 'Investor Relations Agent',
    responsibility: 'Track investor pipeline, funding commitments, diligence gaps and communication approvals.',
    permissions: ['read:investors', 'read:funding', 'read:documents', 'propose:tasks', 'propose:communication'],
    dataSources: ['investors collection', 'funding rounds', 'generated documents', 'businessOS investor readiness'],
    executionBoundaries: ['No investor commitment is asserted without a received-funds/commitment record', 'No external investor communication without approval'],
    approvalRequirements: ['Any investor communication containing commitments', 'Any funding announcement', 'Any use of investor logos or references'],
    auditLog: 'Investor communications, approvals and document versions are recorded in auditLogs.',
  },
];

export type AgentTaskPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface AgentTaskProposal {
  id: string;
  title: string;
  description: string;
  agentId: AgentId;
  priority: AgentTaskPriority;
  dueHorizon: string;
  dependencies: string[];
  status: 'Proposed' | 'Approved' | 'In Progress' | 'Blocked';
  approvalRequired: boolean;
  sourceEvidence: string;
  executionTool: 'local-task' | 'approval-request' | 'document-regeneration' | 'external-tool';
}

export interface AgentRunResult {
  id: string;
  agentId: AgentId;
  agentName: string;
  generatedAt: string;
  snapshotAsOf: string;
  summary: string;
  tasks: AgentTaskProposal[];
  blockers: string[];
  externalExecutionRequired: boolean;
}

function makeRunId(agentId: AgentId): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `RUN-${agentId}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `RUN-${agentId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function task(
  agentId: AgentId,
  index: number,
  title: string,
  description: string,
  priority: AgentTaskPriority,
  dueHorizon: string,
  dependencies: string[],
  approvalRequired: boolean,
  sourceEvidence: string,
  executionTool: AgentTaskProposal['executionTool'] = 'local-task'
): AgentTaskProposal {
  return {
    id: `TASK-${agentId.toUpperCase()}-${String(index).padStart(2, '0')}`,
    title,
    description,
    agentId,
    priority,
    dueHorizon,
    dependencies,
    status: 'Proposed',
    approvalRequired,
    sourceEvidence,
    executionTool,
  };
}

/**
 * Builds an executable task plan from the actual unified snapshot and brief.
 * No external AI call is made. The output is a set of local tasks; sensitive
 * actions are marked for human approval and unavailable tools are reported.
 */
export function buildAgentRun(
  agentId: AgentId,
  snapshot: BusinessOsSnapshot = buildBusinessOsSnapshot(),
  brief: ExecutiveBrief = buildExecutiveBrief(snapshot)
): AgentRunResult {
  const definition = AGENT_DEFINITIONS.find((agent) => agent.id === agentId);
  if (!definition) throw new Error(`Unknown agent: ${agentId}`);
  const tasks: AgentTaskProposal[] = [];
  const blockers: string[] = [];

  const add = (proposal: AgentTaskProposal) => tasks.push(proposal);

  if (agentId === 'ceo-strategy') {
    const firstPriority = brief.priorities[0];
    const firstOperationalTask = brief.operationalTasks.find(
      (item) => item.id === firstPriority?.initiativeId
    );
    add(task(agentId, 1, 'Review and approve the top three executive priorities', firstPriority ? firstPriority.why : 'Resolve the highest-priority initiative and funding evidence blocker.', 'Critical', firstOperationalTask?.due ?? 'Current quarter', firstPriority ? [firstPriority.initiativeId] : [], true, `Executive brief ${brief.generatedAt}`, 'approval-request'));
    add(task(agentId, 2, 'Close funding-diligence evidence blockers', `Resolve: ${brief.investorReadiness.gaps.join('; ')}`, 'High', 'Before external investor meetings', ['INIT-01', 'INIT-08'], true, `${snapshot.dataGaps.length} documented gaps; investor readiness ${brief.investorReadiness.status}`, 'local-task'));
    if (snapshot.liveVerifiedProducts === 0) blockers.push('Product readiness: 0 live-verified products. No product launch can be represented as live.');
  }

  if (agentId === 'cfo-finance') {
    add(task(agentId, 1, 'Connect actual ledger and billing evidence', 'Import actual revenue and expense records into the ledger; do not post forecast values as actual cash.', 'Critical', 'Before replacing any forecast assumption', ['INTEGRATION-BILLING', 'ledger collection'], false, 'Verified revenue actuals: Not Connected', 'local-task'));
    add(task(agentId, 2, 'Recalibrate forecast assumptions only after actual cohort data arrives', 'Replace conversion, churn, AI-cost and CAC assumptions with measured records and re-run reconciliation tests.', 'High', 'After first cohort and billing close', ['INIT-06', 'ledger collection', 'analytics integration'], true, 'Forecast is model-derived; actuals are Not Connected', 'approval-request'));
    add(task(agentId, 3, 'Prepare monthly actual-vs-forecast reconciliation report', 'Compare ledger actuals with the 2027–2031 model; explain variances and attach evidence.', 'Medium', 'Monthly close', ['ledger collection', 'budgets collection'], false, 'Current reporting is model forecast, not actual', 'document-regeneration'));
    if (snapshot.kpis.some((kpi) => kpi.status === 'Not Connected')) blockers.push('No billing/ledger actuals connected; actual-vs-forecast comparison remains pending.');
  }

  if (agentId === 'market-research') {
    add(task(agentId, 1, 'Re-verify market source URLs and retrieval dates', 'Check each market source in the research register and record a fresh retrieval date before external publication.', 'High', 'Before updating market report', ['MARKET_EVIDENCE'], false, `${snapshot.evidenceRecords} evidence records; market retrieval ${snapshot.asOf}`, 'external-tool'));
    add(task(agentId, 2, 'Refresh TAM/SAM/SOM method review', 'Confirm bottom-up pools, exclude double counting and separate macro $216.9B from AIGAMERIA TAM.', 'Medium', 'Quarterly', ['market sizing model', 'evidence register'], true, `2027 TAM $15.50B; 2031 SAM $15.10B; Base SOM $${(snapshot.market.baseSom2031 / 1_000_000).toFixed(2)}M`, 'approval-request'));
    blockers.push('Live web retrieval is not connected inside the static Business OS; the current evidence uses the audited source register.');
  }

  if (agentId === 'product-management') {
    add(task(agentId, 1, 'Link every product pillar to a repository and test evidence', `Products: ${snapshot.productStatus.planned} planned, ${snapshot.productStatus.concept} concept, ${snapshot.productStatus.liveVerified} live-verified.`, 'Critical', 'Before any product is marked live', ['MIR-002'], false, 'Repository access: Not Connected', 'local-task'));
    add(task(agentId, 2, 'Validate product owners and next milestones', 'Assign a named owner and acceptance evidence to each product pillar; keep planned and concept labels intact until verified.', 'High', 'Before Phase 1A close', ['productReadiness.ts'], true, '12 product readiness records', 'local-task'));
    if (snapshot.liveVerifiedProducts === 0) blockers.push('No product repository or verified test result is connected; all pillars remain PLANNED or CONCEPT.');
  }

  if (agentId === 'technology-rd') {
    add(task(agentId, 1, 'Prove the Phase 1 RAG and model-routing baseline', 'Implement versioned patch ingestion, citation checks, evaluation golden sets and cost observability.', 'Critical', '2027 Q1–Q2', ['INIT-03', 'TECH-01', 'TECH-02', 'TECH-05', 'TECH-06'], false, '12 technology roadmap tracks; no production repository verified', 'local-task'));
    add(task(agentId, 2, 'Document security and integration evidence', 'Record OIDC/RBAC/KMS controls, CSP sandbox policy, dependency scans and external integration state.', 'High', 'Before external B2B pilot', ['TECH-03', 'TECH-10', 'TECH-12', 'integrations collection'], true, 'SOC 2 not certified; integrations are disconnected by default', 'approval-request'));
    blockers.push('No verified GitHub integration credentials are configured; repository and CI evidence remain external.');
  }

  if (agentId === 'marketing-growth') {
    add(task(agentId, 1, 'Connect analytics for CAC, conversion and retention', 'Import event and campaign data; replace channel and cohort assumptions with measured values.', 'High', 'Before paid acquisition scaling', ['INTEGRATION-ANALYTICS', 'INIT-06'], false, 'Verified active users: Not Connected', 'local-task'));
    add(task(agentId, 2, 'Model acquisition channel CAC from the blended model target', 'Document organic, creator, HTML5, affiliate and paid channel assumptions; require approval before any campaign budget.', 'Medium', '2027 Q3–Q4', ['revenueArchitecture.ts', 'businessOS snapshot'], true, 'Acquisition channel CAC is a management assumption, not measured', 'approval-request'));
    if (snapshot.kpis.some((kpi) => kpi.id === 'KPI-ACTUAL-USERS' && kpi.value === null)) blockers.push('Analytics is disconnected; no measured user or conversion data exists.');
  }

  if (agentId === 'sales-partnerships') {
    add(task(agentId, 1, 'Import CRM contacts, companies and opportunities', 'Create the real pipeline from CRM export or manual entry; do not seed fake logos or deals.', 'Critical', '2027 Q1', ['INTEGRATION-CRM', 'contacts collection', 'companies collection', 'opportunities collection'], false, 'CRM: Disconnected; signed partners: 0', 'local-task'));
    add(task(agentId, 2, 'Run a compliant sponsor and partner outreach cycle', 'Qualify targets, record meeting notes and request approval before sending any external commitment.', 'High', '2027 Q3–Q4', ['CRM import', 'approval-request'], true, 'No signed sponsor or partner exists today', 'approval-request'));
    add(task(agentId, 3, 'Replace modeled B2B conversion with measured pipeline stages', 'Compare actual stage conversion and sales cycle with B2B_PIPELINE_STAGES and update the financial model only after approval.', 'Medium', 'After first 10 opportunities', ['CRM data', 'approval-request'], true, 'B2B pipeline conversion is a management assumption', 'approval-request'));
    blockers.push('CRM integration is disconnected; no lead, opportunity or partner record is fabricated.');
  }

  if (agentId === 'operations') {
    const open = brief.operationalTasks[0];
    add(task(agentId, 1, 'Move the highest-priority initiative into owned execution', open ? open.title : 'Assign an owner, due horizon and acceptance gate to the highest-priority initiative.', 'High', open?.due ?? 'Current quarter', open ? [open.id] : [], true, open ? `${open.id} · ${open.owner}` : 'No open initiative', 'local-task'));
    add(task(agentId, 2, 'Maintain weekly execution review and blocker log', 'Review task status, dependencies, approvals and risk alerts; record outcomes in the audit history.', 'Medium', 'Weekly', ['tasks collection', 'auditLogs'], false, 'Execution board is local until a backend is configured', 'local-task'));
    if (snapshot.productStatus.liveVerified === 0) blockers.push('Milestone completion must not be reported as product launch or revenue achievement.');
  }

  if (agentId === 'legal-compliance') {
    add(task(agentId, 1, 'Obtain qualified counsel review for launch blockers', 'Review privacy/DPIA, minor safety, HTML5 licensing, consumer subscription and payment obligations before launch.', 'Critical', 'Before public launch', ['CMP-02', 'CMP-03', 'CMP-04', 'LGL-01', 'LGL-02', 'LGL-03'], true, `${snapshot.highRisks} high/critical legal risks open; compliance matrix ${snapshot.complianceRows} rows`, 'approval-request'));
    add(task(agentId, 2, 'Track contracts, licences and privacy requests', 'Record real documents and contract lifecycle state; never mark a contract signed without a stored document reference.', 'High', 'Continuous', ['contracts collection', 'legalDocuments collection', 'privacyRequests collection'], false, '7 licensing dependencies; no contract is signed by the agent', 'local-task'));
    blockers.push('No qualified counsel sign-off is recorded; legal compliance cannot be certified by the Business OS.');
  }

  if (agentId === 'investor-relations') {
    add(task(agentId, 1, 'Close the investor readiness gaps', `Resolve: ${brief.investorReadiness.gaps.join('; ')}`, 'Critical', 'Before investor diligence', ['MIR-001..MIR-009', 'INIT-08'], true, `Investor readiness: ${brief.investorReadiness.status}; signed investors: 0`, 'approval-request'));
    add(task(agentId, 2, 'Prepare an evidence-controlled investor communication', 'Generate documents from the unified snapshot and request founder approval before any external communication.', 'High', 'Before investor meeting', ['document generation', 'approval-request'], true, 'No investor commitment or received funds are present', 'approval-request'));
    add(task(agentId, 3, 'Import actual investor pipeline and funding receipts', 'Add real investor contacts, stages and received funds; keep commitments separate from received cash.', 'Medium', 'After first investor meeting', ['investors collection', 'opportunities collection'], false, 'Investor pipeline: empty; funding rounds illustrative and uncommitted', 'local-task'));
    blockers.push('No investor contact, commitment or received funding is recorded.');
  }

  return {
    id: makeRunId(agentId),
    agentId,
    agentName: definition.name,
    generatedAt: new Date().toISOString(),
    snapshotAsOf: snapshot.asOf,
    summary: `${definition.name} analyzed the ${snapshot.asOf} Business OS snapshot and proposed ${tasks.length} task${tasks.length === 1 ? '' : 's'}. ${tasks.filter((item) => item.approvalRequired).length} require human approval.`,
    tasks,
    blockers,
    externalExecutionRequired: tasks.some((item) => item.executionTool === 'external-tool'),
  };
}

export interface AgentExecutionAdapter {
  createTask: (task: AgentTaskProposal, run: AgentRunResult) => Promise<{ taskId: string }>;
  requestApproval?: (task: AgentTaskProposal, run: AgentRunResult) => Promise<{ approvalId: string }>;
  logAudit: (message: string, details: Record<string, unknown>) => Promise<void>;
}

export interface AgentTaskOutcome {
  taskId: string;
  title: string;
  status: 'Executed' | 'Approval Pending' | 'Failed' | 'Pending — tool unavailable';
  detail: string;
}

export interface AgentRunOutcome {
  runId: string;
  agentId: AgentId;
  executedAt: string;
  outcomes: AgentTaskOutcome[];
  blockers: string[];
}

export async function executeAgentRun(
  run: AgentRunResult,
  adapter?: AgentExecutionAdapter
): Promise<AgentRunOutcome> {
  const executedAt = new Date().toISOString();
  if (!adapter) {
    return {
      runId: run.id,
      agentId: run.agentId,
      executedAt,
      outcomes: run.tasks.map((item) => ({
        taskId: item.id,
        title: item.title,
        status: 'Pending — tool unavailable',
        detail: 'No execution adapter is configured. Task remains pending and no external action was taken.',
      })),
      blockers: [...run.blockers, 'Execution adapter not configured; no task was written or approved.'],
    };
  }

  const outcomes: AgentTaskOutcome[] = [];
  for (const item of run.tasks) {
    try {
      const created = await adapter.createTask(item, run);
      if (item.approvalRequired && adapter.requestApproval) {
        const approval = await adapter.requestApproval(item, run);
        outcomes.push({
          taskId: created.taskId,
          title: item.title,
          status: 'Approval Pending',
          detail: `Task created and approval ${approval.approvalId} requested.`,
        });
      } else {
        outcomes.push({
          taskId: created.taskId,
          title: item.title,
          status: 'Executed',
          detail: 'Task created through the configured local execution adapter.',
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      outcomes.push({
        taskId: item.id,
        title: item.title,
        status: 'Failed',
        detail: `Execution failed: ${message}`,
      });
    }
  }
  await adapter.logAudit('Agent run executed', { runId: run.id, agentId: run.agentId, outcomes });
  return { runId: run.id, agentId: run.agentId, executedAt, outcomes, blockers: [...run.blockers] };
}

export interface ExecutionReport {
  generatedAt: string;
  runs: number;
  tasks: number;
  approvalPending: number;
  executed: number;
  failed: number;
  blockers: string[];
  summaries: { runId: string; agentId: AgentId; executedAt: string }[];
}

export function buildExecutionReport(outcomes: AgentRunOutcome[]): ExecutionReport {
  const rows = outcomes.flatMap((outcome) => outcome.outcomes);
  return {
    generatedAt: new Date().toISOString(),
    runs: outcomes.length,
    tasks: rows.length,
    approvalPending: rows.filter((row) => row.status === 'Approval Pending').length,
    executed: rows.filter((row) => row.status === 'Executed').length,
    failed: rows.filter((row) => row.status === 'Failed').length,
    blockers: Array.from(new Set(outcomes.flatMap((outcome) => outcome.blockers))),
    summaries: outcomes.map((outcome) => ({ runId: outcome.runId, agentId: outcome.agentId, executedAt: outcome.executedAt })),
  };
}
