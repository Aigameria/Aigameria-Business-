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
  calculateUkFinancialSensitivity,
  compareUkFinancialScenarios,
  loadUkFinancialOverrides,
  resetUkScenarioOverrides,
  saveUkFinancialOverrides,
  setUkAssumptionOverride,
  validateUkFinancialModel,
  type UkFinancialOverrides,
  type UkFinancialScenario,
} from '../../data/ukFinancialModel';
import { UK_OPPORTUNITIES, UK_VERIFICATION_DATE } from '../../data/ukOpportunities';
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
import { useUkBackendWorkspace } from './useUkBackendWorkspace';
import { UkCloudWorkspacePanel } from './UkCloudWorkspacePanel';
import { UkCloudDocumentsPanel } from './UkCloudDocumentsPanel';
import { UkCloudEmailPanel } from './UkCloudEmailPanel';
import { UkCloudTasksPanel } from './UkCloudTasksPanel';
import {
  analyzeUkBackendAi,
  analyzeUkBackendFinancialModel,
  approveUkBackendFact,
  approveUkBackendWorkflow,
  assistUkBackendPlanSection,
  createUkBackendWorkflow,
  describeUkBackendError,
  downloadUkBackendFile,
  getUkBackendFinancialModel,
  resetUkBackendFinancialScenario,
  saveUkBackendFact,
  saveUkBackendFinancialAssumptions,
  transitionUkBackendWorkflow,
  updateUkBackendPlanSection,
  uploadUkBackendDocument,
  verifyUkBackendFact,
  type UkBackendFinancialResult,
} from '../../services/ukBackendClient';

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

interface CloudFactActions {
  onSave: (factId: string, value: string, source: string) => Promise<void>;
  onUpload: (factId: string, file: File) => Promise<void>;
  onVerify: (factId: string, note: string) => Promise<void>;
  onApprove: (factId: string) => Promise<void>;
}

