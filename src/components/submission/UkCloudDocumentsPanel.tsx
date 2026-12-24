import React, { useState } from 'react';
import { Download, Sparkles } from 'lucide-react';
import type { UkBackendHook } from './useUkBackendWorkspace';
import {
  analyzeUkBackendDocument,
  describeUkBackendError,
  downloadUkBackendFile,
  reviewUkBackendSuggestion,
} from '../../services/ukBackendClient';

interface UkCloudDocumentsPanelProps {
  backend: UkBackendHook;
}

export const UkCloudDocumentsPanel: React.FC<UkCloudDocumentsPanelProps> = ({ backend }) => {
  const [values, setValues] = useState<Record<string, string>>({});
  const [localError, setLocalError] = useState('');
  if (backend.phase !== 'READY' || !backend.workspace) return null;
  const documents = backend.workspace.documents;
  const pendingSuggestions = backend.suggestions.filter(
    (suggestion) => suggestion.status === 'AI_SUGGESTION_NOT_VERIFIED'
  );
  const reviewedSuggestions = backend.suggestions.filter(
    (suggestion) => suggestion.status !== 'AI_SUGGESTION_NOT_VERIFIED'
  );

  const acceptSuggestion = async (id: string, factId: string | null) => {
    setLocalError('');
    const value = (values[id] ?? '').trim();
    if (!value) {
      setLocalError('Enter the founder-confirmed fact value before accepting a suggestion. Accepting never marks the fact verified.');
      return;
    }
    if (!factId) {
      setLocalError('This suggestion is not linked to a specific founder fact.');
      return;
    }
    await backend.perform('Accepting founder-reviewed suggestion', () =>
      reviewUkBackendSuggestion(id, 'ACCEPT', { value })
    );
  };

  return (
    <section className="uk-subsection uk-cloud-documents" aria-labelledby="uk-cloud-docs-heading" data-uk-cloud-documents>
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">P2 · Server document intelligence</p>
          <h3 id="uk-cloud-docs-heading">Encrypted documents, extraction and traceable suggestions</h3>
        </div>
        <span className="mono-note">{documents.length} documents · {pendingSuggestions.length} pending suggestions</span>
      </div>
      <p className="fine-print">
        Uploaded files are stored encrypted server-side, validated by magic bytes, size-limited and treated as
        untrusted data. Extracted suggestions keep source document, quote and page where available; they are
        never automatically verified or approved.
      </p>
      {localError ? <p className="os-error" role="alert">{localError}</p> : null}
      {documents.length === 0 ? (
        <p className="fine-print">No server-stored documents yet. Upload a PDF, DOCX, TXT, MD or image from a Founder Fact row above.</p>
      ) : (
        <div className="uk-cloud-doc-list">
          {documents.map((document) => (
            <article key={document.id} className="uk-cloud-doc-card" data-uk-cloud-document={document.id}>
              <div className="uk-cloud-doc-head">
                <div>
                  <strong>{document.fileName}</strong>
                  <span className="mono-note">v{document.version} · {document.classification ?? 'unclassified'} · {Math.round(document.size / 1024)} KB · sha256 {document.sha256.slice(0, 12)}…</span>
                </div>
                <span className="evidence-badge" data-level={document.extractionStatus === 'TEXT_EXTRACTED' ? 'verified' : document.extractionStatus === 'OCR_USED' ? 'planned' : 'missing'}>
                  {document.extractionStatus}
                </span>
              </div>
              <p className="fine-print">
                Fact: {document.factId} · Extractor: {document.extractor ?? 'none'} · Pages: {document.pageCount ?? 0} · OCR: {document.ocrUsed ? 'used' : 'not used'} · Malware scan: {document.malwareScanStatus} · Review: {document.reviewStatus}
              </p>
              <div className="uk-cloud-doc-actions">
                <button
                  type="button"
                  className="button button-glass"
                  disabled={backend.busy}
                  onClick={() =>
                    void downloadUkBackendFile(
                      `/api/uk/documents/${encodeURIComponent(document.id)}/download`,
                      document.fileName
                    ).catch((cause) => backend.setError(describeUkBackendError(cause)))
                  }
                >
                  <Download aria-hidden="true" />
                  Download decrypted original
                </button>
                <button
                  type="button"
                  className="button button-glass"
                  disabled={backend.busy}
                  onClick={() =>
                    void backend.perform('AI document analysis', () =>
                      analyzeUkBackendDocument(document.id)
                    )
                  }
                >
                  <Sparkles aria-hidden="true" />
                  Analyze with configured AI
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="uk-cloud-suggestions">
        <h4>Suggestions requiring founder review ({pendingSuggestions.length})</h4>
        {pendingSuggestions.length === 0 ? (
          <p className="fine-print">No pending unverified suggestions.</p>
        ) : (
          pendingSuggestions.map((suggestion) => (
            <article key={suggestion.id} className="uk-cloud-suggestion" data-uk-suggestion={suggestion.id}>
              <div className="uk-cloud-doc-head">
                <div>
                  <strong>{suggestion.suggestedFactId ?? 'No linked fact'}</strong>
                  <span className="mono-note">
                    {suggestion.modelProvider ?? 'unknown'} · confidence {suggestion.confidence}
                    {suggestion.sourcePage ? ` · page ${suggestion.sourcePage}` : ''} · {suggestion.status}
                  </span>
                </div>
                <span className="evidence-badge" data-level="projected">UNVERIFIED</span>
              </div>
              <p>{suggestion.suggestion}</p>
              <blockquote className="uk-cloud-quote">“{suggestion.sourceQuote}”</blockquote>
              <div className="uk-fact-inputs">
                <label>
                  <span>Founder-confirmed value (required to accept)</span>
                  <input
                    aria-label={`Founder value for suggestion ${suggestion.id}`}
                    value={values[suggestion.id] ?? ''}
                    onChange={(event) =>
                      setValues((current) => ({ ...current, [suggestion.id]: event.target.value }))
                    }
                    placeholder="Type only the real founder fact value"
                  />
                </label>
              </div>
              <div className="uk-fact-actions">
                <button
                  type="button"
                  className="button button-glass"
                  disabled={backend.busy || !suggestion.suggestedFactId}
                  onClick={() => void acceptSuggestion(suggestion.id, suggestion.suggestedFactId)}
                >
                  Accept as DOCUMENT_UPLOADED (not verified)
                </button>
                <button
                  type="button"
                  className="button button-glass"
                  disabled={backend.busy}
                  onClick={() =>
                    void backend.perform('Rejecting suggestion', () =>
                      reviewUkBackendSuggestion(suggestion.id, 'REJECT')
                    )
                  }
                >
                  Reject
                </button>
              </div>
            </article>
          ))
        )}
        {reviewedSuggestions.length > 0 ? (
          <details className="uk-plan-details">
            <summary>Reviewed suggestion history ({reviewedSuggestions.length})</summary>
            {reviewedSuggestions.map((suggestion) => (
              <p key={suggestion.id} className="fine-print">
                <span className="mono-note">{suggestion.status}</span> · {suggestion.suggestedFactId ?? 'no fact'} — “{suggestion.sourceQuote.slice(0, 140)}”
              </p>
            ))}
          </details>
        ) : null}
      </div>
    </section>
  );
};
