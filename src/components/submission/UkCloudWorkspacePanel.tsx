import React, { useState } from 'react';
import { LogIn, LogOut, RefreshCw, ShieldCheck, UserPlus } from 'lucide-react';
import type { UkBackendHook } from './useUkBackendWorkspace';

interface UkCloudWorkspacePanelProps {
  backend: UkBackendHook;
}

export const UkCloudWorkspacePanel: React.FC<UkCloudWorkspacePanelProps> = ({ backend }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  if (!backend.config.enabled) {
    return (
      <section className="glass-panel uk-cloud-panel" data-uk-backend-status="DISABLED">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Server workspace</p>
            <h2>Local prototype mode — production backend not configured</h2>
          </div>
          <span className="evidence-badge" data-level="projected">LOCAL ONLY</span>
        </div>
        <p className="fine-print">
          {backend.config.reason} Existing local founder facts, documents metadata, financial assumptions and
          workflow records stay in this browser only. No live AI, email delivery, server persistence or
          application submission is claimed in this mode.
        </p>
      </section>
    );
  }

  if (backend.phase === 'CHECKING') {
    return (
      <section className="glass-panel uk-cloud-panel" data-uk-backend-status="CHECKING">
        <p className="eyebrow">Server workspace</p>
        <h2>Checking authenticated server session…</h2>
      </section>
    );
  }

  if (backend.phase === 'AUTH_REQUIRED') {
    return (
      <section className="glass-panel uk-cloud-panel" data-uk-backend-status="AUTH_REQUIRED">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Production server workspace</p>
            <h2>{mode === 'login' ? 'Sign in to your private founder workspace' : 'Create your private founder workspace'}</h2>
          </div>
          <span className="evidence-badge" data-level="planned">AUTH REQUIRED</span>
        </div>
        <p className="fine-print">
          The server stores founder data in PostgreSQL per authenticated account. Passwords are hashed with
          scrypt, sessions are server-side HttpOnly cookies, and sensitive operations require a CSRF token.
          No secrets or tokens are stored in browser storage.
        </p>
        {backend.error ? <p className="os-error" role="alert">{backend.error}</p> : null}
        <form
          className="uk-cloud-auth-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (mode === 'login') void backend.login(email, password);
            else void backend.register(email, password, displayName);
          }}
        >
          <label>
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              required
              aria-label="Server account email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="founder@example.com"
            />
          </label>
          {mode === 'register' ? (
            <label>
              <span>Display name</span>
              <input
                autoComplete="name"
                aria-label="Server account display name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Founder name"
              />
            </label>
          ) : null}
          <label>
            <span>Password (minimum 12 characters for registration)</span>
            <input
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={mode === 'register' ? 12 : 1}
              aria-label="Server account password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Never stored in this browser"
            />
          </label>
          <div className="uk-cloud-auth-actions">
            <button type="submit" className="button button-warm" disabled={backend.busy}>
              {mode === 'login' ? <LogIn aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
              {backend.busy ? 'Working…' : mode === 'login' ? 'Sign in' : 'Create workspace'}
            </button>
            <button
              type="button"
              className="button button-glass"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                backend.setError('');
              }}
            >
              {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign in'}
            </button>
          </div>
        </form>
      </section>
    );
  }

  if (backend.phase === 'ERROR') {
    return (
      <section className="glass-panel uk-cloud-panel" data-uk-backend-status="ERROR">
        <p className="eyebrow">Server workspace</p>
        <h2>Backend unavailable</h2>
        <p className="os-error" role="alert">{backend.error || 'The server workspace could not be reached.'}</p>
        <button type="button" className="button button-glass" onClick={() => void backend.reload()}>
          <RefreshCw aria-hidden="true" />
          Retry server connection
        </button>
      </section>
    );
  }

  const workspace = backend.workspace;
  if (!workspace) {
    return (
      <section className="glass-panel uk-cloud-panel" data-uk-backend-status="READY">
        <p className="fine-print">Workspace loaded; no data returned.</p>
      </section>
    );
  }

  const facts = workspace.founderFactPack.facts;
  const approved = facts.filter((fact) => fact.status === 'APPROVED').length;
  const unknown = facts.filter((fact) => fact.status === 'UNKNOWN').length;
  const pendingTasks = workspace.tasks.filter((task) => task.status === 'OPEN').length;
  const totalDrafts = backend.emailStatus?.counts.totalDrafts ?? workspace.emailDrafts.length;
  const sentCount = backend.emailStatus?.counts.sent ?? workspace.emailCounts.sent;
  const replyCount = backend.emailStatus?.counts.replies ?? workspace.emailCounts.replies;

  return (
    <section className="glass-panel uk-cloud-panel" data-uk-backend-status="READY">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">Live server workspace · {workspace.backendStatus}</p>
          <h2>Authenticated founder account: {workspace.owner.email}</h2>
        </div>
        <div className="uk-cloud-actions">
          <button type="button" className="button button-glass" disabled={backend.busy} onClick={() => void backend.reload()}>
            <RefreshCw aria-hidden="true" />
            Refresh server data
          </button>
          <button type="button" className="button button-glass" disabled={backend.busy} onClick={() => void backend.logout()}>
            <LogOut aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>
      <p className="fine-print">
        <ShieldCheck aria-hidden="true" /> Data loaded from PostgreSQL for this authenticated account only.
        Session tokens are HttpOnly; no API keys or OAuth tokens are exposed to this page.
      </p>
      {backend.notice ? <p className="os-status" role="status">{backend.notice}</p> : null}
      {backend.error ? <p className="os-error" role="alert">{backend.error}</p> : null}
      <div className="economic-overview-grid uk-overview-grid" data-uk-backend-overview>
        <div><span>Founder facts approved</span><strong>{approved}/{facts.length}</strong><small>{unknown} unknown · {workspace.documents.length} encrypted documents</small></div>
        <div><span>Business plan</span><strong>{workspace.businessPlan.length}/23 sections</strong><small>Stored server-side · editable with version history</small></div>
        <div><span>Execution workflows</span><strong>{workspace.workflows.length}</strong><small>{workspace.workflows[0]?.status ?? 'None initialized'}</small></div>
        <div><span>Pending tasks</span><strong>{pendingTasks}</strong><small>{workspace.tasks.length} total tasks · {workspace.notifications.filter((item) => !item.readAt).length} unread alerts</small></div>
        <div><span>AI provider</span><strong>{backend.aiHealth?.status ?? 'UNKNOWN'}</strong><small>{backend.aiHealth?.provider ? `${backend.aiHealth.provider}/${backend.aiHealth.model}` : 'Deterministic local fallback only'}</small></div>
        <div><span>Email provider</span><strong>{backend.emailStatus?.status ?? 'UNKNOWN'}</strong><small>{totalDrafts} drafts · {sentCount} provider-accepted · {replyCount} replies</small></div>
      </div>
      {backend.aiHealth ? (
        <p className="fine-print" data-uk-ai-health={backend.aiHealth.status}>
          <strong>AI health:</strong> {backend.aiHealth.status} — {backend.aiHealth.detail}
        </p>
      ) : null}
      {workspace.notifications.length > 0 ? (
        <details className="uk-plan-details">
          <summary>Recent server notifications ({workspace.notifications.length})</summary>
          {workspace.notifications.slice(0, 12).map((notification) => (
            <p key={notification.id} className="fine-print">
              <span className="mono-note">{notification.createdAt}</span> · <strong>{notification.title}</strong> — {notification.body}
            </p>
          ))}
        </details>
      ) : null}
    </section>
  );
};
