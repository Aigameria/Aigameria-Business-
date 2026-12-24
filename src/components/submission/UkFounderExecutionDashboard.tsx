import React, { useEffect, useMemo, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import {
  FOUNDER_FACT_DEFINITIONS,
  approveFounderFact,
  attachFounderDocument,
  computeFounderFactProgress,
  createEmptyFounderFactPack,
  loadFounderFactPack,
  saveFounderFactPack,
  updateFounderFact,
  validateFounderFactPack,
  verifyFounderFact,
  type FounderFact,
  type FounderFactPack,
} from '../../data/founderFactPack';
import {
  UK_BUSINESS_PLAN_SECTIONS,
  buildUkBusinessPlanHtml,
  getUkBusinessPlanSummary,
  validateUkBusinessPlan,
} from '../../data/ukBusinessPlan';
import {
  DEFAULT_COMPARISON_WEIGHTS,
  COMPARISON_CRITERIA,
  UK_ENDORSING_BODY_COMPARISONS,
  buildEndorsingBodyApplicationPackHtml,
  compareEndorsingBodies,
  updateComparisonWeights,
  validateEndorsingBodyComparison,
  type ComparisonCriterionId,
  type EndorsingBodyId,
} from '../../data/ukEndorsingBodyComparison';
import {
  UK_ASSUMPTION_DEFINITIONS,
  buildUkFinancialModelHtml,
  buildUkThreeYearModel,
  loadUkFinancialOverrides,
  resetUkScenarioOverrides,
  saveUkFinancialOverrides,
  setUkAssumptionOverride,
  validateUkFinancialModel,
  type UkFinancialOverrides,
  type UkFinancialScenario,
} from '../../data/ukFinancialModel';
import { UK_OPPORTUNITIES } from '../../data/ukOpportunities';
import { UK_EMAIL_PROVIDERS, UK_EMAIL_REQUIRED_ENDPOINTS, readUkEmailIntegrationStatus } from '../../services/ukEmailIntegration';
import {
  computeUkWorkflowCompletion,
  createUkWorkflowRecord,
  getUkWorkflowNextStatuses,
  getUkWorkflowReadinessBlockers,
  loadUkWorkflowRecords,
  transitionUkWorkflow,
  upsertUkWorkflowRecord,
  validateUkWorkflowTransition,
  type UkFounderWorkflowRecord,
} from '../../services/ukFounderWorkflow';

const downloadText = (text: string, filename: string, type: string): void => {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
};

const factTone = (status: FounderFact['status']): string => {
  switch (status) {
    case 'UNKNOWN':
      return 'missing';
    case 'USER_PROVIDED':
      return 'projected';
    case 'DOCUMENT_UPLOADED':
      return 'planned';
    case 'VERIFIED':
      return 'verified';
    case 'APPROVED':
      return 'actual';
  }
};

const hashFile = async (file: File): Promise<string | null> => {
  if (!globalThis.crypto?.subtle) return null;
  try {
    const buffer = await file.arrayBuffer();
    const digest = await globalThis.crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
};

const money = (value: number) => `USD ${Math.round(value).toLocaleString('en-US')}`;

const FounderFactRow: React.FC<{
  fact: FounderFact;
  pack: FounderFactPack;
  onChangePack: (next: FounderFactPack, message?: string) => void;
  onError: (message: string) => void;
}> = ({ fact, pack, onChangePack, onError }) => {
  const [value, setValue] = useState(fact.value);
  const [source, setSource] = useState(fact.source);
  const documents = fact.documentIds
    .map((id) => pack.documents.find((document) => document.id === id))
    .filter(Boolean);

  useEffect(() => {
    setValue(fact.value);
    setSource(fact.source);
  }, [fact.value, fact.source]);

  const handleSave = () => {
    try {
      const now = new Date().toISOString();
      const next = updateFounderFact(pack, fact.id, { value, source }, now);
      onChangePack(next, `Saved ${fact.label} as USER_PROVIDED.`);
    } catch (cause) {
      onError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const sha256 = await hashFile(file);
      const next = attachFounderDocument(
        pack,
        fact.id,
        {
          fileName: file.name,
          mediaType: file.type || 'application/octet-stream',
          size: file.size,
          lastModified: file.lastModified,
          sha256,
          note: 'Document metadata and SHA-256 stored locally. File content remains on the founder device and is not committed to Git.',
        },
        new Date().toISOString()
      );
      onChangePack(next, `Uploaded document metadata for ${fact.label}; state DOCUMENT_UPLOADED.`);
    } catch (cause) {
      onError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const handleVerify = () => {
    try {
      const docNames = documents.map((doc) => doc?.fileName).filter(Boolean).join(', ') || 'uploaded document';
      const next = verifyFounderFact(
        pack,
        fact.id,
        `Founder confirms value matches supporting document: ${docNames}`,
        new Date().toISOString()
      );
      onChangePack(next, `Verified ${fact.label} against uploaded document.`);
    } catch (cause) {
      onError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const handleApprove = () => {
    try {
      const next = approveFounderFact(pack, fact.id, 'Founder', new Date().toISOString());
      onChangePack(next, `Approved ${fact.label}.`);
    } catch (cause) {
      onError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  return (
    <article className="uk-fact-row" data-founder-fact={fact.id} data-founder-fact-status={fact.status}>
      <div className="uk-fact-head">
        <div>
          <span className="mono-note">{fact.category} · {fact.id}</span>
          <strong>{fact.label}</strong>
          <p>{fact.description}</p>
        </div>
        <span className="evidence-badge" data-level={factTone(fact.status)}>{fact.status}</span>
      </div>
      <div className="uk-fact-inputs">
        <label>
          <span>Value (never invent)</span>
          <textarea aria-label={`${fact.label} value`} value={value} onChange={(event) => setValue(event.target.value)} rows={2} placeholder={fact.status === 'UNKNOWN' ? 'Unknown — enter founder-provided fact' : ''} />
        </label>
        <label>
          <span>Source</span>
          <input aria-label={`${fact.label} source`} value={source} onChange={(event) => setSource(event.target.value)} placeholder="e.g. Founder confirmation / document name" />
        </label>
      </div>
      <div className="uk-fact-actions">
        <button type="button" className="button button-glass" onClick={handleSave}>Save as user-provided</button>
        <label className="button button-glass uk-upload-button">
          <Upload aria-hidden="true" />
          Upload document
          <input
            type="file"
            aria-label={`Upload document for ${fact.label}`}
            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.txt,.md"
            onChange={(event) => void handleUpload(event.target.files?.[0])}
          />
        </label>
        <button type="button" className="button button-glass" disabled={fact.status !== 'USER_PROVIDED' && fact.status !== 'DOCUMENT_UPLOADED'} onClick={handleVerify}>Verify with document</button>
        <button type="button" className="button button-warm" disabled={fact.status !== 'VERIFIED'} onClick={handleApprove}>Approve</button>
      </div>
      {documents.length > 0 ? (
        <p className="fine-print">Documents: {documents.map((doc) => `${doc?.fileName} (${Math.round((doc?.size ?? 0) / 1024)} KB, sha256 ${doc?.sha256 ? doc.sha256.slice(0, 12) + '…' : 'unavailable'})`).join('; ')}</p>
      ) : null}
      {fact.lastUpdated ? <p className="fine-print">Last updated: {fact.lastUpdated} · Source: {fact.source || '—'} · Approval: {fact.approvalStatus}{fact.approvedBy ? ` by ${fact.approvedBy} at ${fact.approvedAt}` : ''}{fact.verificationNote ? ` · Verification: ${fact.verificationNote}` : ''}</p> : null}
    </article>
  );
};

export const UkFounderExecutionDashboard: React.FC = () => {
  const [factPack, setFactPack] = useState<FounderFactPack>(() => createEmptyFounderFactPack());
  const [factFilter, setFactFilter] = useState<'ALL' | 'UNKNOWN' | 'NEEDS_APPROVAL' | 'APPROVED'>('ALL');
  const [financialScenario, setFinancialScenario] = useState<UkFinancialScenario>('base');
  const [financialOverrides, setFinancialOverrides] = useState<UkFinancialOverrides>({});
  const [comparisonWeights, setComparisonWeights] = useState({ ...DEFAULT_COMPARISON_WEIGHTS });
  const [workflowRecords, setWorkflowRecords] = useState<UkFounderWorkflowRecord[]>([]);
  const [selectedBody, setSelectedBody] = useState<EndorsingBodyId>('innovator-international');
  const [workflowActor] = useState('Founder');
  const [founderReviewApproved, setFounderReviewApproved] = useState(false);
  const [submissionApproved, setSubmissionApproved] = useState(false);
  const [confirmationReference, setConfirmationReference] = useState('');
  const [endorsementReference, setEndorsementReference] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setFactPack(loadFounderFactPack());
    setFinancialOverrides(loadUkFinancialOverrides());
    setWorkflowRecords(loadUkWorkflowRecords());
  }, []);

  const factProgress = useMemo(() => computeFounderFactProgress(factPack), [factPack]);
  const factIssues = useMemo(() => validateFounderFactPack(factPack), [factPack]);
  const businessPlanSummary = useMemo(() => getUkBusinessPlanSummary(), []);
  const businessPlanIssues = useMemo(() => validateUkBusinessPlan(), []);
  const financialModel = useMemo(
    () => buildUkThreeYearModel(financialScenario, financialOverrides, new Date().toISOString()),
    [financialScenario, financialOverrides]
  );
  const financialIssues = useMemo(() => validateUkFinancialModel(financialModel), [financialModel]);
  const comparison = useMemo(() => compareEndorsingBodies(comparisonWeights), [comparisonWeights]);
  const comparisonIssues = useMemo(() => validateEndorsingBodyComparison(), []);
  const emailIntegration = useMemo(() => readUkEmailIntegrationStatus(), []);
  const activeOpportunities = useMemo(() => UK_OPPORTUNITIES.filter((item) => item.category !== 'Closed pathway'), []);
  const selectedWorkflow = workflowRecords.find((record) => record.opportunityId === selectedBody);
  const selectedBodyOpportunity = activeOpportunities.find((item) => item.id === selectedBody);
  const selectedPackReady = Boolean(selectedBodyOpportunity) && businessPlanSummary.sectionCount === 23 && financialIssues.length === 0;
  const readiness = {
    factProgress,
    businessPlanSections: UK_BUSINESS_PLAN_SECTIONS,
    financialModelValid: financialIssues.length === 0,
    endorsementPackReady: selectedPackReady,
    founderReviewApproved,
    submissionApproved,
    officialPortalConfirmation: confirmationReference.trim() || selectedWorkflow?.submissionConfirmationReference || null,
    endorsementReceived: Boolean(endorsementReference.trim()) || selectedWorkflow?.status === 'ENDORSEMENT_RECEIVED',
  };
  const workflowCompletion = computeUkWorkflowCompletion(readiness);
  const workflowBlockers = selectedWorkflow
    ? getUkWorkflowReadinessBlockers(selectedWorkflow.status, readiness)
    : [];
  const filteredFacts = factPack.facts.filter((fact) => {
    if (factFilter === 'UNKNOWN') return fact.status === 'UNKNOWN';
    if (factFilter === 'NEEDS_APPROVAL') return fact.status !== 'UNKNOWN' && fact.status !== 'APPROVED';
    if (factFilter === 'APPROVED') return fact.status === 'APPROVED';
    return true;
  });

  const updatePack = (next: FounderFactPack, info?: string) => {
    setError('');
    setFactPack(next);
    saveFounderFactPack(next);
    if (info) setMessage(info);
  };

  const handleInitWorkflow = () => {
    if (!selectedBodyOpportunity) return;
    setError('');
    const record = createUkWorkflowRecord(
      selectedBodyOpportunity.id,
      selectedBodyOpportunity.programName,
      new Date().toISOString(),
      workflowActor
    );
    const next = upsertUkWorkflowRecord(record);
    setWorkflowRecords(next);
    setMessage(`Execution workflow initialized for ${selectedBodyOpportunity.programName} at FACT_COLLECTION.`);
  };

  const handleAdvanceWorkflow = () => {
    if (!selectedWorkflow) return;
    const nextStatus = getUkWorkflowNextStatuses(selectedWorkflow).find((status) =>
      ['EVIDENCE_COLLECTION', 'ELIGIBILITY_REVIEW', 'BUSINESS_PLAN_READY', 'FINANCIAL_MODEL_READY', 'ENDORSEMENT_PACK_READY', 'FOUNDER_REVIEW', 'AWAITING_SUBMISSION_APPROVAL', 'SUBMISSION_IN_PROGRESS', 'SUBMISSION_CONFIRMED', 'ENDORSEMENT_PENDING', 'ENDORSEMENT_RECEIVED'].includes(status)
    );
    if (!nextStatus) return;
    setError('');
    try {
      if (workflowBlockers.length > 0) throw new Error(`Cannot advance: ${workflowBlockers.join(' ')}`);
      const evidence = [
        `Founder facts: ${factProgress.approved}/${factProgress.total} approved, ${factProgress.documentCount} documents`,
        `Business plan: ${UK_BUSINESS_PLAN_SECTIONS.length} sections (${businessPlanIssues.length} validation issues)`,
        `Financial model: ${financialScenario} scenario, ${financialIssues.length} validation issues`,
        `Endorsement pack: ${selectedBody} pack generated for ${selectedBodyOpportunity?.programName ?? selectedBody}`,
      ];
      const requiresApproval = ['AWAITING_SUBMISSION_APPROVAL', 'SUBMISSION_IN_PROGRESS', 'SUBMISSION_CONFIRMED', 'ENDORSEMENT_PENDING', 'ENDORSEMENT_RECEIVED'].includes(nextStatus);
      const input = {
        to: nextStatus,
        actor: workflowActor,
        evidence,
        validationResult: 'PASS — readiness checks satisfied',
        approvalRecord: requiresApproval
          ? `Founder approval recorded for ${nextStatus} at ${new Date().toISOString()} (local record; no portal submission performed by this app)`
          : null,
        officialConfirmationReference: nextStatus === 'SUBMISSION_CONFIRMED' ? confirmationReference.trim() : null,
        endorsementReference: nextStatus === 'ENDORSEMENT_RECEIVED' ? endorsementReference.trim() : null,
        note: 'Transition recorded in local workflow; no fees paid, no declarations signed, no portal submission performed.',
      };
      const issues = validateUkWorkflowTransition(selectedWorkflow, input);
      if (issues.length > 0) throw new Error(issues.join(' '));
      const updated = transitionUkWorkflow(selectedWorkflow, input);
      const next = upsertUkWorkflowRecord(updated);
      setWorkflowRecords(next);
      setMessage(`Workflow moved to ${nextStatus}. No portal submission performed by this app.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  return (
    <section className="glass-panel uk-execution-dashboard" aria-labelledby="uk-execution-heading">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">UK founder execution dashboard</p>
          <h2 id="uk-execution-heading">Evidence, documents, financials, endorsing bodies and approvals</h2>
        </div>
        <span className="mono-note">Milestone 3 baseline 1768bc0 · no invented facts</span>
      </div>
      <p className="fine-print">Readiness values are calculated from actual completed requirements only. Founder facts remain UNKNOWN until provided; uploaded document metadata stays local and is not committed. No email sent and no application submitted.</p>

      {error ? <p className="os-error" role="alert">{error}</p> : null}
      {message ? <p className="os-status" role="status">{message}</p> : null}

      <div className="economic-overview-grid uk-overview-grid">
        <div><span>Founder facts approved</span><strong>{factProgress.approved}/{factProgress.total} · {factProgress.approvedPct}%</strong><small>{factProgress.unknown} unknown · {factProgress.documentCount} documents</small></div>
        <div><span>Founder facts provided</span><strong>{factProgress.providedPct}%</strong><small>{factProgress.userProvided} user-provided · {factProgress.documentUploaded} document-uploaded · {factProgress.verified} verified</small></div>
        <div><span>UK business plan</span><strong>{businessPlanSummary.sectionCount}/23 sections</strong><small>{businessPlanSummary.missingEvidenceCount} missing-evidence notes · requires founder review</small></div>
        <div><span>Three-year model</span><strong>{financialIssues.length === 0 ? 'Valid' : `${financialIssues.length} issues`}</strong><small>{financialScenario.toUpperCase()} scenario · projections only</small></div>
        <div><span>Recommended endorser</span><strong>{comparison.recommendedBodyId}</strong><small>{comparison.rows[0]?.percentage}% weighted fit · editable weights</small></div>
        <div><span>Email provider</span><strong>{emailIntegration.status}</strong><small>15 drafts prepared · 0 sent · 0 replies</small></div>
      </div>

      <section className="uk-subsection" aria-labelledby="uk-fact-pack-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">P0 · Founder Fact Pack</p><h3 id="uk-fact-pack-heading">Complete missing facts and upload supporting documents</h3></div>
          <span className="mono-note">{factProgress.total} facts · {factProgress.documentCount} documents · {factIssues.length} validation issues</span>
        </div>
        <p className="fine-print">Every fact requires value, source, verification status, supporting document and approval. States: UNKNOWN → USER_PROVIDED → DOCUMENT_UPLOADED → VERIFIED → APPROVED. Verification requires an uploaded document; approval requires verified status. Files are not committed; only local metadata and SHA-256 are stored.</p>
        <div className="economic-register-filters">
          <label><span>Show facts</span><select aria-label="Filter founder facts" value={factFilter} onChange={(event) => setFactFilter(event.target.value as typeof factFilter)}><option value="ALL">All facts</option><option value="UNKNOWN">UNKNOWN only</option><option value="NEEDS_APPROVAL">Needs verification/approval</option><option value="APPROVED">Approved only</option></select></label>
        </div>
        <div className="uk-fact-list">
          {filteredFacts.map((fact) => (
            <FounderFactRow
              key={fact.id}
              fact={fact}
              pack={factPack}
              onChangePack={updatePack}
              onError={(message) => { setError(''); setError(message); }}
            />
          ))}
        </div>
        {factIssues.length > 0 ? <p className="fine-print">Fact pack validation: {factIssues.join('; ')}</p> : null}
      </section>

      <section className="uk-subsection" aria-labelledby="uk-plan-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">P2 · UK business plan</p><h3 id="uk-plan-heading">23-section AIGAMERIA UK business plan</h3></div>
          <button type="button" className="button button-warm" onClick={() => downloadText(buildUkBusinessPlanHtml(new Date().toISOString()), 'AIGAMERIA_UK_Business_Plan_2027_2029.html', 'text/html;charset=utf-8')}><Download aria-hidden="true" />Download UK Business Plan</button>
        </div>
        <p className="fine-print">{businessPlanSummary.status}. Evidence labels and missing evidence remain visible; no patent, user, revenue or market-leadership claim is invented. Validation issues: {businessPlanIssues.length}.</p>
        <details className="uk-plan-details">
          <summary>View 23 section statuses</summary>
          <div className="bp-table-wrap"><table className="bp-table"><thead><tr><th>#</th><th>Section</th><th>Evidence</th><th>Missing evidence</th></tr></thead><tbody>{UK_BUSINESS_PLAN_SECTIONS.map((section) => <tr key={section.number}><td>{section.number}</td><td>{section.title}</td><td><span className="evidence-badge" data-level={section.evidenceLabel.toLowerCase() === 'missing' ? 'concept' : section.evidenceLabel.toLowerCase()}>{section.evidenceLabel}</span></td><td>{section.missingEvidence.length} item(s)</td></tr>)}</tbody></table></div>
        </details>
      </section>

      <section className="uk-subsection" aria-labelledby="uk-finance-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">P2 · Three-year financial model</p><h3 id="uk-finance-heading">2027–2029 editable forecast and scenarios</h3></div>
          <button type="button" className="button button-warm" onClick={() => downloadText(buildUkFinancialModelHtml(financialScenario, financialOverrides, new Date().toISOString()), `AIGAMERIA_UK_Financial_Model_2027_2029_${financialScenario}.html`, 'text/html;charset=utf-8')}><Download aria-hidden="true" />Download Financial Model</button>
        </div>
        <p className="fine-print">Model derived from the preserved financial model; every assumption is editable and traced to a model source. Forecast only: actual revenue and contracted revenue are not verified; the £250,000 request is proposed and not secured; USD and GBP remain separate. Validation issues: {financialIssues.length}.</p>
        <div className="economic-register-filters">
          <label><span>Scenario</span><select aria-label="Financial scenario" value={financialScenario} onChange={(event) => setFinancialScenario(event.target.value as UkFinancialScenario)}><option value="best">Best case</option><option value="base">Base case</option><option value="worst">Worst case</option></select></label>
          <button type="button" className="button button-glass" onClick={() => { const next = resetUkScenarioOverrides(financialOverrides, financialScenario); setFinancialOverrides(next); saveUkFinancialOverrides(next); }}>Reset scenario assumptions</button>
        </div>
        <div className="bp-table-wrap"><table className="bp-table"><thead><tr><th>Year</th><th>Recognized revenue</th><th>Gross profit</th><th>Operating expenses</th><th>EBITDA</th><th>Net income</th><th>Ending cash</th><th>Balance sheet total</th></tr></thead><tbody>{financialModel.years.map((year) => <tr key={year.year}><td>{year.year}</td><td>{money(year.recognizedRevenue)}</td><td>{money(year.grossProfit)}</td><td>{money(year.operatingExpenses)}</td><td>{money(year.ebitda)}</td><td>{money(year.netIncome)}</td><td>{money(year.endingCash)}</td><td>{money(year.projectedBalanceSheet.totalAssets)}</td></tr>)}</tbody></table></div>
        <p className="fine-print">Break-even: {financialModel.breakEven.note} 3-year funding need: {money(financialModel.funding.peakCumulativeNegativeFcf3y)}. Proposed GBP request: GBP 250,000 (not secured).</p>
        <details className="uk-plan-details">
          <summary>Edit assumptions ({UK_ASSUMPTION_DEFINITIONS.length})</summary>
          <div className="uk-assumption-grid">
            {UK_ASSUMPTION_DEFINITIONS.map((definition) => {
              const currentValue = financialOverrides[financialScenario]?.[definition.id] ?? (definition.id in financialModel.assumptions ? Number((financialModel.assumptions as unknown as Record<string, unknown>)[definition.id]) : 0);
              return (
                <label key={definition.id}>
                  <span>{definition.label} ({definition.unit})</span>
                  <input
                    type="number"
                    aria-label={`Assumption ${definition.label}`}
                    min={definition.min}
                    max={definition.max}
                    step={definition.step}
                    value={currentValue}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      const next = setUkAssumptionOverride(financialOverrides, financialScenario, definition.id, value);
                      setFinancialOverrides(next);
                      saveUkFinancialOverrides(next);
                    }}
                  />
                  <small>{definition.description} · Source: {definition.modelSource}</small>
                </label>
              );
            })}
          </div>
        </details>
      </section>

      <section className="uk-subsection" aria-labelledby="uk-comparison-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">P3 · Endorsing-body comparison and packs</p><h3 id="uk-comparison-heading">UKES vs Innovator International vs Envestors</h3></div>
          <span className="mono-note">{comparisonIssues.length} validation issues</span>
        </div>
        <p className="fine-print">{comparison.recommendationRationale} {comparison.disclaimer}</p>
        <div className="bp-table-wrap"><table className="bp-table"><thead><tr><th>Rank</th><th>Body</th><th>Weighted score</th><th>Fit %</th><th>Costs</th><th>Timeline</th><th>Key weakness</th></tr></thead><tbody>{comparison.rows.map((row) => { const data = UK_ENDORSING_BODY_COMPARISONS.find((item) => item.id === row.id)!; return <tr key={row.id}><td>#{row.rank}</td><td>{row.organizationName}</td><td>{row.weightedScore.toFixed(1)}/{row.maximumScore.toFixed(1)}</td><td>{row.percentage}%</td><td>{data.costsSummary}</td><td>{data.timeline}</td><td>{data.weaknesses[0]}</td></tr>; })}</tbody></table></div>
        <details className="uk-plan-details">
          <summary>Edit comparison weights ({COMPARISON_CRITERIA.length} criteria)</summary>
          <div className="uk-assumption-grid">
            {COMPARISON_CRITERIA.map((criterion) => (
              <label key={criterion.id}>
                <span>{criterion.label} (weight 0–5)</span>
                <input type="number" min={0} max={5} step={1} aria-label={`Weight ${criterion.label}`} value={comparisonWeights[criterion.id]} onChange={(event) => setComparisonWeights(updateComparisonWeights(comparisonWeights, criterion.id as ComparisonCriterionId, Number(event.target.value)))} />
                <small>{criterion.description}</small>
              </label>
            ))}
          </div>
        </details>
        <div className="uk-pack-actions">
          {UK_ENDORSING_BODY_COMPARISONS.map((row) => (
            <button key={row.id} type="button" className="button button-glass" onClick={() => downloadText(buildEndorsingBodyApplicationPackHtml(row.id, factPack, new Date().toISOString()), `AIGAMERIA_${row.id}_Application_Pack_DRAFT.html`, 'text/html;charset=utf-8')}><Download aria-hidden="true" />Download {row.organizationName} pack</button>
          ))}
        </div>
        <p className="fine-print">Packs are drafts, not submitted applications; each has a different checklist derived from the official source. Founder fact readiness: {factProgress.approvedPct}% approved.</p>
      </section>

      <section className="uk-subsection" aria-labelledby="uk-email-connection-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">P4 · Email integration</p><h3 id="uk-email-connection-heading">Provider status: {emailIntegration.status}</h3></div>
          <span className="mono-note">0 sent · 0 replies</span>
        </div>
        <p className="fine-print">{emailIntegration.note}</p>
        <div className="uk-grid-2">
          <div><h4>Providers supported</h4>{UK_EMAIL_PROVIDERS.map((provider) => <p key={provider.id}><strong>{provider.label}:</strong> {provider.note}</p>)}</div>
          <div><h4>Required configuration</h4>{emailIntegration.missingConfiguration.map((item) => <p key={item}>• {item}</p>)}</div>
          <div><h4>Required server endpoints</h4>{UK_EMAIL_REQUIRED_ENDPOINTS.map((endpoint) => <p key={endpoint}>• {endpoint}</p>)}</div>
          <div><h4>Approval rule</h4><p>All 15 personalized drafts are prepared; none has been sent. Sending requires explicit founder approval and a connected provider. Delivery/replies are not claimed until provider/webhook confirmation.</p><p>Gmail scopes: {UK_EMAIL_PROVIDERS[0].scopes.join(', ')}</p><p>Outlook scopes: {UK_EMAIL_PROVIDERS[1].scopes.join(', ')}</p></div>
        </div>
      </section>

      <section className="uk-subsection" aria-labelledby="uk-workflow-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">P5 · Execution workflow</p><h3 id="uk-workflow-heading">Application state machine and audit trail</h3></div>
          <span className="mono-note">{workflowCompletion.completed}/{workflowCompletion.total} readiness checks · {workflowCompletion.completedPct}% completed</span>
        </div>
        <div className="economic-register-filters">
          <label><span>Execution endorsing body</span><select aria-label="Execution endorsing body" value={selectedBody} onChange={(event) => setSelectedBody(event.target.value as EndorsingBodyId)}>{UK_ENDORSING_BODY_COMPARISONS.map((row) => <option key={row.id} value={row.id}>{row.organizationName}</option>)}</select></label>
          {!selectedWorkflow ? <button type="button" className="button button-warm" onClick={handleInitWorkflow}>Initialize execution workflow</button> : null}
          {selectedWorkflow ? <button type="button" className="button button-glass" onClick={handleAdvanceWorkflow}>Advance workflow</button> : null}
        </div>
        {selectedWorkflow && ['FOUNDER_REVIEW'].includes(selectedWorkflow.status) ? (
          <div className="uk-submission-record">
            <label className="uk-checkbox-label"><input type="checkbox" checked={founderReviewApproved} onChange={(event) => setFounderReviewApproved(event.target.checked)} /> I have reviewed the founder facts, business plan, financial model and endorsement pack and approve founder review.</label>
          </div>
        ) : null}
        {selectedWorkflow && ['AWAITING_SUBMISSION_APPROVAL', 'SUBMISSION_IN_PROGRESS'].includes(selectedWorkflow.status) ? (
          <div className="uk-submission-record">
            <label className="uk-checkbox-label"><input type="checkbox" checked={submissionApproved} onChange={(event) => setSubmissionApproved(event.target.checked)} /> I explicitly approve opening the official portal and submitting the prepared application myself; the app does not submit automatically.</label>
          </div>
        ) : null}
        {selectedWorkflow && ['SUBMISSION_IN_PROGRESS', 'SUBMISSION_CONFIRMED'].includes(selectedWorkflow.status) ? (
          <div className="uk-submission-record">
            <label><span>Official portal confirmation / receipt reference</span><input aria-label="Workflow official portal confirmation reference" value={confirmationReference} onChange={(event) => setConfirmationReference(event.target.value)} placeholder="Enter only after official portal confirms submission" /></label>
          </div>
        ) : null}
        {selectedWorkflow && ['ENDORSEMENT_PENDING', 'ENDORSEMENT_RECEIVED'].includes(selectedWorkflow.status) ? (
          <div className="uk-submission-record">
            <label><span>Endorsement evidence reference</span><input aria-label="Workflow endorsement reference" value={endorsementReference} onChange={(event) => setEndorsementReference(event.target.value)} placeholder="Enter only when official endorsement is received" /></label>
          </div>
        ) : null}
        {selectedWorkflow ? (
          <div className="uk-application-record" data-uk-workflow-status={selectedWorkflow.status}>
            <p><strong>Current status:</strong> {selectedWorkflow.status} · <strong>Programme:</strong> {selectedWorkflow.programName} · <strong>Updated:</strong> {selectedWorkflow.updatedAt}</p>
            {workflowBlockers.length > 0 ? <p className="fine-print"><strong>Outstanding requirements:</strong> {workflowBlockers.join(' ')}</p> : <p className="fine-print">No outstanding readiness blockers detected for the current status.</p>}
            <p className="fine-print">Next allowed: {getUkWorkflowNextStatuses(selectedWorkflow).join(', ') || 'Terminal state'}</p>
            {selectedWorkflow.auditTrail.map((event, index) => <p key={`${event.at}-${index}`} className="fine-print"><span className="mono-note">{event.at}</span> · {event.from ?? 'START'} → {event.to} · {event.actor} — {event.note} · Evidence: {event.evidence.join('; ')} · Validation: {event.validationResult}{event.approvalRecord ? ` · Approval: ${event.approvalRecord}` : ''}</p>)}
          </div>
        ) : (
          <p className="fine-print">No execution workflow exists yet for {selectedBodyOpportunity?.programName ?? selectedBody}. Initialize to begin at FACT_COLLECTION; no fee is paid and no submission occurs automatically.</p>
        )}
      </section>
    </section>
  );
};
