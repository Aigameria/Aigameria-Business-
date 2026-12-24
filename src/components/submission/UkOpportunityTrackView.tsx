import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Download, Mail } from 'lucide-react';
import {
  UK_EMAIL_INTEGRATION_REQUIREMENTS,
  UK_LEGACY_ENDORSING_BODIES,
  UK_MILESTONE3_BASELINE,
  UK_MISSING_DOCUMENT_CHECKLIST,
  UK_OPPORTUNITIES,
  UK_VERIFICATION_DATE,
  assessUkOpportunity,
  buildUkOpportunityReportMarkdown,
  buildUkOutreachDraft,
  getUkOpportunitySummary,
  type UkEligibilityStatus,
  type UkOpportunity,
  type UkOpportunityCategory,
} from '../../data/ukOpportunities';
import {
  UK_APPLICATION_PIPELINE_STATUSES,
  loadUkApplicationRecords,
  prepareUkApplication,
  recordUkPortalSubmission,
  requestUkSubmissionApproval,
  upsertUkApplicationRecord,
  validateUkApplicationRecord,
  type UkApplicationRecord,
} from '../../services/ukApplicationPreparation';
import { UkFounderExecutionDashboard } from './UkFounderExecutionDashboard';

interface UkOpportunityTrackViewProps {
  onBack: () => void;
}

const eligibilityTone = (status: UkEligibilityStatus): string => {
  switch (status) {
    case 'Eligible':
      return 'verified';
    case 'Potentially Eligible':
      return 'projected';
    case 'Not Eligible':
      return 'missing';
    case 'Insufficient Information':
      return 'planned';
  }
};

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

const listBlock = (items: string[]): string =>
  items.map((item) => `• ${item}`).join('\n');

