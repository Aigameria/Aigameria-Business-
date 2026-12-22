import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BUSINESS_COLLECTIONS,
  bootstrapBusinessOsData,
  exportCollectionAsJson,
} from '../../services/businessOsDataService';
import {
  getBusinessDatabase,
  type BusinessCollection,
  type RecordData,
  type StoredRecord,
} from '../../services/businessDatabase';
import {
  csvToRecords,
  downloadBlob,
  parseJsonRecords,
  recordsToCsv,
  validateImportRecords,
} from '../../services/dataPortability';
import {
  calculatePipelineMetrics,
  createContact,
  createOpportunity,
  type CrmContact,
  type CrmOpportunity,
} from '../../services/crmService';
import {
  buildActualVsForecast,
  calculateMonthlyBurn,
  calculateRunwayMonths,
  summarizeLedger,
  type LedgerEntry,
} from '../../services/financeLedger';
import {
  createApprovalRequest,
  decideApproval,
  hasPermission,
  type ApprovalRequest,
  type Role,
  type SensitiveAction,
} from '../../services/governanceService';
import {
  AGENT_DEFINITIONS,
  buildAgentRun,
  executeAgentRun,
  type AgentExecutionAdapter,
  type AgentId,
} from '../../services/agentOrchestrator';
import {
  BUSINESS_DOCUMENT_CATALOG,
  generateAndRecordBusinessDocument,
} from '../../services/documentGenerator';
import { buildBusinessOsSnapshot } from '../../data/businessOS';

type WorkspaceTab = 'overview' | 'data' | 'crm' | 'finance' | 'execution' | 'governance' | 'documents' | 'audit';

const TABS: { id: WorkspaceTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'data', label: 'Data' },
  { id: 'crm', label: 'CRM' },
  { id: 'finance', label: 'Finance' },
  { id: 'execution', label: 'Execution' },
  { id: 'governance', label: 'Governance' },
  { id: 'documents', label: 'Documents' },
  { id: 'audit', label: 'Audit' },
];

function useRecords<T = RecordData>(collection: BusinessCollection) {
  const db = useMemo(() => getBusinessDatabase(), []);
  const [records, setRecords] = useState<StoredRecord<T>[]>([]);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      setRecords(await db.list<T>(collection));
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }, [collection, db]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { db, records, reload, error, setError };
}

const inputDate = () => new Date().toISOString().slice(0, 10);

function ErrorLine({ error }: { error: string | null }) {
  return error ? <p className="os-error" role="alert">{error}</p> : null;
}

const OverviewPanel: React.FC = () => {
  const snapshot = useMemo(() => buildBusinessOsSnapshot(), []);
  const settings = useRecords<RecordData>('settings');
  return (
    <div className="os-panel">
      <h3>Unified Business OS state</h3>
      <p className="fine-print">
        Business OS v{snapshot.version}, snapshot {snapshot.asOf}. Forecasts remain labeled; actuals remain Not Connected until a real record is imported.
      </p>
      <div className="os-summary-grid">
        {snapshot.kpis.slice(0, 8).map((kpi) => (
          <div key={kpi.id} className="os-summary-cell">
            <span>{kpi.label}</span>
            <strong>{kpi.value ?? 'Not Connected'}</strong>
            <small>{kpi.status} · {kpi.evidenceClassification}</small>
          </div>
        ))}
      </div>
      <h4>Stored company profile</h4>
      <ErrorLine error={settings.error} />
      {settings.records.length === 0 ? <p className="os-empty">No company profile record is stored yet.</p> : (
        <div className="bp-table-wrap"><table className="bp-table"><tbody>{Object.entries(settings.records[0].data).map(([key, value]) => <tr key={key}><th scope="row">{key}</th><td>{String(value)}</td></tr>)}</tbody></table></div>
      )}
      <p className="fine-print">Collections: {BUSINESS_COLLECTIONS.length}. External connections: no real analytics, billing, CRM, GitHub or partner credentials are verified.</p>
    </div>
  );
};

