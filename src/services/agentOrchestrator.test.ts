import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AGENT_DEFINITIONS,
  buildAgentRun,
  buildExecutionReport,
  executeAgentRun,
  type AgentExecutionAdapter,
  type AgentRunResult,
} from './agentOrchestrator';
import { buildBusinessOsSnapshot } from '../data/businessOS';
import { buildExecutiveBrief } from '../utils/executiveIntelligence';

test('ten specialized agents have explicit permissions, data sources, boundaries and approvals', () => {
  assert.equal(AGENT_DEFINITIONS.length, 10);
  assert.equal(new Set(AGENT_DEFINITIONS.map((agent) => agent.id)).size, 10);
  for (const agent of AGENT_DEFINITIONS) {
    assert.ok(agent.responsibility.length > 20);
    assert.ok(agent.permissions.length > 0);
    assert.ok(agent.dataSources.length > 0);
    assert.ok(agent.executionBoundaries.length > 0);
    assert.ok(agent.approvalRequirements.length > 0);
    assert.ok(agent.auditLog.length > 0);
  }
});

test('agent runs generate real tasks from snapshot and request approval for sensitive work', () => {
  const snapshot = buildBusinessOsSnapshot();
  const brief = buildExecutiveBrief(snapshot);
  const cfo = buildAgentRun('cfo-finance', snapshot, brief);
  assert.equal(cfo.agentId, 'cfo-finance');
  assert.ok(cfo.tasks.length >= 3);
  assert.ok(cfo.tasks.some((item) => item.approvalRequired));
  assert.ok(cfo.tasks.some((item) => item.executionTool === 'approval-request'));
  assert.ok(cfo.tasks.every((item) => item.sourceEvidence.length > 0));

  const legal = buildAgentRun('legal-compliance', snapshot, brief);
  assert.ok(legal.tasks.some((item) => item.approvalRequired));
  assert.ok(legal.blockers.some((blocker) => blocker.includes('counsel')));
  assert.ok(legal.tasks[0].sourceEvidence.includes('high/critical legal risks'));

  const product = buildAgentRun('product-management', snapshot, brief);
  assert.ok(product.tasks[0].description.includes('7 planned'));
  assert.ok(product.tasks[0].description.includes('5 concept'));
  assert.ok(product.blockers.some((blocker) => blocker.includes('PLANNED or CONCEPT')));
});

test('agent execution persists tasks, requests approvals, logs audit and reports failures', async () => {
  const run = buildAgentRun('cfo-finance');
  const created: string[] = [];
  const approvals: string[] = [];
  const audits: string[] = [];
  const adapter: AgentExecutionAdapter = {
    createTask: async (task) => {
      if (task.id.endsWith('02')) throw new Error('Ledger storage unavailable');
      created.push(task.id);
      return { taskId: task.id };
    },
    requestApproval: async (task) => {
      approvals.push(task.id);
      return { approvalId: `APPROVAL-${task.id}` };
    },
    logAudit: async (message) => {
      audits.push(message);
    },
  };

  const outcome = await executeAgentRun(run, adapter);
  assert.equal(outcome.outcomes.length, run.tasks.length);
  assert.ok(outcome.outcomes.some((item) => item.status === 'Approval Pending'));
  assert.ok(outcome.outcomes.some((item) => item.status === 'Failed'));
  assert.ok(outcome.outcomes.some((item) => item.status === 'Executed'));
  assert.ok(created.length > 0);
  assert.ok(approvals.length > 0);
  assert.ok(audits.includes('Agent run executed'));

  const report = buildExecutionReport([outcome]);
  assert.equal(report.runs, 1);
  assert.equal(report.tasks, run.tasks.length);
  assert.ok(report.failed >= 1);
  assert.ok(report.approvalPending >= 1);
  assert.ok(report.blockers.length > 0);

  const noToolRun: AgentRunResult = buildAgentRun('market-research');
  const pending = await executeAgentRun(noToolRun);
  assert.ok(pending.outcomes.every((item) => item.status === 'Pending — tool unavailable'));
  assert.ok(pending.blockers.some((blocker) => blocker.includes('Execution adapter not configured')));
});