const OpportunityDetail: React.FC<{ opportunity: UkOpportunity; onCopyEmail: (draft: ReturnType<typeof buildUkOutreachDraft>) => void }> = ({
  opportunity,
  onCopyEmail,
}) => {
  const assessment = assessUkOpportunity(opportunity);
  const draft = buildUkOutreachDraft(opportunity);
  return (
    <details
      className="uk-opportunity-card"
      data-uk-opportunity={opportunity.id}
      data-uk-category={opportunity.category}
      data-uk-eligibility={assessment.eligibility}
    >
      <summary>
        <span className="uk-opportunity-title">
          <span className="mono-note">{opportunity.priority} priority</span>
          <strong>{opportunity.programName}</strong>
          <span>{opportunity.organizationName}</span>
        </span>
        <span className="uk-opportunity-badges">
          <span className="mono-note">{opportunity.category}</span>
          <span className="evidence-badge" data-level={eligibilityTone(assessment.eligibility)}>
            {assessment.eligibility}
          </span>
        </span>
      </summary>
      <div className="uk-opportunity-body">
        <div className="uk-meta-grid">
          <div><span>Official website</span><a href={opportunity.officialWebsite} target="_blank" rel="noreferrer">{opportunity.officialWebsite}</a></div>
          <div><span>Application portal</span><a href={opportunity.applicationPortal} target="_blank" rel="noreferrer">{opportunity.applicationPortal}</a></div>
          <div><span>Official contact email</span>{opportunity.officialContactEmail ? <a href={`mailto:${opportunity.officialContactEmail}`}>{opportunity.officialContactEmail}</a> : <strong>Not published — verify</strong>}<small><a href={opportunity.officialContactUrl} target="_blank" rel="noreferrer">Official contact page</a>{opportunity.officialContactPhone ? ` · ${opportunity.officialContactPhone}` : ''}</small></div>
          <div><span>Last verified</span><strong>{opportunity.lastVerificationDate}</strong><small>Verification baseline: {UK_VERIFICATION_DATE}</small></div>
          <div><span>Current application status</span><strong>{opportunity.currentApplicationStatus}</strong><small>Deadlines: {opportunity.applicationDeadlines}</small></div>
          <div><span>Expected response</span><strong>{opportunity.expectedResponseTimes}</strong><small>Fees: {opportunity.applicationFees.join(' ')}</small></div>
        </div>

        <div className="uk-section-block">
          <h3>Immigration pathway &amp; endorsement authority</h3>
          <p><strong>Pathway:</strong> {opportunity.immigrationPathway}</p>
          <p><strong>Endorsement authority:</strong> {opportunity.endorsementAuthority}</p>
          <p><strong>Equity requirements:</strong> {opportunity.equityRequirements}</p>
          <p><strong>Funding opportunities:</strong> {opportunity.fundingOpportunities}</p>
        </div>

        <div className="uk-grid-2">
          <div><h3>Eligibility requirements</h3>{listBlock(opportunity.eligibilityRequirements).split('\n').map((line) => <p key={line}>{line}</p>)}</div>
          <div><h3>Accepted startup stages</h3>{listBlock(opportunity.acceptedStartupStages).split('\n').map((line) => <p key={line}>{line}</p>)}</div>
          <div><h3>Required documents</h3>{listBlock(opportunity.requiredDocuments).split('\n').map((line) => <p key={line}>{line}</p>)}</div>
          <div><h3>Application fees</h3>{opportunity.applicationFees.map((fee) => <p key={fee}>{fee}</p>)}</div>
          <div><h3>Missing fields / verification warnings</h3>{opportunity.missingFields.map((field) => <p key={field}>{field}</p>)}</div>
          <div><h3>Verification notes</h3><p>{opportunity.verificationNotes}</p><h3>Official source URLs</h3>{opportunity.officialSourceUrls.map((url) => <p key={url}><a href={url} target="_blank" rel="noreferrer">{url}</a></p>)}</div>
        </div>

        <div className="uk-assessment-block" data-uk-assessment={opportunity.id}>
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">AIGAMERIA eligibility assessment</p>
              <h3>{assessment.eligibility}</h3>
            </div>
            <span className="evidence-badge" data-level={eligibilityTone(assessment.eligibility)}>{assessment.eligibility}</span>
          </div>
          <p><strong>Rationale:</strong> {assessment.rationale}</p>
          <div className="uk-grid-2">
            <div><h4>Missing documents</h4>{assessment.missingDocuments.map((item) => <p key={item}>• {item}</p>)}</div>
            <div><h4>Required business changes</h4>{assessment.requiredBusinessChanges.map((item) => <p key={item}>• {item}</p>)}</div>
            <div><h4>Financial requirements</h4>{assessment.financialRequirements.map((item) => <p key={item}>• {item}</p>)}</div>
            <div><h4>Innovation requirements</h4>{assessment.innovationRequirements.map((item) => <p key={item}>• {item}</p>)}</div>
            <div><h4>Founder requirements</h4>{assessment.founderRequirements.map((item) => <p key={item}>• {item}</p>)}</div>
            <div><h4>Endorsement requirements</h4>{assessment.endorsementRequirements.map((item) => <p key={item}>• {item}</p>)}</div>
            <div><h4>Evidence available from Milestone 3</h4>{assessment.evidenceAvailable.map((item) => <p key={item}>• {item}</p>)}</div>
            <div><h4>Evidence still missing</h4>{assessment.evidenceMissing.map((item) => <p key={item}>• {item}</p>)}</div>
          </div>
          <p><strong>Estimated application cost:</strong> {assessment.estimatedApplicationCost}</p>
          <p><strong>Next action:</strong> {assessment.nextAction}</p>
        </div>

        {opportunity.category !== 'Closed pathway' ? (
          <div className="uk-email-draft" data-uk-email-draft={opportunity.id}>
            <div className="section-heading-row">
              <div>
                <p className="eyebrow">Personalized outreach email</p>
                <h3>EMAIL_PREPARED — not sent</h3>
              </div>
              <button type="button" className="button button-glass" onClick={() => onCopyEmail(draft)}>
                <Mail aria-hidden="true" />
                Copy draft
              </button>
            </div>
            <p className="fine-print"><strong>Channel:</strong> {draft.channel} · <strong>Status:</strong> {draft.status} · <strong>Sent:</strong> No (requires founder approval and connected email provider)</p>
            <p className="fine-print"><strong>Recipient verified:</strong> {draft.recipientVerified ? 'Yes — official source' : 'No — verify via official contact form'} · <strong>Attachments referenced:</strong> {draft.attachments.length} · <strong>Follow-up:</strong> {draft.followUpSchedule}</p>
            <p><strong>Subject:</strong> {draft.subject}</p>
            <pre className="uk-email-body">{draft.body}</pre>
            <p className="fine-print">{draft.safetyNote}</p>
          </div>
        ) : (
          <p className="fine-print">Closed route — retained for reference; no outreach email is prepared because it is not currently available to new applicants.</p>
        )}
      </div>
    </details>
  );
};