const DataPanel: React.FC = () => {
  const [collection, setCollection] = useState<BusinessCollection>('contacts');
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [format, setFormat] = useState<'json' | 'csv'>('json');
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const db = useMemo(() => getBusinessDatabase(), []);

  const importText = async () => {
    setError(null);
    setStatus('');
    try {
      const records = format === 'json' ? parseJsonRecords(text) : csvToRecords(text).map((row) => {
        const parsed: Record<string, unknown> = { ...row };
        if (typeof parsed.amount === 'string' && parsed.amount.trim() !== '' && !Number.isNaN(Number(parsed.amount))) parsed.amount = Number(parsed.amount);
        return parsed;
      });
      const validation = validateImportRecords(records, ['id']);
      if (!validation.valid) throw new Error(validation.errors.join(' · '));
      const result = await db.importRecords(collection, records, mode, { actor: 'Data import', note: `Imported from ${format.toUpperCase()} UI` });
      setStatus(`Imported ${result.imported} records into ${collection} (${mode}).`);
      setText('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const backup = async () => {
    try {
      const envelope = await db.exportBackup();
      downloadBlob(new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json' }), `AIGAMERIA_Business_OS_Backup_${inputDate()}.json`);
      setStatus(`Backup exported with ${envelope.records.length} records.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const restoreFile = async (file: File | null) => {
    if (!file) return;
    try {
      const envelope = JSON.parse(await file.text()) as Parameters<typeof db.restoreBackup>[0];
      const result = await db.restoreBackup(envelope, { actor: 'Data restore', note: `Restored from ${file.name}` });
      setStatus(`Restored ${result.restored} records from backup.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const exportCollection = async () => {
    try {
      const blob = format === 'csv'
        ? new Blob([recordsToCsv((await db.list(collection)).map((record) => ({ id: record.id, ...record.data })))], { type: 'text/csv' })
        : await exportCollectionAsJson(db, collection);
      downloadBlob(blob, `AIGAMERIA_${collection}.${format}`);
      setStatus(`Exported ${collection} as ${format.toUpperCase()}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  return (
    <div className="os-panel">
      <h3>Data hub &amp; portability</h3>
      <div className="os-form-grid">
        <label>Collection<select value={collection} onChange={(event) => setCollection(event.target.value as BusinessCollection)}>{BUSINESS_COLLECTIONS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label>Format<select value={format} onChange={(event) => setFormat(event.target.value as 'json' | 'csv')}><option value="json">JSON</option><option value="csv">CSV</option></select></label>
        <label>Import mode<select value={mode} onChange={(event) => setMode(event.target.value as 'merge' | 'replace')}><option value="merge">Merge</option><option value="replace">Replace</option></select></label>
      </div>
      <textarea value={text} onChange={(event) => setText(event.target.value)} rows={5} placeholder='Paste JSON array/object or CSV text with header row. Each record requires an id.' aria-label="Import data text" />
      <div className="os-actions">
        <button type="button" className="button button-warm" onClick={importText} disabled={!text.trim()}>Import records</button>
        <button type="button" className="button button-glass" onClick={exportCollection}>Export {collection}</button>
        <button type="button" className="button button-glass" onClick={backup}>Download full backup</button>
        <label className="button button-glass os-file-button">Restore backup<input type="file" accept="application/json" onChange={(event) => void restoreFile(event.target.files?.[0] ?? null)} /></label>
      </div>
      <ErrorLine error={error} />
      {status ? <p className="os-status" role="status">{status}</p> : null}
      <p className="fine-print">CSV/JSON import validates required id fields and duplicate IDs before writing. Restore is additive per record ID; existing unrelated records are preserved. Backups include all collections and audit history.</p>
    </div>
  );
};

const CrmPanel: React.FC = () => {
  const contacts = useRecords<CrmContact>('contacts');
  const opportunities = useRecords<CrmOpportunity>('opportunities');
  const [contactName, setContactName] = useState('');
  const [contactType, setContactType] = useState<CrmContact['type']>('partner');
  const [contactEmail, setContactEmail] = useState('');
  const [oppName, setOppName] = useState('');
  const [oppKind, setOppKind] = useState<CrmOpportunity['kind']>('partnership');
  const [oppStage, setOppStage] = useState<CrmOpportunity['stage']>('Prospect');
  const [oppValue, setOppValue] = useState('0');
  const [oppProbability, setOppProbability] = useState('25');
  const [error, setError] = useState<string | null>(null);
  const metrics = useMemo(() => calculatePipelineMetrics(opportunities.records.map((record) => record.data)), [opportunities.records]);

  const addContact = async () => {
    try {
      if (!contactName.trim()) throw new Error('Contact name is required');
      const contact = createContact({ id: `CON-${Date.now()}`, name: contactName.trim(), email: contactEmail.trim() || undefined, type: contactType, owner: 'Local user' });
      await contacts.db.save('contacts', contact.id, contact, { actor: 'Local user', note: 'Created from CRM form' });
      setContactName(''); setContactEmail('');
      await contacts.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)); }
  };

  const addOpportunity = async () => {
    try {
      const opportunity = createOpportunity({
        id: `OPP-${Date.now()}`,
        name: oppName.trim() || 'Untitled opportunity',
        contactIds: contacts.records.slice(0, 1).map((record) => record.id),
        kind: oppKind,
        stage: oppStage,
        expectedValue: Number(oppValue) || 0,
        probabilityPct: Number(oppProbability) || 0,
        currency: 'USD',
        source: 'Local operator entry',
        owner: 'Local user',
        nextAction: 'Review and qualify',
      });
      await opportunities.db.save('opportunities', opportunity.id, opportunity, { actor: 'Local user', note: 'Created from CRM form' });
      setOppName(''); setOppValue('0'); setOppProbability('25');
      await opportunities.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)); }
  };

  return (
    <div className="os-panel">
      <h3>CRM, sponsorship &amp; pipeline</h3>
      <ErrorLine error={error ?? contacts.error ?? opportunities.error} />
      <div className="os-summary-grid">
        <div className="os-summary-cell"><span>Contacts</span><strong>{contacts.records.length}</strong><small>Operator-entered</small></div>
        <div className="os-summary-cell"><span>Open opportunities</span><strong>{metrics.openCount}</strong><small>Weighted {metrics.weightedPipeline.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</small></div>
        <div className="os-summary-cell"><span>Won value</span><strong>{metrics.wonValue.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</strong><small>Requires contract reference</small></div>
      </div>
      <div className="os-form-grid">
        <label>Contact name<input value={contactName} onChange={(event) => setContactName(event.target.value)} placeholder="Person name" /></label>
        <label>Contact type<select value={contactType} onChange={(event) => setContactType(event.target.value as CrmContact['type'])}>{['lead', 'investor', 'sponsor', 'partner', 'studio', 'creator', 'platform', 'other'].map((type) => <option key={type} value={type}>{type}</option>)}</select></label>
        <label>Email<input value={contactEmail} onChange={(event) => setContactEmail(event.target.value)} placeholder="Optional email" /></label>
      </div>
      <div className="os-actions"><button type="button" className="button button-warm" onClick={() => void addContact()}>Add contact</button></div>
      {contacts.records.length === 0 ? <p className="os-empty">No contacts yet. Add a real contact or import CRM records.</p> : (
        <div className="bp-table-wrap"><table className="bp-table"><thead><tr><th>ID</th><th>Contact</th><th>Type</th><th>Email</th><th>Action</th></tr></thead><tbody>
          {contacts.records.map((record) => <tr key={record.id}><td>{record.id}</td><td>{record.data.name}</td><td>{record.data.type}</td><td>{record.data.email ?? '—'}</td><td><button type="button" className="os-link" onClick={async () => { await contacts.db.remove(record.id, { actor: 'Local user', note: 'Deleted contact' }); await contacts.reload(); }}>Delete</button></td></tr>)}
        </tbody></table></div>
      )}
      <div className="os-form-grid">
        <label>Opportunity name<input value={oppName} onChange={(event) => setOppName(event.target.value)} placeholder="Sponsor / partner opportunity" /></label>
        <label>Kind<select value={oppKind} onChange={(event) => setOppKind(event.target.value as CrmOpportunity['kind'])}>{['sponsorship', 'investment', 'partnership', 'b2b_saas', 'advertising', 'affiliate', 'creator', 'other'].map((kind) => <option key={kind} value={kind}>{kind}</option>)}</select></label>
        <label>Stage<select value={oppStage} onChange={(event) => setOppStage(event.target.value as CrmOpportunity['stage'])}>{['Prospect', 'Discovery', 'Qualified', 'Proposal', 'Negotiation', 'Verbal Commit', 'Contract Sent', 'Won', 'Lost', 'On Hold', 'Active', 'Completed'].map((stage) => <option key={stage} value={stage}>{stage}</option>)}</select></label>
        <label>Expected value (USD)<input type="number" min="0" value={oppValue} onChange={(event) => setOppValue(event.target.value)} /></label>
        <label>Probability %<input type="number" min="0" max="100" value={oppProbability} onChange={(event) => setOppProbability(event.target.value)} /></label>
      </div>
      <div className="os-actions"><button type="button" className="button button-warm" onClick={() => void addOpportunity()}>Add opportunity</button></div>
      {opportunities.records.length === 0 ? <p className="os-empty">No opportunities yet. Empty means Not Connected — no pipeline is fabricated.</p> : (
        <div className="bp-table-wrap"><table className="bp-table"><thead><tr><th>ID</th><th>Opportunity</th><th>Stage</th><th>Value</th><th>Probability</th><th>Action</th></tr></thead><tbody>
          {opportunities.records.map((record) => <tr key={record.id}><td>{record.id}</td><td>{record.data.name}</td><td>{record.data.stage}</td><td>${record.data.expectedValue.toLocaleString('en-US')}</td><td>{record.data.probabilityPct}%</td><td><button type="button" className="os-link" onClick={async () => { await opportunities.db.remove(record.id, { actor: 'Local user', note: 'Deleted opportunity' }); await opportunities.reload(); }}>Delete</button></td></tr>)}
        </tbody></table></div>
      )}
      <p className="fine-print">No contacts, sponsors, investors or deals are pre-seeded. Saved changes are real operator records and appear in the audit history.</p>
    </div>
  );
};

const FinancePanel: React.FC = () => {
  const ledger = useRecords<LedgerEntry>('ledger');
  const [date, setDate] = useState(inputDate());
  const [type, setType] = useState<'revenue' | 'expense'>('revenue');
  const [category, setCategory] = useState('Consumer Pro');
  const [amount, setAmount] = useState('0');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'receivable' | 'payable'>('paid');
  const [description, setDescription] = useState('');
  const [openingCash, setOpeningCash] = useState('0');
  const [error, setError] = useState<string | null>(null);
  const summary = useMemo(() => summarizeLedger(ledger.records.map((record) => record.data)), [ledger.records]);
  const burn = useMemo(() => calculateMonthlyBurn(ledger.records.map((record) => record.data)), [ledger.records]);
  const runway = useMemo(() => calculateRunwayMonths(ledger.records.map((record) => record.data), Number(openingCash) || 0), [ledger.records, openingCash]);
  const comparison = useMemo(() => buildActualVsForecast(ledger.records.map((record) => record.data)).rows.filter((row) => row.actualRevenue !== null).slice(0, 6), [ledger.records]);

  const addEntry = async () => {
    try {
      const value = Number(amount);
      if (!Number.isFinite(value) || value <= 0) throw new Error('Amount must be positive');
      if (!description.trim()) throw new Error('Description is required');
      const now = new Date().toISOString();
      const entry: LedgerEntry = { id: `LED-${Date.now()}`, date, type, category: category.trim(), amount: value, currency: 'USD', status: 'posted', paymentStatus, description: description.trim(), createdAt: now, updatedAt: now };
      await ledger.db.save('ledger', entry.id, entry as unknown as RecordData, { actor: 'Local user', note: 'Posted actual ledger entry from Finance UI' });
      setAmount('0'); setDescription('');
      await ledger.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)); }
  };

  return (
    <div className="os-panel">
      <h3>Finance &amp; actual ledger</h3>
      <ErrorLine error={error ?? ledger.error} />
      <div className="os-summary-grid">
        <div className="os-summary-cell"><span>Actual posted revenue</span><strong>{summary.actualRevenue.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</strong><small>Only ledger entries</small></div>
        <div className="os-summary-cell"><span>Actual posted expenses</span><strong>{summary.actualExpenses.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</strong><small>Forecast not posted as actual</small></div>
        <div className="os-summary-cell"><span>Net cash movement</span><strong>{summary.netCashMovement.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</strong><small>{burn === null ? 'Monthly burn: not available' : `Monthly burn ${burn.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}`}</small></div>
        <div className="os-summary-cell"><span>Actual-entry runway</span><strong>{runway === null ? 'Not available' : `${runway.toFixed(1)} months`}</strong><small>Requires actual entries and opening cash</small></div>
      </div>
      <div className="os-form-grid">
        <label>Date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
        <label>Type<select value={type} onChange={(event) => setType(event.target.value as 'revenue' | 'expense')}><option value="revenue">Revenue</option><option value="expense">Expense</option></select></label>
        <label>Category<input value={category} onChange={(event) => setCategory(event.target.value)} placeholder="AI inference, Consumer Pro..." /></label>
        <label>Amount (USD)<input type="number" min="0" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} /></label>
        <label>Payment status<select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value as 'paid' | 'receivable' | 'payable')}><option value="paid">Paid</option><option value="receivable">Receivable (AR)</option><option value="payable">Payable (AP)</option></select></label>
        <label>Description<input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Evidence-backed description" /></label>
        <label>Opening cash (operator input)<input type="number" value={openingCash} onChange={(event) => setOpeningCash(event.target.value)} /></label>
      </div>
      <div className="os-actions"><button type="button" className="button button-warm" onClick={() => void addEntry()}>Post actual ledger entry</button></div>
      {ledger.records.length === 0 ? <p className="os-empty">No actual ledger entries. Forecast figures from financialModel.ts are not inserted as actuals.</p> : (
        <div className="bp-table-wrap"><table className="bp-table"><thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead><tbody>
          {ledger.records.map((record) => <tr key={record.id}><td>{record.data.date}</td><td>{record.data.type}</td><td>{record.data.category}</td><td>${record.data.amount.toLocaleString('en-US')}</td><td>{record.data.paymentStatus} · {record.data.status}</td><td><button type="button" className="os-link" onClick={async () => { await ledger.db.remove(record.id, { actor: 'Local user', note: 'Deleted ledger entry' }); await ledger.reload(); }}>Delete</button></td></tr>)}
        </tbody></table></div>
      )}
      {comparison.length > 0 ? <div className="bp-table-wrap"><table className="bp-table"><thead><tr><th>Month</th><th>Actual revenue</th><th>Forecast recognized revenue</th><th>Variance</th></tr></thead><tbody>{comparison.map((row) => <tr key={row.month}><td>{row.month}</td><td>${(row.actualRevenue ?? 0).toLocaleString('en-US')}</td><td>${row.forecastRevenue.toLocaleString('en-US')}</td><td>{row.revenueVariance?.toLocaleString('en-US')}</td></tr>)}</tbody></table></div> : null}
      <p className="fine-print">Actual entries are operator input and persist in IndexedDB. Base Case 2031 recognized revenue remains $20.96M; no actual ledger record overwrites the model. Actual vs forecast compares expenses with COGS + OpEx, not cash.</p>
    </div>
  );
};

const ExecutionPanel: React.FC = () => {
  const tasks = useRecords<RecordData>('tasks');
  const [agentId, setAgentId] = useState<AgentId>('cfo-finance');
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const runAgent = async () => {
    setBusy(true); setError(null); setStatus('');
    try {
      const db = getBusinessDatabase();
      const run = buildAgentRun(agentId);
      const adapter: AgentExecutionAdapter = {
        createTask: async (task) => {
          await db.save('tasks', task.id, { ...task, completed: false, title: task.title, description: task.description, owner: 'Local user', dueHorizon: task.dueHorizon, dependencies: task.dependencies, approvalRequired: task.approvalRequired, riskAlert: task.sourceEvidence }, { actor: run.agentName, note: `Agent run ${run.id}` });
          return { taskId: task.id };
        },
        requestApproval: async (task) => {
          const action: SensitiveAction = task.agentId === 'cfo-finance' ? 'change_financial_assumption' : task.agentId === 'legal-compliance' ? 'sign_or_accept_contract' : 'publish_external_commitment';
          const request = createApprovalRequest({ id: `APPROVAL-${task.id}-${Date.now()}`, action, entityCollection: 'tasks', entityId: task.id, requestedBy: run.agentName, requestedByRole: 'admin', requestedAt: new Date().toISOString(), reason: task.description });
          await db.save('approvals', request.id, request as unknown as RecordData, { actor: run.agentName, note: `Requested by ${run.id}` });
          return { approvalId: request.id };
        },
        logAudit: async (message, details) => {
          await db.save('agentRuns', `${run.id}-${Date.now()}`, { runId: run.id, agentId: run.agentId, message, details, executedAt: new Date().toISOString() } as RecordData, { actor: run.agentName, note: message });
        },
      };
      const outcome = await executeAgentRun(run, adapter);
      setStatus(`${outcome.outcomes.length} tasks processed: ${outcome.outcomes.map((item) => item.status).join(', ')}.`);
      await tasks.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)); }
    setBusy(false);
  };

  return (
    <div className="os-panel">
      <h3>Agent execution &amp; tasks</h3>
      <ErrorLine error={error ?? tasks.error} />
      <div className="os-form-grid">
        <label>Specialized agent<select value={agentId} onChange={(event) => setAgentId(event.target.value as AgentId)}>{AGENT_DEFINITIONS.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}</select></label>
      </div>
      <div className="os-actions"><button type="button" className="button button-warm" onClick={() => void runAgent()} disabled={busy}>{busy ? 'Executing…' : 'Run agent & create tasks'}</button></div>
      {status ? <p className="os-status" role="status">{status}</p> : null}
      {tasks.records.length === 0 ? <p className="os-empty">No tasks yet. Run an agent or import records; no completion is invented.</p> : (
        <div className="os-task-list">
          {tasks.records.map((record) => {
            const completed = Boolean(record.data.completed);
            const title = String(record.data.title ?? record.id);
            return <div key={record.id} className={`os-task-row ${completed ? 'is-done' : ''}`}><input type="checkbox" checked={completed} onChange={() => void (async () => { await tasks.db.save('tasks', record.id, { ...record.data, completed: !completed }, { actor: 'Local user', note: 'Task completion toggled' }); await tasks.reload(); })()} aria-label={`Mark ${title} complete`} /><div><strong>{title}</strong><span>{record.id} · {String(record.data.owner ?? 'Unassigned')} · {String(record.data.dueHorizon ?? 'No horizon')}</span></div><button type="button" className="os-link" onClick={() => void (async () => { await tasks.db.remove(record.id, { actor: 'Local user', note: 'Deleted task' }); await tasks.reload(); })()}>Delete</button></div>;
          })}
        </div>
      )}
      <p className="fine-print">Agent tasks are generated from the current unified snapshot and written to IndexedDB. Sensitive tasks create pending human approval requests. External tools are not simulated: unavailable integrations are reported as blockers.</p>
    </div>
  );
};

const GovernancePanel: React.FC = () => {
  const approvals = useRecords<ApprovalRequest>('approvals');
  const [role, setRole] = useState<Role>('founder');
  const [error, setError] = useState<string | null>(null);
  const pending = approvals.records.filter((record) => record.data.status === 'Pending');
  const decide = async (request: ApprovalRequest, decision: 'Approved' | 'Rejected') => {
    try {
      const updated = decideApproval(request, decision, 'Local user', role, `${decision} from Governance workspace`);
      await approvals.db.save('approvals', request.id, updated as unknown as RecordData, { actor: 'Local user', note: `${decision} approval ${request.id}` });
      await approvals.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)); }
  };
  return (
    <div className="os-panel">
      <h3>Human approvals &amp; governance</h3>
      <ErrorLine error={error ?? approvals.error} />
      <div className="os-form-grid"><label>Acting role<select value={role} onChange={(event) => setRole(event.target.value as Role)}>{(['founder', 'admin', 'finance', 'operator', 'viewer'] as Role[]).map((item) => <option key={item} value={item}>{item}</option>)}</select></label></div>
      <p className="fine-print">Role: {role}. Can approve sensitive actions: {hasPermission(role, 'approve:sensitive') ? 'yes' : 'no'}. Approval access is enforced in the service layer; without a backend it is client-side only.</p>
      {pending.length === 0 ? <p className="os-empty">No pending approvals. Use Execution to run an agent and create approval-gated tasks.</p> : (
        <div className="os-task-list">{pending.map((record) => <div key={record.id} className="os-task-row"><div><strong>{record.data.action}</strong><span>{record.id} · {record.data.requestedBy} · {record.data.reason}</span></div><div className="os-actions"><button type="button" className="button button-warm" onClick={() => void decide(record.data, 'Approved')}>Approve</button><button type="button" className="button button-glass" onClick={() => void decide(record.data, 'Rejected')}>Reject</button></div></div>)}</div>
      )}
      <p className="fine-print">Approval decisions are recorded in the approvals collection and audit history. The founder can decide own requests; other roles cannot self-approve. No legal compliance certification is implied.</p>
    </div>
  );
};

const DocumentsPanel: React.FC = () => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const docs = useRecords<RecordData>('documents');
  const generate = async (id: string) => {
    setBusyId(id); setError(null); setStatus('');
    try {
      const generated = await generateAndRecordBusinessDocument(id, undefined, 'Local user');
      downloadBlob(generated.blob, generated.filename);
      setStatus(`${generated.title} generated (${generated.format}, ${Math.round(generated.size / 1024)} KB, ${generated.version}).`);
      await docs.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)); }
    setBusyId(null);
  };
  return (
    <div className="os-panel">
      <h3>Document generation center</h3>
      <ErrorLine error={error ?? docs.error} />
      {status ? <p className="os-status" role="status">{status}</p> : null}
      <p className="fine-print">15 formal documents are generated from the same unified snapshot. DOCX, PDF and XLSX outputs are created in the browser; no inconsistent duplicated figures are maintained.</p>
      <div className="os-document-list">{BUSINESS_DOCUMENT_CATALOG.map((doc) => <div key={doc.id} className="os-document-row"><div><span className="os-format">{doc.format}</span><strong>{doc.title}</strong><small>{doc.description}</small></div><button type="button" className="button button-glass" disabled={busyId !== null} onClick={() => void generate(doc.id)}>{busyId === doc.id ? 'Generating…' : 'Generate & download'}</button></div>)}</div>
      {docs.records.length > 0 ? <p className="fine-print">{docs.records.length} generation records stored in IndexedDB with timestamps and versions.</p> : null}
    </div>
  );
};

const AuditPanel: React.FC = () => {
  const audit = useRecords<RecordData>('auditLogs');
  return (
    <div className="os-panel">
      <h3>Audit history</h3>
      <ErrorLine error={audit.error} />
      {audit.records.length === 0 ? <p className="os-empty">No audit entries yet. Create, import, approve or delete a record to produce an auditable event.</p> : (
        <div className="bp-table-wrap"><table className="bp-table"><thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Entity</th><th>Changed fields</th><th>Note</th></tr></thead><tbody>{audit.records.slice(0, 80).map((record) => <tr key={record.id}><td>{String(record.data.timestamp ?? record.updatedAt)}</td><td>{String(record.data.actor ?? '')}</td><td>{String(record.data.action ?? '')}</td><td>{String(record.data.entityCollection ?? '')} / {String(record.data.entityId ?? '')}</td><td>{Array.isArray(record.data.changedFields) ? record.data.changedFields.join(', ') : ''}</td><td>{String(record.data.note ?? '')}</td></tr>)}</tbody></table></div>
      )}
      <p className="fine-print">Audit entries are written automatically for record creation, updates, deletions, imports, restores and governance actions. Clearing or deleting audit logs should itself be audited; destructive reset requires approval.</p>
    </div>
  );
};

export const BusinessOSWorkspace: React.FC = () => {
  const [tab, setTab] = useState<WorkspaceTab>('overview');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    void (async () => {
      try {
        await bootstrapBusinessOsData(getBusinessDatabase());
        setReady(true);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : String(cause));
      }
    })();
  }, []);

  return (
    <section id="business-os-workspace" className="glass-panel os-workspace" aria-labelledby="os-workspace-heading">
      <div className="section-heading-row">
        <div><p className="eyebrow">Persistent Business OS workspace</p><h2 id="os-workspace-heading">Operate the business, not just read it</h2></div>
        <span className="mono-note">{ready ? 'IndexedDB · persisted' : 'Loading database…'}</span>
      </div>
      <ErrorLine error={error} />
      <div className="os-tabs" role="tablist" aria-label="Business OS workspace modules">{TABS.map((item) => <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} className={`segment-tab ${tab === item.id ? 'is-active' : ''}`} onClick={() => setTab(item.id)}>{item.label}</button>)}</div>
      {!ready ? <p className="os-empty">Opening the local Business OS database…</p> : (
        <>
          {tab === 'overview' ? <OverviewPanel /> : null}
          {tab === 'data' ? <DataPanel /> : null}
          {tab === 'crm' ? <CrmPanel /> : null}
          {tab === 'finance' ? <FinancePanel /> : null}
          {tab === 'execution' ? <ExecutionPanel /> : null}
          {tab === 'governance' ? <GovernancePanel /> : null}
          {tab === 'documents' ? <DocumentsPanel /> : null}
          {tab === 'audit' ? <AuditPanel /> : null}
        </>
      )}
    </section>
  );
};
