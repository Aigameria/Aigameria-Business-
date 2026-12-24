import React, { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Send } from 'lucide-react';
import type { UkBackendHook } from './useUkBackendWorkspace';
import { ukBackendEmailOAuthStartUrl } from '../../services/ukBackendClient';

interface CloudDraftCardProps {
  draft: UkBackendHook['drafts'][number];
  backend: UkBackendHook;
  connectedAccounts: number;
}

const CloudDraftCard: React.FC<CloudDraftCardProps> = ({ draft, backend, connectedAccounts }) => {
  const [subject, setSubject] = useState(draft.subject);
  const [body, setBody] = useState(draft.body ?? '');
  const [approvalChecked, setApprovalChecked] = useState(false);
  const [approvalText, setApprovalText] = useState(
    'I have reviewed this recipient, subject and email body and explicitly approve sending this draft.'
  );

  useEffect(() => {
    setSubject(draft.subject);
    setBody(draft.body ?? '');
  }, [draft.subject, draft.body]);

  const editable = ['DRAFT', 'APPROVED', 'FAILED'].includes(draft.status);
  const changed = subject !== draft.subject || (draft.body !== undefined && body !== draft.body);
  const canSend = draft.status === 'APPROVED' || draft.status === 'FAILED';

  return (
    <article className="uk-cloud-draft" data-uk-email-draft-row={draft.opportunityId} data-uk-draft-status={draft.status}>
      <div className="uk-cloud-doc-head">
        <div>
          <strong>{draft.opportunityId}</strong>
          <span className="mono-note">
            {draft.toEmail || 'No verified official email — use contact form'} · {draft.status}
            {draft.provider ? ` · ${draft.provider}` : ''}
          </span>
        </div>
        <span
          className="evidence-badge"
          data-level={
            draft.status === 'SENT'
              ? 'verified'
              : draft.status === 'FAILED'
                ? 'missing'
                : draft.status === 'APPROVED'
                  ? 'actual'
                  : 'projected'
          }
        >
          {draft.status}
        </span>
      </div>
      <p className="fine-print">
        Recipient verified: {draft.recipientVerified ? 'Yes — official register email' : 'No — approval/send blocked'}
        {draft.recipientVerificationNote ? ` · ${draft.recipientVerificationNote}` : ''}
      </p>
      <details className="uk-plan-details">
        <summary>{draft.subject}</summary>
        {editable ? (
          <div className="uk-fact-inputs">
            <label>
              <span>Subject</span>
              <input
                aria-label={`Draft subject for ${draft.opportunityId}`}
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
              />
            </label>
            <label>
              <span>Body</span>
              <textarea
                aria-label={`Draft body for ${draft.opportunityId}`}
                rows={12}
                value={body}
                onChange={(event) => setBody(event.target.value)}
              />
            </label>
            <button
              type="button"
              className="button button-glass"
              disabled={backend.busy || !changed || subject.length < 3 || body.length < 20}
              onClick={() => void backend.email.update(draft.id, subject, body)}
            >
              Save draft edits (resets approval)
            </button>
          </div>
        ) : (
          <pre className="uk-email-body">{draft.body ?? ''}</pre>
        )}
      </details>
      {draft.status === 'DRAFT' ? (
        <div className="uk-cloud-draft-actions">
          <label className="uk-checkbox-label">
            <input
              type="checkbox"
              checked={approvalChecked}
              onChange={(event) => setApprovalChecked(event.target.checked)}
            />
            I have reviewed this exact draft and explicitly approve sending it. Nothing is sent automatically.
          </label>
          <label>
            <span>Approval record text</span>
            <input
              aria-label={`Approval text for ${draft.opportunityId}`}
              value={approvalText}
              onChange={(event) => setApprovalText(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="button button-warm"
            disabled={
              backend.busy ||
              !approvalChecked ||
              !draft.recipientVerified ||
              approvalText.trim().length < 10
            }
            onClick={() => void backend.email.approve(draft.id, approvalText)}
          >
            <CheckCircle2 aria-hidden="true" />
            Record explicit founder approval
          </button>
        </div>
      ) : null}
      {draft.status === 'APPROVED' || draft.status === 'FAILED' ? (
        <div className="uk-cloud-draft-actions">
          {draft.lastError ? <p className="os-error" role="alert">Last provider error: {draft.lastError}</p> : null}
          <button
            type="button"
            className="button button-glass"
            disabled={backend.busy || !draft.recipientVerified}
            onClick={() => void backend.email.sync(draft.id)}
          >
            Sync draft to provider (does not send)
          </button>
          <button
            type="button"
            className="button button-warm"
            disabled={backend.busy || connectedAccounts === 0 || !draft.recipientVerified}
            onClick={() => void backend.email.send(draft.id)}
          >
            <Send aria-hidden="true" />
            {draft.status === 'FAILED' ? 'Retry approved send' : 'Send approved email'}
          </button>
          {connectedAccounts === 0 ? (
            <p className="fine-print">No connected mailbox. Connect Gmail or Outlook above before sending.</p>
          ) : (
            <p className="fine-print">
              Sending is allowed only after the recorded approval. The system reports provider acceptance, not
              delivery confirmation, until delivery evidence is received.
            </p>
          )}
        </div>
      ) : null}
      {draft.status === 'SENT' ? (
        <p className="fine-print">
          Provider accepted at {draft.sentAt ?? 'unknown time'} · message {draft.providerMessageId ?? '—'} ·
          delivery status {draft.deliveryStatus ?? 'ACCEPTED_BY_PROVIDER'} (delivery not confirmed) ·
          thread {draft.providerThreadId ?? '—'}
        </p>
      ) : null}
    </article>
  );
};

export const UkCloudEmailPanel: React.FC<{ backend: UkBackendHook }> = ({ backend }) => {
  if (backend.phase !== 'READY' || !backend.workspace) return null;
  const status = backend.emailStatus;
  const connectedAccounts = status?.accounts.filter((account) => account.status === 'CONNECTED').length ?? 0;
  const sentDrafts = backend.drafts.filter((draft) => draft.status === 'SENT');
  const inbound = backend.messages.filter((message) => message.direction === 'inbound');
  const outbound = backend.messages.filter((message) => message.direction === 'outbound');

  return (
    <section className="uk-subsection uk-cloud-email" aria-labelledby="uk-cloud-email-heading" data-uk-cloud-email>
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">P4 · Live Gmail / Outlook integration</p>
          <h3 id="uk-cloud-email-heading">Provider status: {status?.status ?? 'UNKNOWN'}</h3>
        </div>
        <span className="mono-note">
          {backend.drafts.length} drafts · {sentDrafts.length} provider-accepted · {inbound.length} replies
        </span>
      </div>
      <p className="fine-print">{status?.note ?? 'Email status has not loaded.'}</p>
      {status && status.missingConfiguration.length > 0 ? (
        <p className="fine-print"><strong>Missing server configuration:</strong> {status.missingConfiguration.join(' · ')}</p>
      ) : null}
      <div className="uk-cloud-email-providers">
        {status?.providers.map((provider) => (
          <div key={provider.id} className="uk-cloud-email-provider">
            <strong>{provider.label}</strong>
            <span className="mono-note">{provider.configured ? 'OAuth configured' : 'OAuth credentials missing'}</span>
            {provider.configured ? (
              <a
                className="button button-glass"
                href={ukBackendEmailOAuthStartUrl(provider.id as 'gmail' | 'outlook')}
              >
                Connect {provider.id === 'gmail' ? 'Gmail' : 'Outlook'}
              </a>
            ) : (
              <span className="fine-print">Server credentials required; connection cannot be simulated.</span>
            )}
          </div>
        ))}
      </div>
      {status && status.accounts.length > 0 ? (
        <div className="uk-cloud-email-accounts">
          {status.accounts.map((account) => (
            <div key={account.id} className="uk-cloud-email-account">
              <div>
                <strong>{account.emailAddress}</strong>
                <span className="mono-note">{account.provider} · {account.status} · connected {account.connectedAt}</span>
                {account.lastError ? <span className="fine-print">Last error: {account.lastError}</span> : null}
              </div>
              <button
                type="button"
                className="button button-glass"
                disabled={backend.busy}
                onClick={() => void backend.email.disconnect(account.id)}
              >
                Disconnect
              </button>
            </div>
          ))}
        </div>
      ) : null}
      <div className="uk-cloud-email-toolbar">
        <button
          type="button"
          className="button button-glass"
          disabled={backend.busy}
          onClick={() => void backend.email.prepare()}
        >
          Prepare / reconcile 15 drafts
        </button>
        <button
          type="button"
          className="button button-glass"
          disabled={backend.busy || connectedAccounts === 0}
          onClick={() => void backend.email.syncReplies()}
        >
          <RefreshCw aria-hidden="true" />
          Sync mailbox replies
        </button>
        <span className="fine-print">
          No email is ever sent automatically. AI-prepared drafts require review; the server requires recorded
          founder approval matching the exact content hash before calling the provider.
        </span>
      </div>
      {backend.drafts.length === 0 ? (
        <p className="fine-print">No server drafts prepared yet. Use “Prepare / reconcile 15 drafts”.</p>
      ) : (
        <div className="uk-cloud-drafts">
          {backend.drafts.map((draft) => (
            <CloudDraftCard
              key={draft.id}
              draft={draft}
              backend={backend}
              connectedAccounts={connectedAccounts}
            />
          ))}
        </div>
      )}
      <div className="uk-cloud-conversations">
        <h4>Sent communications and incoming replies ({backend.messages.length})</h4>
        <p className="fine-print">
          Outbound: {outbound.length} provider-accepted (delivery not confirmed unless evidence exists) ·
          Inbound: {inbound.length}. Reply classification is rule-based until a configured AI provider analyses it.
        </p>
        {backend.messages.length === 0 ? (
          <p className="fine-print">No sent or received messages recorded on the server.</p>
        ) : (
          backend.messages.slice(0, 30).map((message) => (
            <div key={message.id} className="uk-cloud-message" data-uk-message-direction={message.direction}>
              <span className="mono-note">
                {message.direction} · {message.provider} · {message.deliveryStatus} · {message.classification ?? 'unclassified'}
              </span>
              <strong>{message.subject || '(no subject)'}</strong>
              <span className="fine-print">
                {message.fromEmail} · {message.sentAt ?? message.receivedAt ?? ''} — {message.snippet}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