export const UkOpportunityTrackView: React.FC<UkOpportunityTrackViewProps> = ({
  onBack,
}) => {
  const summary = useMemo(() => getUkOpportunitySummary(), []);
  const [categoryFilter, setCategoryFilter] = useState<'All' | UkOpportunityCategory>('All');
  const [eligibilityFilter, setEligibilityFilter] = useState<'All' | UkEligibilityStatus>('All');
  const activeOpportunities = useMemo(
    () => UK_OPPORTUNITIES.filter((item) => item.category !== 'Closed pathway'),
    []
  );
  const [selectedOpportunityId, setSelectedOpportunityId] = useState(
    'uk-innovator-founder-visa'
  );
  const [records, setRecords] = useState<UkApplicationRecord[]>([]);
  const [confirmationNumber, setConfirmationNumber] = useState('');
  const [submissionApproved, setSubmissionApproved] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setRecords(loadUkApplicationRecords());
  }, []);

  const categories = useMemo(
    () => ['All' as const, ...Array.from(new Set(UK_OPPORTUNITIES.map((item) => item.category)))],
    []
  );
  const eligibilityOptions: UkEligibilityStatus[] = [
    'Eligible',
    'Potentially Eligible',
    'Not Eligible',
    'Insufficient Information',
  ];

  const filteredOpportunities = useMemo(
    () =>
      UK_OPPORTUNITIES.filter((opportunity) => {
        if (categoryFilter !== 'All' && opportunity.category !== categoryFilter) return false;
        if (eligibilityFilter !== 'All') {
          return assessUkOpportunity(opportunity).eligibility === eligibilityFilter;
        }
        return true;
      }),
    [categoryFilter, eligibilityFilter]
  );

  const selectedOpportunity =
    activeOpportunities.find((item) => item.id === selectedOpportunityId) ??
    activeOpportunities[0];
  const selectedAssessment = selectedOpportunity
    ? assessUkOpportunity(selectedOpportunity)
    : null;
  const selectedRecord = records.find(
    (record) => record.opportunityId === selectedOpportunity?.id
  );
  const recordIssues = selectedRecord ? validateUkApplicationRecord(selectedRecord) : [];

  const handlePrepare = () => {
    if (!selectedOpportunity) return;
    setError('');
    try {
      const record = prepareUkApplication(
        selectedOpportunity.id,
        new Date().toISOString(),
        'Local user'
      );
      const next = upsertUkApplicationRecord(record);
      setRecords(next);
      setMessage(
        `Prepared application pack for ${selectedOpportunity.programName}. Status APPLICATION_PREPARED — nothing submitted.`
      );
      setConfirmationNumber('');
      setSubmissionApproved(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const handleRequestApproval = () => {
    if (!selectedRecord) return;
    setError('');
    try {
      const updated = requestUkSubmissionApproval(
        selectedRecord,
        new Date().toISOString(),
        'Local user'
      );
      const next = upsertUkApplicationRecord(updated);
      setRecords(next);
      setMessage(
        `Status AWAITING_SUBMISSION_APPROVAL for ${selectedRecord.programName}. Submit manually through the official portal only after founder approval.`
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const handleRecordSubmission = () => {
    if (!selectedRecord) return;
    setError('');
    try {
      const updated = recordUkPortalSubmission(
        selectedRecord,
        confirmationNumber,
        submissionApproved,
        new Date().toISOString(),
        'Founder'
      );
      const next = upsertUkApplicationRecord(updated);
      setRecords(next);
      setMessage(
        `Official portal confirmation recorded for ${selectedRecord.programName}. Status SUBMITTED (recorded by founder; not automated).`
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const copyDraft = async (draft: ReturnType<typeof buildUkOutreachDraft>) => {
    setError('');
    try {
      await navigator.clipboard.writeText(`To: ${draft.to}\nSubject: ${draft.subject}\n\n${draft.body}`);
      setMessage(`Copied prepared outreach draft for ${draft.opportunityId}. Nothing sent.`);
    } catch {
      setMessage('Clipboard unavailable; select and copy the email draft manually. Nothing sent.');
    }
  };

  const handleDownloadReport = () => {
    const stamp = UK_VERIFICATION_DATE;
    downloadText(
      buildUkOpportunityReportMarkdown(new Date().toISOString()),
      `AIGAMERIA_UK_Opportunity_and_Eligibility_Report_${stamp}.md`,
      'text/markdown;charset=utf-8'
    );
    setMessage('UK opportunity and eligibility report downloaded.');
  };

  return (
    <div className="research-shell uk-track-shell">
      <header className="research-hero">
        <div className="research-hero-main">
          <button type="button" className="text-link back-link" onClick={onBack}>
            <ArrowLeft aria-hidden="true" />
            Back to 48-chapter plan
          </button>
          <p className="eyebrow">Milestone 4 · UK priority track · Verified {UK_VERIFICATION_DATE}</p>
          <h1>UK Startup Visa &amp; Innovator Founder opportunity track.</h1>
          <p className="research-lede">
            Verified UK founder pathways, all four active GOV.UK-listed Innovator Founder endorsing bodies,
            government, university, accelerator and games-support organisations, assessed against the approved
            Milestone 3 dossier. Emails are prepared but not sent; applications are prepared but not submitted.
          </p>
          <div className="research-meta">
            <span><strong>{summary.totalDiscovered}</strong> opportunities discovered</span>
            <span><strong>{summary.qualified}</strong> potentially eligible</span>
            <span><strong>{summary.activeEndorsingBodies}</strong> active endorsers</span>
            <span><strong>{summary.emailDraftsPrepared}</strong> emails prepared · <strong>0</strong> sent</span>
          </div>
        </div>
        <div className="research-hero-actions">
          <button type="button" className="button button-warm" onClick={handleDownloadReport}>
            <Download aria-hidden="true" />
            Download UK Report
          </button>
        </div>
      </header>

      <div className="uk-notice glass-panel">
        <p><strong>Execution status:</strong> Milestone 3 baseline {UK_MILESTONE3_BASELINE} preserved and used as evidence. No email has been sent, no account has been created and no application has been submitted. Outreach emails are personalized drafts awaiting explicit approval and a connected email provider. Application records are local preparation records only; SUBMITTED is recorded only after the founder enters an official portal confirmation number.</p>
      </div>

      {error ? <p className="os-error" role="alert">{error}</p> : null}
      {message ? <p className="os-status" role="status">{message}</p> : null}

      <UkFounderExecutionDashboard />

      <section className="glass-panel uk-summary-panel" aria-labelledby="uk-summary-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">UK priority-track overview</p><h2 id="uk-summary-heading">Discovery, qualification and outreach counts</h2></div>
          <span className="mono-note">Official sources verified {UK_VERIFICATION_DATE}</span>
        </div>
        <div className="economic-overview-grid uk-overview-grid">
          <div><span>Opportunities discovered</span><strong>{summary.totalDiscovered}</strong><small>{summary.activeOpportunities} active · {summary.closedRoutes} closed route explicitly excluded</small></div>
          <div><span>Active endorsing bodies</span><strong>{summary.activeEndorsingBodies}</strong><small>UKES · Innovator International · Envestors · GEP (Innovator Founder only)</small></div>
          <div><span>Potentially eligible</span><strong>{summary.qualified}</strong><small>No fully Eligible claim without endorsement/evidence</small></div>
          <div><span>Insufficient / not eligible</span><strong>{summary.insufficientInformation} / {summary.notEligible}</strong><small>Missing founder facts, traction, revenue, IP or closed route</small></div>
          <div><span>Emails prepared</span><strong>{summary.emailDraftsPrepared}</strong><small>{summary.emailsActuallySent} actually sent · {summary.repliesReceived} replies · provider not connected</small></div>
          <div><span>Applications prepared</span><strong>{records.length}</strong><small>{records.filter((r) => r.status === 'SUBMITTED').length} submitted · {records.filter((r) => r.status === 'AWAITING_SUBMISSION_APPROVAL').length} awaiting approval</small></div>
        </div>
        <p className="fine-print">Legacy endorsing bodies listed by GOV.UK: {summary.legacyEndorsingBodies} — existing endorsees only; not accepting new initial applications. Verified official contact emails: {summary.verifiedContactEmailCount}; missing official contact emails: {summary.missingContactEmailCount}. Validation issues: {summary.validationIssues.length}.</p>
      </section>

      <section className="glass-panel uk-section-panel" aria-labelledby="uk-pathways-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">Active UK immigration pathways</p><h2 id="uk-pathways-heading">Founder and alternative routes</h2></div>
          <span className="mono-note">Start-up visa is closed</span>
        </div>
        <div className="bp-table-wrap">
          <table className="bp-table uk-pathway-table">
            <thead><tr><th>Route</th><th>Status</th><th>Eligibility</th><th>Estimated cost / fee</th><th>Official source</th></tr></thead>
            <tbody>
              {UK_OPPORTUNITIES.filter((item) => item.category === 'Founder visa pathway' || item.category === 'Alternative immigration pathway' || item.category === 'Closed pathway').map((opportunity) => {
                const assessment = assessUkOpportunity(opportunity);
                return (
                  <tr key={opportunity.id} data-uk-pathway={opportunity.id}>
                    <td><strong>{opportunity.programName}</strong><br /><span className="mono-note">{opportunity.immigrationPathway}</span></td>
                    <td>{opportunity.currentApplicationStatus}</td>
                    <td><span className="evidence-badge" data-level={eligibilityTone(assessment.eligibility)}>{assessment.eligibility}</span></td>
                    <td>{assessment.estimatedApplicationCost}</td>
                    <td><a href={opportunity.officialSourceUrls[0]} target="_blank" rel="noreferrer">{opportunity.officialSourceUrls[0]}</a></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="glass-panel uk-section-panel" aria-labelledby="uk-database-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">Verified UK opportunity database</p><h2 id="uk-database-heading">Endorsing bodies, incubators, accelerators and support programmes</h2></div>
          <span className="mono-note">Showing {filteredOpportunities.length} of {UK_OPPORTUNITIES.length}</span>
        </div>
        <div className="economic-register-filters">
          <label><span>Category</span><select aria-label="Filter UK opportunities by category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value as 'All' | UkOpportunityCategory)}><option value="All">All categories</option>{categories.filter((item): item is UkOpportunityCategory => item !== 'All').map((category) => <option key={category} value={category}>{category}</option>)}</select></label>
          <label><span>Eligibility</span><select aria-label="Filter UK opportunities by eligibility" value={eligibilityFilter} onChange={(event) => setEligibilityFilter(event.target.value as 'All' | UkEligibilityStatus)}><option value="All">All eligibility outcomes</option>{eligibilityOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>
        </div>
        <div className="uk-opportunity-list">
          {filteredOpportunities.map((opportunity) => (
            <OpportunityDetail key={opportunity.id} opportunity={opportunity} onCopyEmail={(draft) => void copyDraft(draft)} />
          ))}
        </div>
      </section>

      <section className="glass-panel uk-section-panel" aria-labelledby="uk-missing-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">Missing-document checklist</p><h2 id="uk-missing-heading">What AIGAMERIA must supply before any UK application or outreach becomes evidence-backed</h2></div>
          <span className="mono-note">{UK_MISSING_DOCUMENT_CHECKLIST.length} missing items</span>
        </div>
        <ul className="uk-checklist">
          {UK_MISSING_DOCUMENT_CHECKLIST.map((item) => (
            <li key={item.id} data-uk-missing-item={item.id}>
              <input type="checkbox" readOnly checked={false} aria-label={`${item.id} missing`} />
              <div><strong>{item.id} · {item.requirement}</strong><span>{item.appliesTo} — {item.evidenceNeeded}</span></div>
            </li>
          ))}
        </ul>
      </section>

      <section className="glass-panel uk-section-panel" aria-labelledby="uk-application-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">Application preparation workflow</p><h2 id="uk-application-heading">Prepare, validate and approve a UK application pack</h2></div>
          <span className="mono-note">No automatic submission</span>
        </div>
        <p className="notice">This workflow maps the approved Milestone 3 dossier to the selected opportunity, prepares answers only from dossier facts, lists missing founder facts and documents, and validates the pack. It does not open or submit the official portal, sign declarations or invent personal data. Recording SUBMITTED requires the founder to confirm the official portal confirmation number explicitly.</p>
        <div className="uk-application-controls">
          <label><span>Opportunity</span><select aria-label="Select opportunity for application preparation" value={selectedOpportunityId} onChange={(event) => { setSelectedOpportunityId(event.target.value); setError(''); setMessage(''); }}>{activeOpportunities.map((opportunity) => <option key={opportunity.id} value={opportunity.id}>{opportunity.organizationName} — {opportunity.programName}</option>)}</select></label>
          <button type="button" className="button button-warm" onClick={handlePrepare}>Prepare application pack</button>
        </div>
        {selectedOpportunity && selectedAssessment ? (
          <div className="uk-application-summary">
            <p><strong>Selected:</strong> {selectedOpportunity.programName} · <strong>Official portal:</strong> <a href={selectedOpportunity.applicationPortal} target="_blank" rel="noreferrer">{selectedOpportunity.applicationPortal}</a> · <strong>Assessment:</strong> {selectedAssessment.eligibility}</p>
            <p className="fine-print">Status flow: {UK_APPLICATION_PIPELINE_STATUSES.join(' → ')}</p>
          </div>
        ) : null}
        {selectedRecord ? (
          <div className="uk-application-record" data-uk-application-status={selectedRecord.status}>
            <div className="section-heading-row">
              <div><p className="eyebrow">Prepared record</p><h3>{selectedRecord.status}</h3></div>
              <span className="evidence-badge" data-level={selectedRecord.status === 'SUBMITTED' ? 'verified' : 'projected'}>{selectedRecord.status}</span>
            </div>
            <p className="fine-print">{selectedRecord.disclaimer}</p>
            <p><strong>Prepared at:</strong> {selectedRecord.preparedAt} · <strong>Mapped Milestone 3 documents:</strong> {selectedRecord.mappedDocuments.length} · <strong>Missing documents:</strong> {selectedRecord.missingDocuments.length} · <strong>Missing founder facts:</strong> {selectedRecord.missingFacts.length}</p>
            <div className="uk-grid-2">
              <div><h4>Prepared answers (traceable)</h4>{selectedRecord.preparedAnswers.map((answer) => <p key={answer.field}><strong>{answer.field}:</strong> {answer.value}<br /><span className="mono-note">Source: {answer.source}</span></p>)}</div>
              <div><h4>Missing founder facts</h4>{selectedRecord.missingFacts.map((fact) => <p key={fact}>• {fact}</p>)}</div>
              <div><h4>Mapped Milestone 3 documents</h4>{selectedRecord.mappedDocuments.map((doc) => <p key={doc.artifactId}>• {doc.label} — <span className="mono-note">{doc.status}</span></p>)}</div>
              <div><h4>Validation issues</h4>{recordIssues.length === 0 ? <p>No structural validation issues; missing documents/facts remain listed.</p> : recordIssues.slice(0, 12).map((issue) => <p key={issue}>• {issue}</p>)}</div>
            </div>
            <div className="uk-application-actions">
              {selectedRecord.status === 'APPLICATION_PREPARED' ? (
                <button type="button" className="button button-glass" onClick={handleRequestApproval}>Request submission approval</button>
              ) : null}
              {selectedRecord.status === 'AWAITING_SUBMISSION_APPROVAL' ? (
                <div className="uk-submission-record">
                  <label><span>Official portal confirmation number</span><input aria-label="Official portal confirmation number" value={confirmationNumber} onChange={(event) => setConfirmationNumber(event.target.value)} placeholder="Only enter after the official portal confirms submission" /></label>
                  <label className="uk-checkbox-label"><input type="checkbox" checked={submissionApproved} onChange={(event) => setSubmissionApproved(event.target.checked)} /> I confirm the official portal confirmed submission and I explicitly approve recording it.</label>
                  <button type="button" className="button button-warm" onClick={handleRecordSubmission}>Record portal submission</button>
                </div>
              ) : null}
              <p className="fine-print">No application has been submitted by this workflow. The founder must open the official portal and submit manually; record SUBMITTED only with a real portal confirmation number.</p>
            </div>
            <div className="uk-audit-trail">
              <h4>Audit trail</h4>
              {selectedRecord.auditTrail.map((event, index) => <p key={`${event.at}-${index}`}><span className="mono-note">{event.at}</span> · <strong>{event.event}</strong> · {event.actor} — {event.note}</p>)}
            </div>
          </div>
        ) : (
          <p className="fine-print">No application pack prepared yet for {selectedOpportunity?.programName}. Use “Prepare application pack”.</p>
        )}
      </section>

      <section className="glass-panel uk-section-panel" aria-labelledby="uk-email-integration-heading">
        <div className="section-heading-row">
          <div><p className="eyebrow">Email integration required for sending and tracking</p><h2 id="uk-email-integration-heading">Provider status: not connected — 0 emails sent</h2></div>
          <span className="mono-note">No credentials in client code</span>
        </div>
        <ul className="uk-requirement-list">
          {UK_EMAIL_INTEGRATION_REQUIREMENTS.map((requirement) => (
            <li key={requirement.id} data-uk-email-integration={requirement.id}>
              <strong>{requirement.id} · {requirement.requirement}</strong>
              <span>{requirement.why}</span>
              <em>{requirement.currentStatus}</em>
            </li>
          ))}
        </ul>
        <p className="fine-print">Prepared drafts are available in each opportunity card and can be copied manually. No email has been sent from this workspace; sending requires an approved provider integration and explicit founder approval.</p>
      </section>

      <section className="glass-panel uk-section-panel" aria-labelledby="uk-legacy-heading">
        <details>
          <summary className="uk-legacy-summary"><strong>Legacy UK endorsing bodies ({UK_LEGACY_ENDORSING_BODIES.length}) — existing endorsees only</strong><span className="mono-note">GOV.UK list updated 7 August 2026</span></summary>
          <p className="fine-print">GOV.UK states these organisations no longer accept new Start-up/Innovator applications but are authorised to continue maintaining existing endorsed migrants. Do not approach them unless an existing endorsee. They are not counted as active new-application endorsers.</p>
          <div className="bp-table-wrap">
            <table className="bp-table"><thead><tr><th>Legacy endorsing body</th><th>Status</th><th>Official source</th></tr></thead><tbody>{UK_LEGACY_ENDORSING_BODIES.map((item) => <tr key={item.id}><td>{item.name}</td><td>{item.status}</td><td><a href={item.sourceUrl} target="_blank" rel="noreferrer">GOV.UK list</a></td></tr>)}</tbody></table>
          </div>
        </details>
      </section>
    </div>
  );
};