const FounderFactRow: React.FC<{
  fact: FounderFact;
  pack: FounderFactPack;
  onChangePack: (next: FounderFactPack, message?: string) => void;
  onError: (message: string) => void;
  cloud?: CloudFactActions;
}> = ({ fact, pack, onChangePack, onError, cloud }) => {
  const [value, setValue] = useState(fact.value);
  const [source, setSource] = useState(fact.source);
  const documents = fact.documentIds
    .map((id) => pack.documents.find((document) => document.id === id))
    .filter(Boolean);

  useEffect(() => {
    setValue(fact.value);
    setSource(fact.source);
  }, [fact.value, fact.source]);

  const handleSave = async () => {
    try {
      if (cloud) {
        await cloud.onSave(fact.id, value, source);
        return;
      }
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
      if (cloud) {
        await cloud.onUpload(fact.id, file);
        return;
      }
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

  const handleVerify = async () => {
    try {
      const docNames = documents.map((doc) => doc?.fileName).filter(Boolean).join(', ') || 'uploaded document';
      const note = `Founder confirms value matches supporting document: ${docNames}`;
      if (cloud) {
        await cloud.onVerify(fact.id, note);
        return;
      }
      const next = verifyFounderFact(pack, fact.id, note, new Date().toISOString());
      onChangePack(next, `Verified ${fact.label} against uploaded document.`);
    } catch (cause) {
      onError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const handleApprove = async () => {
    try {
      if (cloud) {
        await cloud.onApprove(fact.id);
        return;
      }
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
        <button type="button" className="button button-glass" onClick={() => void handleSave()}>Save as user-provided</button>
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
        <button type="button" className="button button-glass" disabled={fact.status !== 'USER_PROVIDED' && fact.status !== 'DOCUMENT_UPLOADED'} onClick={() => void handleVerify()}>Verify with document</button>
        <button type="button" className="button button-warm" disabled={fact.status !== 'VERIFIED'} onClick={() => void handleApprove()}>Approve</button>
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
  const [cloudFinancial, setCloudFinancial] = useState<UkBackendFinancialResult | null>(null);
  const [planSectionNumber, setPlanSectionNumber] = useState(1);
  const [planDraft, setPlanDraft] = useState<{
    summary: string;
    paragraphs: string;
    bullets: string;
    evidenceLabel: 'VERIFIED' | 'PLANNED' | 'CONCEPT' | 'PROJECTED' | 'MISSING';
    evidenceRefs: string;
    missingEvidence: string;
  } | null>(null);
  const [planInstruction, setPlanInstruction] = useState('');
  const [cloudApprovalText, setCloudApprovalText] = useState('');
  const backend = useUkBackendWorkspace();
  const cloudReady = backend.phase === 'READY' && Boolean(backend.workspace);

  useEffect(() => {
    setFactPack(loadFounderFactPack());
    setFinancialOverrides(loadUkFinancialOverrides());
    setWorkflowRecords(loadUkWorkflowRecords());
  }, []);

  useEffect(() => {
    if (backend.phase === 'READY' && backend.workspace) {
      setFactPack(backend.workspace.founderFactPack);
      setFinancialOverrides(backend.workspace.financialOverrides);
      setWorkflowRecords(backend.workspace.workflows);
    }
  }, [backend.phase, backend.workspace]);

  const factProgress = useMemo(() => computeFounderFactProgress(factPack), [factPack]);
  const factIssues = useMemo(() => validateFounderFactPack(factPack), [factPack]);
  const businessPlanSummary = useMemo(() => getUkBusinessPlanSummary(), []);
  const businessPlanIssues = useMemo(() => validateUkBusinessPlan(), []);
  const financialModel = useMemo(
    () => buildUkThreeYearModel(financialScenario, financialOverrides, new Date().toISOString()),
    [financialScenario, financialOverrides]
  );
  const financialIssues = useMemo(() => validateUkFinancialModel(financialModel), [financialModel]);
  const sensitivityRows = useMemo(
    () => calculateUkFinancialSensitivity(financialScenario, financialOverrides),
    [financialScenario, financialOverrides]
  );
  const scenarioComparison = useMemo(
    () => compareUkFinancialScenarios(financialOverrides),
    [financialOverrides]
  );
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
  const displayPlanSections = cloudReady && backend.workspace ? backend.workspace.businessPlan : UK_BUSINESS_PLAN_SECTIONS;
  const displayMissingEvidenceCount = displayPlanSections.reduce((sum, section) => sum + section.missingEvidence.length, 0);
  const financialVersionKey = JSON.stringify(backend.workspace?.financialAssumptionVersions ?? []);
  const serverPlanSection = cloudReady
    ? backend.workspace?.businessPlan.find((section) => section.number === planSectionNumber)
    : undefined;
  const serverPlanVersionKey = serverPlanSection
    ? `${serverPlanSection.number}:${serverPlanSection.version}:${serverPlanSection.updatedAt}`
    : '';
  const cloudWorkflow = cloudReady
    ? backend.workspace?.workflows.find((record) => record.opportunityId === selectedBody)
    : undefined;
  const cloudWorkflowId = cloudWorkflow?.id ?? '';
  const cloudDetail =
    cloudReady && backend.workflowDetail?.record.opportunityId === selectedBody
      ? backend.workflowDetail
      : null;
  const cloudEmailStatus = backend.emailStatus;
  const emailOverviewStatus = cloudReady ? cloudEmailStatus?.status ?? 'UNKNOWN' : emailIntegration.status;
  const emailOverviewSummary = cloudReady
    ? `${cloudEmailStatus?.counts.totalDrafts ?? backend.drafts.length} drafts · ${cloudEmailStatus?.counts.sent ?? 0} accepted · ${cloudEmailStatus?.counts.replies ?? 0} replies`
    : '15 drafts prepared · 0 sent · 0 replies';

  useEffect(() => {
    if (backend.phase !== 'READY') {
      setCloudFinancial(null);
      return;
    }
    let cancelled = false;
    getUkBackendFinancialModel(financialScenario)
      .then((result) => {
        if (!cancelled) setCloudFinancial(result);
      })
      .catch((cause) => {
        if (!cancelled) setError(describeUkBackendError(cause));
      });
    return () => {
      cancelled = true;
    };
  }, [backend.phase, financialScenario, financialVersionKey]);

  useEffect(() => {
    if (!cloudReady || !serverPlanSection) {
      setPlanDraft(null);
      return;
    }
    setPlanDraft({
      summary: serverPlanSection.summary,
      paragraphs: serverPlanSection.paragraphs.join('\n\n'),
      bullets: serverPlanSection.bullets.join('\n'),
      evidenceLabel: serverPlanSection.evidenceLabel,
      evidenceRefs: serverPlanSection.evidenceRefs.join('\n'),
      missingEvidence: serverPlanSection.missingEvidence.join('\n'),
    });
  }, [cloudReady, planSectionNumber, serverPlanVersionKey]);

  useEffect(() => {
    if (cloudReady && cloudWorkflowId) {
      void backend.loadWorkflow(cloudWorkflowId);
    }
  }, [cloudReady, cloudWorkflowId]);

  useEffect(() => {
    const status = cloudDetail?.record.status;
    if (status === 'FOUNDER_REVIEW') {
      setCloudApprovalText(
        'I have reviewed the founder facts, business plan, financial model and endorsement pack and explicitly approve founder review.'
      );
    } else if (status === 'AWAITING_SUBMISSION_APPROVAL') {
      setCloudApprovalText(
        'I explicitly approve preparing the submission. I understand this app does not submit automatically, sign declarations or pay fees.'
      );
    } else {
      setCloudApprovalText('');
    }
    setFounderReviewApproved(false);
    setSubmissionApproved(false);
  }, [cloudDetail?.record.status]);

  const updatePack = (next: FounderFactPack, info?: string) => {
    setError('');
    setFactPack(next);
    saveFounderFactPack(next);
    if (info) setMessage(info);
  };

  const cloudFactActions = cloudReady
    ? {
        onSave: async (factId: string, value: string, source: string) => {
          setError('');
          await backend.perform('Saving founder fact', () => saveUkBackendFact(factId, value, source), {
            successNotice: 'Saved founder fact as USER_PROVIDED on the server.',
          });
        },
        onUpload: async (factId: string, file: File) => {
          setError('');
          await backend.perform('Uploading encrypted document', () => uploadUkBackendDocument(factId, file), {
            successNotice: (result) =>
              `Uploaded ${result.document.fileName}. Extraction: ${result.extraction.status}; fact status: ${result.factStatus}.`,
          });
        },
        onVerify: async (factId: string, note: string) => {
          setError('');
          await backend.perform('Verifying founder fact', () => verifyUkBackendFact(factId, note), {
            successNotice: 'Founder fact VERIFIED on the server; approval is still required.',
          });
        },
        onApprove: async (factId: string) => {
          setError('');
          await backend.perform('Approving founder fact', () => approveUkBackendFact(factId), {
            successNotice: 'Founder fact APPROVED on the server.',
          });
        },
      }
    : undefined;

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

  const handleCloudInitWorkflow = async () => {
    setError('');
    const result = await backend.perform(
      'Initializing server workflow',
      () => createUkBackendWorkflow(selectedBody),
      { successNotice: 'Execution workflow initialized on the server at FACT_COLLECTION. No fee or submission occurred.' }
    );
    if (result) await backend.loadWorkflow(result.record.id);
  };

  const handleCloudApprove = async () => {
    if (!cloudDetail) return;
    const approvalType =
      cloudDetail.record.status === 'FOUNDER_REVIEW'
        ? 'FOUNDER_REVIEW'
        : cloudDetail.record.status === 'AWAITING_SUBMISSION_APPROVAL'
          ? 'SUBMISSION'
          : null;
    if (!approvalType) return;
    const checked = approvalType === 'FOUNDER_REVIEW' ? founderReviewApproved : submissionApproved;
    if (!checked) {
      setError('Tick the explicit approval checkbox before recording the approval.');
      return;
    }
    if (cloudApprovalText.trim().length < 10) {
      setError('Approval record text must be at least 10 characters.');
      return;
    }
    setError('');
    const result = await backend.perform(
      'Recording workflow approval',
      () => approveUkBackendWorkflow(cloudDetail.record.id, approvalType, cloudApprovalText),
      { successNotice: `${approvalType} approval recorded on the server. No email, payment or submission was sent.` }
    );
    if (result) await backend.loadWorkflow(cloudDetail.record.id);
  };

  const handleCloudAdvance = async () => {
    if (!cloudDetail) return;
    const nextStatus = cloudDetail.nextStatuses.find((status) =>
      ['EVIDENCE_COLLECTION', 'ELIGIBILITY_REVIEW', 'BUSINESS_PLAN_READY', 'FINANCIAL_MODEL_READY', 'ENDORSEMENT_PACK_READY', 'FOUNDER_REVIEW', 'AWAITING_SUBMISSION_APPROVAL', 'SUBMISSION_IN_PROGRESS', 'SUBMISSION_CONFIRMED', 'ENDORSEMENT_PENDING', 'ENDORSEMENT_RECEIVED'].includes(status)
    );
    if (!nextStatus) return;
    setError('');
    const evidence = [
      `Founder facts: ${factProgress.approved}/${factProgress.total} approved; ${backend.workspace?.documents.length ?? 0} server documents`,
      `Business plan: ${displayPlanSections.length} sections`,
      `Financial model: ${financialScenario} scenario, ${financialIssues.length} local validation issues`,
      `Endorsement pack: ${selectedBody}`,
    ];
    const result = await backend.perform(
      'Advancing server workflow',
      () =>
        transitionUkBackendWorkflow(cloudDetail.record.id, {
          to: nextStatus,
          evidence,
          officialConfirmationReference:
            nextStatus === 'SUBMISSION_CONFIRMED' ? confirmationReference.trim() : undefined,
          endorsementReference:
            nextStatus === 'ENDORSEMENT_RECEIVED' ? endorsementReference.trim() : undefined,
        }),
      {
        successNotice: (detail) =>
          `Workflow moved to ${detail.record.status}. No portal submission, signature or payment was performed by this app.`,
      }
    );
    if (result) await backend.loadWorkflow(cloudDetail.record.id);
  };

  const handleCloudSaveFinancial = async () => {
    setError('');
    await backend.perform(
      'Saving financial assumptions',
      () => saveUkBackendFinancialAssumptions(financialScenario, financialOverrides[financialScenario] ?? {}),
      { successNotice: () => `Saved and validated ${financialScenario} assumptions on the server.` }
    );
  };

  const handleCloudResetFinancial = async () => {
    setError('');
    await backend.perform(
      'Resetting financial scenario',
      () => resetUkBackendFinancialScenario(financialScenario),
      { successNotice: `Reset ${financialScenario} to preserved model defaults on the server.` }
    );
  };

  const handleCloudAnalyzeFinancial = async () => {
    setError('');
    const result = await backend.perform(
      'Analyzing financial assumptions',
      () => analyzeUkBackendFinancialModel(financialScenario),
      {
        successNotice: (value) =>
          `Financial analysis status: ${String((value as { status?: string })?.status ?? 'unknown')}. Numbers remain deterministic.`,
      }
    );
    if (result && (result as { message?: string }).message) setMessage(String((result as { message?: string }).message));
  };

  const handleCloudSavePlan = async () => {
    if (!planDraft) return;
    setError('');
    const paragraphs = planDraft.paragraphs.split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean);
    const bullets = planDraft.bullets.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
    const evidenceRefs = planDraft.evidenceRefs.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
    const missingEvidence = planDraft.missingEvidence.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
    await backend.perform(
      'Saving business plan section',
      () =>
        updateUkBackendPlanSection(planSectionNumber, {
          summary: planDraft.summary,
          paragraphs,
          bullets,
          evidenceLabel: planDraft.evidenceLabel,
          evidenceRefs,
          missingEvidence,
          note: 'Founder-edited section in server workspace',
        }),
      {
        successNotice: (section) =>
          `Saved section ${section.number} as version ${section.version} on the server.`,
      }
    );
  };

  const handleCloudAssistPlan = async () => {
    setError('');
    try {
      const result = await assistUkBackendPlanSection(planSectionNumber, planInstruction);
      if (result.draft) {
        setPlanDraft({
          summary: result.draft.summary,
          paragraphs: result.draft.paragraphs.join('\n\n'),
          bullets: result.draft.bullets.join('\n'),
          evidenceLabel: (result.draft.evidenceLabel as 'VERIFIED' | 'PLANNED' | 'CONCEPT' | 'PROJECTED' | 'MISSING') ?? 'PLANNED',
          evidenceRefs: result.draft.evidenceRefs.join('\n'),
          missingEvidence: result.draft.missingEvidence.join('\n'),
        });
        setMessage(
          `AI draft loaded for founder review (not saved). ${result.warnings?.join(' ') ?? ''}`
        );
      } else {
        setMessage(result.message ?? 'AI provider is not configured; no AI draft was invented.');
      }
    } catch (cause) {
      setError(describeUkBackendError(cause));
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
      <p className="fine-print">Readiness values are calculated from actual completed requirements only. Founder facts remain UNKNOWN until provided; no email is sent and no application is submitted without explicit founder approval.</p>

      <UkCloudWorkspacePanel backend={backend} />

      {error ? <p className="os-error" role="alert">{error}</p> : null}
      {message ? <p className="os-status" role="status">{message}</p> : null}

      <div className="economic-overview-grid uk-overview-grid">
        <div><span>Founder facts approved</span><strong>{factProgress.approved}/{factProgress.total} · {factProgress.approvedPct}%</strong><small>{factProgress.unknown} unknown · {factProgress.documentCount} documents</small></div>
        <div><span>Founder facts provided</span><strong>{factProgress.providedPct}%</strong><small>{factProgress.userProvided} user-provided · {factProgress.documentUploaded} document-uploaded · {factProgress.verified} verified</small></div>
        <div><span>UK business plan</span><strong>{displayPlanSections.length}/23 sections</strong><small>{displayMissingEvidenceCount} missing-evidence notes · requires founder review</small></div>
        <div><span>Three-year model</span><strong>{financialIssues.length === 0 ? 'Valid' : `${financialIssues.length} issues`}</strong><small>{financialScenario.toUpperCase()} scenario · projections only{cloudReady && cloudFinancial ? ` · server validation ${cloudFinancial.issues.length} issues` : ''}</small></div>
        <div><span>Recommended endorser</span><strong>{comparison.recommendedBodyId}</strong><small>{comparison.rows[0]?.percentage}% weighted fit · editable weights</small></div>
        <div><span>Email provider</span><strong>{emailOverviewStatus}</strong><small>{emailOverviewSummary}</small></div>
      </div>

      <section className="uk-subsection" aria-labelledby="uk-fact-pack-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">P0 · Founder Fact Pack</p><h3 id="uk-fact-pack-heading">Complete missing facts and upload supporting documents</h3></div>
          <span className="mono-note">{factProgress.total} facts · {factProgress.documentCount} documents · {factIssues.length} validation issues</span>
        </div>
        <p className="fine-print">Every fact requires value, source, verification status, supporting document and approval. States: UNKNOWN → USER_PROVIDED → DOCUMENT_UPLOADED → VERIFIED → APPROVED. Verification requires an uploaded document; approval requires verified status. {cloudReady ? 'Changes are persisted to PostgreSQL for this authenticated account; documents are encrypted server-side.' : 'Local prototype mode: documents metadata only; files are not committed.'}</p>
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
              cloud={cloudFactActions}
            />
          ))}
        </div>
        {factIssues.length > 0 ? <p className="fine-print">Fact pack validation: {factIssues.join('; ')}</p> : null}
      </section>

      <UkCloudDocumentsPanel backend={backend} />

      <section className="uk-subsection" aria-labelledby="uk-plan-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">P2 · UK business plan</p><h3 id="uk-plan-heading">23-section AIGAMERIA UK business plan</h3></div>
          <div className="uk-cloud-actions">
            <button type="button" className="button button-warm" onClick={() => downloadText(buildUkBusinessPlanHtml(new Date().toISOString()), 'AIGAMERIA_UK_Business_Plan_2027_2029.html', 'text/html;charset=utf-8')}><Download aria-hidden="true" />Download UK Business Plan (HTML)</button>
            {cloudReady ? (
              <>
                <button type="button" className="button button-glass" disabled={backend.busy} onClick={() => void downloadUkBackendFile('/api/uk/business-plan-export?format=pdf', 'AIGAMERIA_UK_Business_Plan_2027_2029.pdf').catch((cause) => setError(describeUkBackendError(cause)))}><Download aria-hidden="true" />Server PDF</button>
                <button type="button" className="button button-glass" disabled={backend.busy} onClick={() => void downloadUkBackendFile('/api/uk/business-plan-export?format=docx', 'AIGAMERIA_UK_Business_Plan_2027_2029.docx').catch((cause) => setError(describeUkBackendError(cause)))}><Download aria-hidden="true" />Server DOCX</button>
              </>
            ) : null}
          </div>
        </div>
        <p className="fine-print">{businessPlanSummary.status}. Evidence labels and missing evidence remain visible; no patent, user, revenue or market-leadership claim is invented. Validation issues: {businessPlanIssues.length}.{cloudReady ? ` Server plan sections: ${displayPlanSections.length}/23; generation date verified official-source baseline ${UK_VERIFICATION_DATE}.` : ''}</p>
        <details className="uk-plan-details">
          <summary>View 23 section statuses</summary>
          <div className="bp-table-wrap"><table className="bp-table"><thead><tr><th>#</th><th>Section</th><th>Evidence</th><th>Missing evidence</th></tr></thead><tbody>{displayPlanSections.map((section) => <tr key={section.number}><td>{section.number}</td><td>{section.title}</td><td><span className="evidence-badge" data-level={section.evidenceLabel.toLowerCase() === 'missing' ? 'concept' : section.evidenceLabel.toLowerCase()}>{section.evidenceLabel}</span></td><td>{section.missingEvidence.length} item(s)</td></tr>)}</tbody></table></div>
        </details>
        {cloudReady && planDraft ? (
          <details className="uk-plan-details" open>
            <summary>Edit and AI-assist a business plan section (server-persisted version history)</summary>
            <div className="economic-register-filters">
              <label><span>Section</span><select aria-label="Select business plan section to edit" value={planSectionNumber} onChange={(event) => setPlanSectionNumber(Number(event.target.value))}>{displayPlanSections.map((section) => <option key={section.number} value={section.number}>{section.number}. {section.title}</option>)}</select></label>
              <label><span>Evidence label</span><select aria-label="Business plan evidence label" value={planDraft.evidenceLabel} onChange={(event) => setPlanDraft({ ...planDraft, evidenceLabel: event.target.value as typeof planDraft.evidenceLabel })}>{['VERIFIED', 'PLANNED', 'CONCEPT', 'PROJECTED', 'MISSING'].map((label) => <option key={label} value={label}>{label}</option>)}</select></label>
            </div>
            <div className="uk-cloud-plan-editor">
              <label><span>Summary</span><textarea aria-label="Business plan section summary" rows={3} value={planDraft.summary} onChange={(event) => setPlanDraft({ ...planDraft, summary: event.target.value })} /></label>
              <label><span>Paragraphs (separate with a blank line)</span><textarea aria-label="Business plan section paragraphs" rows={8} value={planDraft.paragraphs} onChange={(event) => setPlanDraft({ ...planDraft, paragraphs: event.target.value })} /></label>
              <label><span>Bullets (one per line)</span><textarea aria-label="Business plan section bullets" rows={5} value={planDraft.bullets} onChange={(event) => setPlanDraft({ ...planDraft, bullets: event.target.value })} /></label>
              <label><span>Evidence references (one per line)</span><textarea aria-label="Business plan evidence references" rows={3} value={planDraft.evidenceRefs} onChange={(event) => setPlanDraft({ ...planDraft, evidenceRefs: event.target.value })} /></label>
              <label><span>Missing evidence (one per line)</span><textarea aria-label="Business plan missing evidence" rows={3} value={planDraft.missingEvidence} onChange={(event) => setPlanDraft({ ...planDraft, missingEvidence: event.target.value })} /></label>
              <label><span>AI assistance instruction (draft only, not saved)</span><input aria-label="AI plan section instruction" value={planInstruction} onChange={(event) => setPlanInstruction(event.target.value)} placeholder="e.g. Improve clarity while preserving missing-evidence labels" /></label>
              <div className="uk-fact-actions">
                <button type="button" className="button button-warm" disabled={backend.busy} onClick={() => void handleCloudSavePlan()}>Save section to server</button>
                <button type="button" className="button button-glass" disabled={backend.busy} onClick={() => void handleCloudAssistPlan()}>AI-assist draft (not saved)</button>
                <span className="fine-print">Server version: {serverPlanSection?.version ?? '—'} · edit validation rejects unsupported patent/market-leader/actual-traction claims.</span>
              </div>
            </div>
          </details>
        ) : null}
      </section>

      <section className="uk-subsection" aria-labelledby="uk-finance-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">P2 · Three-year financial model</p><h3 id="uk-finance-heading">2027–2029 editable forecast and scenarios</h3></div>
          <div className="uk-cloud-actions">
            <button type="button" className="button button-warm" onClick={() => downloadText(buildUkFinancialModelHtml(financialScenario, financialOverrides, new Date().toISOString()), `AIGAMERIA_UK_Financial_Model_2027_2029_${financialScenario}.html`, 'text/html;charset=utf-8')}><Download aria-hidden="true" />Download Financial Model (HTML)</button>
            {cloudReady ? (
              <>
                <button type="button" className="button button-glass" disabled={backend.busy} onClick={() => void downloadUkBackendFile(`/api/uk/financial-model-export?scenario=${financialScenario}&format=pdf`, `AIGAMERIA_UK_Financial_Model_2027_2029_${financialScenario}.pdf`).catch((cause) => setError(describeUkBackendError(cause)))}><Download aria-hidden="true" />Server PDF</button>
                <button type="button" className="button button-glass" disabled={backend.busy} onClick={() => void downloadUkBackendFile(`/api/uk/financial-model-export?scenario=${financialScenario}&format=docx`, `AIGAMERIA_UK_Financial_Model_2027_2029_${financialScenario}.docx`).catch((cause) => setError(describeUkBackendError(cause)))}><Download aria-hidden="true" />Server DOCX</button>
              </>
            ) : null}
          </div>
        </div>
        <p className="fine-print">Model derived from the preserved financial model; every assumption is editable and traced to a model source. Forecast only: actual revenue and contracted revenue are not verified; the £250,000 request is proposed and not secured; USD and GBP remain separate. Validation issues: {financialIssues.length}.{cloudReady && cloudFinancial ? ` Server validation: ${cloudFinancial.issues.length} issues.` : ''}</p>
        <div className="economic-register-filters">
          <label><span>Scenario</span><select aria-label="Financial scenario" value={financialScenario} onChange={(event) => setFinancialScenario(event.target.value as UkFinancialScenario)}><option value="best">Best case</option><option value="base">Base case</option><option value="worst">Worst case</option></select></label>
          <button type="button" className="button button-glass" onClick={() => { if (cloudReady) { void handleCloudResetFinancial(); return; } const next = resetUkScenarioOverrides(financialOverrides, financialScenario); setFinancialOverrides(next); saveUkFinancialOverrides(next); }}>Reset scenario assumptions</button>
          {cloudReady ? (
            <>
              <button type="button" className="button button-warm" disabled={backend.busy} onClick={() => void handleCloudSaveFinancial()}>Save assumptions to server</button>
              <button type="button" className="button button-glass" disabled={backend.busy} onClick={() => void handleCloudAnalyzeFinancial()}>AI analyze assumptions</button>
            </>
          ) : null}
        </div>
        <div className="bp-table-wrap"><table className="bp-table"><thead><tr><th>Year</th><th>Recognized revenue</th><th>Gross profit</th><th>Operating expenses</th><th>EBITDA</th><th>Net income</th><th>Ending cash</th><th>Balance sheet total</th></tr></thead><tbody>{financialModel.years.map((year) => <tr key={year.year}><td>{year.year}</td><td>{money(year.recognizedRevenue)}</td><td>{money(year.grossProfit)}</td><td>{money(year.operatingExpenses)}</td><td>{money(year.ebitda)}</td><td>{money(year.netIncome)}</td><td>{money(year.endingCash)}</td><td>{money(year.projectedBalanceSheet.totalAssets)}</td></tr>)}</tbody></table></div>
        <p className="fine-print">Break-even: {financialModel.breakEven.note} 3-year funding need: {money(financialModel.funding.peakCumulativeNegativeFcf3y)}. Proposed GBP request: GBP 250,000 (not secured). Runway at end-2029: {financialModel.runway.runwayMonthsAtEnd2029 === null ? 'cash-flow positive' : `${financialModel.runway.runwayMonthsAtEnd2029.toFixed(1)} months`} (projection using uncommitted model tranches).</p>
        <details className="uk-plan-details">
          <summary>Scenario comparison, sensitivity analysis and explicit assumptions</summary>
          <div className="bp-table-wrap"><table className="bp-table"><thead><tr><th>Scenario</th><th>2029 revenue</th><th>2029 EBITDA</th><th>2029 ending cash</th><th>Funding need</th><th>Projected EBITDA breakeven</th></tr></thead><tbody>{scenarioComparison.map((row) => <tr key={row.scenario}><td>{row.scenario}</td><td>{money(row.year2029Revenue)}</td><td>{money(row.year2029Ebitda)}</td><td>{money(row.year2029EndingCash)}</td><td>{money(row.fundingNeed)}</td><td>{row.projectedEbitdaBreakevenYear ?? 'Not in horizon'}</td></tr>)}</tbody></table></div>
          <div className="bp-table-wrap"><table className="bp-table"><thead><tr><th>Assumption</th><th>Variation</th><th>2029 revenue delta</th><th>2029 EBITDA delta</th><th>2029 cash delta</th><th>Funding need delta</th></tr></thead><tbody>{sensitivityRows.map((row) => <tr key={`${row.assumptionId}-${row.variation}`}><td>{row.label}</td><td>{row.variation}</td><td>{money(row.year2029RevenueDelta)}</td><td>{money(row.year2029EbitdaDelta)}</td><td>{money(row.year2029EndingCashDelta)}</td><td>{money(row.fundingNeedDelta)}</td></tr>)}</tbody></table></div>
          <p className="fine-print">Sensitivity rows are deterministic ±10% recalculations, not predictions. All figures are projections from explicit assumptions; no actual financial performance is claimed.</p>
        </details>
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
          <span className="mono-note">{comparisonIssues.length} validation issues · official sources verified {UK_VERIFICATION_DATE}</span>
        </div>
        <p className="fine-print">{comparison.recommendationRationale} {comparison.disclaimer}</p>
        <p className="fine-print">Official information is dated {UK_VERIFICATION_DATE}. Revalidate official GOV.UK and endorsing-body pages before paying fees or applying; historical availability is not treated as guaranteed current acceptance.</p>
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

      {cloudReady ? (
        <>
          <UkCloudEmailPanel backend={backend} />
          <UkCloudTasksPanel backend={backend} />
        </>
      ) : (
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
      )}

      <section className="uk-subsection" aria-labelledby="uk-workflow-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">P5 · Execution workflow</p><h3 id="uk-workflow-heading">Application state machine and audit trail</h3></div>
          <span className="mono-note">{cloudReady && cloudDetail ? `${cloudDetail.readinessScore}% readiness · ${cloudDetail.readinessLevel}` : `${workflowCompletion.completed}/${workflowCompletion.total} readiness checks · ${workflowCompletion.completedPct}% completed`}</span>
        </div>
        <div className="economic-register-filters">
          <label><span>Execution endorsing body</span><select aria-label="Execution endorsing body" value={selectedBody} onChange={(event) => setSelectedBody(event.target.value as EndorsingBodyId)}>{UK_ENDORSING_BODY_COMPARISONS.map((row) => <option key={row.id} value={row.id}>{row.organizationName}</option>)}</select></label>
          {cloudReady ? (
            !cloudWorkflow ? (
              <button type="button" className="button button-warm" disabled={backend.busy} onClick={() => void handleCloudInitWorkflow()}>Initialize execution workflow</button>
            ) : (
              <button type="button" className="button button-glass" disabled={backend.busy || !cloudDetail} onClick={() => void handleCloudAdvance()}>Advance workflow</button>
            )
          ) : (
            <>
              {!selectedWorkflow ? <button type="button" className="button button-warm" onClick={handleInitWorkflow}>Initialize execution workflow</button> : null}
              {selectedWorkflow ? <button type="button" className="button button-glass" onClick={handleAdvanceWorkflow}>Advance workflow</button> : null}
            </>
          )}
        </div>
        {cloudReady ? (
          cloudDetail ? (
            <>
              {cloudDetail.record.status === 'FOUNDER_REVIEW' || cloudDetail.record.status === 'AWAITING_SUBMISSION_APPROVAL' ? (
                <div className="uk-submission-record">
                  <label className="uk-checkbox-label">
                    <input
                      type="checkbox"
                      checked={cloudDetail.record.status === 'FOUNDER_REVIEW' ? founderReviewApproved : submissionApproved}
                      onChange={(event) =>
                        cloudDetail.record.status === 'FOUNDER_REVIEW'
                          ? setFounderReviewApproved(event.target.checked)
                          : setSubmissionApproved(event.target.checked)
                      }
                    />
                    {cloudDetail.record.status === 'FOUNDER_REVIEW'
                      ? 'I have reviewed the founder facts, business plan, financial model and endorsement pack and explicitly approve founder review.'
                      : 'I explicitly approve preparing the submission; the app does not submit automatically, sign declarations or pay fees.'}
                  </label>
                  <label>
                    <span>Approval record text</span>
                    <textarea aria-label="Server workflow approval text" rows={2} value={cloudApprovalText} onChange={(event) => setCloudApprovalText(event.target.value)} />
                  </label>
                  <button type="button" className="button button-warm" disabled={backend.busy} onClick={() => void handleCloudApprove()}>
                    Record explicit founder approval
                  </button>
                </div>
              ) : null}
              {['SUBMISSION_IN_PROGRESS', 'SUBMISSION_CONFIRMED'].includes(cloudDetail.record.status) ? (
                <div className="uk-submission-record">
                  <label><span>Official portal confirmation / receipt reference</span><input aria-label="Workflow official portal confirmation reference" value={confirmationReference} onChange={(event) => setConfirmationReference(event.target.value)} placeholder="Enter only after official portal confirms submission" /></label>
                </div>
              ) : null}
              {['ENDORSEMENT_PENDING', 'ENDORSEMENT_RECEIVED'].includes(cloudDetail.record.status) ? (
                <div className="uk-submission-record">
                  <label><span>Endorsement evidence reference</span><input aria-label="Workflow endorsement reference" value={endorsementReference} onChange={(event) => setEndorsementReference(event.target.value)} placeholder="Enter only when official endorsement is received" /></label>
                </div>
              ) : null}
              <div className="uk-application-record" data-uk-cloud-workflow-status={cloudDetail.record.status}>
                <p><strong>Current status:</strong> {cloudDetail.record.status} · <strong>Programme:</strong> {cloudDetail.record.programName} · <strong>Updated:</strong> {cloudDetail.record.updatedAt}</p>
                <p className="fine-print"><strong>Server readiness score:</strong> {cloudDetail.readinessScore}% ({cloudDetail.readinessLevel}) · completion {cloudDetail.completion.completed}/{cloudDetail.completion.total} checks</p>
                {cloudDetail.blockers.length > 0 ? <p className="fine-print"><strong>Outstanding requirements:</strong> {cloudDetail.blockers.join(' ')}</p> : <p className="fine-print">No outstanding server readiness blockers detected for the current status.</p>}
                <p className="fine-print">Next allowed: {cloudDetail.nextStatuses.join(', ') || 'Terminal state'}</p>
                {cloudDetail.approvals.length > 0 ? <p className="fine-print"><strong>Recorded approvals:</strong> {cloudDetail.approvals.map((approval) => `${approval.approvalType} at ${approval.createdAt}`).join(' · ')}</p> : <p className="fine-print">No explicit founder approvals recorded yet.</p>}
                {cloudDetail.record.auditTrail.map((event, index) => <p key={`${event.at}-${index}`} className="fine-print"><span className="mono-note">{event.at}</span> · {event.from ?? 'START'} → {event.to} · {event.actor} — {event.note} · Evidence: {event.evidence.join('; ')} · Validation: {event.validationResult}{event.approvalRecord ? ` · Approval: ${event.approvalRecord}` : ''}</p>)}
              </div>
            </>
          ) : cloudWorkflow ? (
            <p className="fine-print">Loading server workflow detail for {cloudWorkflow.programName}…</p>
          ) : (
            <p className="fine-print">No server execution workflow exists yet for {selectedBodyOpportunity?.programName ?? selectedBody}. Initialize to begin at FACT_COLLECTION; no fee is paid and no submission occurs automatically.</p>
          )
        ) : selectedWorkflow && ['FOUNDER_REVIEW'].includes(selectedWorkflow.status) ? (
          <div className="uk-submission-record">
            <label className="uk-checkbox-label"><input type="checkbox" checked={founderReviewApproved} onChange={(event) => setFounderReviewApproved(event.target.checked)} /> I have reviewed the founder facts, business plan, financial model and endorsement pack and approve founder review.</label>
          </div>
        ) : selectedWorkflow && ['AWAITING_SUBMISSION_APPROVAL', 'SUBMISSION_IN_PROGRESS'].includes(selectedWorkflow.status) ? (
          <div className="uk-submission-record">
            <label className="uk-checkbox-label"><input type="checkbox" checked={submissionApproved} onChange={(event) => setSubmissionApproved(event.target.checked)} /> I explicitly approve opening the official portal and submitting the prepared application myself; the app does not submit automatically.</label>
          </div>
        ) : null}
        {!cloudReady && selectedWorkflow && ['SUBMISSION_IN_PROGRESS', 'SUBMISSION_CONFIRMED'].includes(selectedWorkflow.status) ? (
          <div className="uk-submission-record">
            <label><span>Official portal confirmation / receipt reference</span><input aria-label="Workflow official portal confirmation reference" value={confirmationReference} onChange={(event) => setConfirmationReference(event.target.value)} placeholder="Enter only after official portal confirms submission" /></label>
          </div>
        ) : null}
        {!cloudReady && selectedWorkflow && ['ENDORSEMENT_PENDING', 'ENDORSEMENT_RECEIVED'].includes(selectedWorkflow.status) ? (
          <div className="uk-submission-record">
            <label><span>Endorsement evidence reference</span><input aria-label="Workflow endorsement reference" value={endorsementReference} onChange={(event) => setEndorsementReference(event.target.value)} placeholder="Enter only when official endorsement is received" /></label>
          </div>
        ) : null}
        {!cloudReady ? (
          selectedWorkflow ? (
            <div className="uk-application-record" data-uk-workflow-status={selectedWorkflow.status}>
              <p><strong>Current status:</strong> {selectedWorkflow.status} · <strong>Programme:</strong> {selectedWorkflow.programName} · <strong>Updated:</strong> {selectedWorkflow.updatedAt}</p>
              {workflowBlockers.length > 0 ? <p className="fine-print"><strong>Outstanding requirements:</strong> {workflowBlockers.join(' ')}</p> : <p className="fine-print">No outstanding readiness blockers detected for the current status.</p>}
              <p className="fine-print">Next allowed: {getUkWorkflowNextStatuses(selectedWorkflow).join(', ') || 'Terminal state'}</p>
              {selectedWorkflow.auditTrail.map((event, index) => <p key={`${event.at}-${index}`} className="fine-print"><span className="mono-note">{event.at}</span> · {event.from ?? 'START'} → {event.to} · {event.actor} — {event.note} · Evidence: {event.evidence.join('; ')} · Validation: {event.validationResult}{event.approvalRecord ? ` · Approval: ${event.approvalRecord}` : ''}</p>)}
            </div>
          ) : (
            <p className="fine-print">No execution workflow exists yet for {selectedBodyOpportunity?.programName ?? selectedBody}. Initialize to begin at FACT_COLLECTION; no fee is paid and no submission occurs automatically.</p>
          )
        ) : null}
      </section>
    </section>
  );
};
