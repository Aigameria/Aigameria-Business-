import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  UkBackendError,
  approveUkBackendEmailDraft,
  describeUkBackendError,
  disconnectUkBackendEmail,
  fetchUkBackendSession,
  getUkBackendAiHealth,
  getUkBackendEmailStatus,
  getUkBackendReplies,
  getUkBackendWorkflow,
  getUkBackendWorkspace,
  listUkBackendEmailDrafts,
  listUkBackendSuggestions,
  loginUkBackendFounder,
  logoutUkBackendFounder,
  prepareUkBackendEmailDrafts,
  registerUkBackendFounder,
  resolveUkBackendConfig,
  sendUkBackendEmailDraft,
  syncUkBackendEmailDraft,
  syncUkBackendReplies,
  updateUkBackendEmailDraft,
  type UkBackendAiHealth,
  type UkBackendConfigResult,
  type UkBackendEmailDraft,
  type UkBackendEmailMessage,
  type UkBackendEmailStatus,
  type UkBackendSession,
  type UkBackendSuggestion,
  type UkBackendWorkflowDetail,
  type UkBackendWorkspace,
} from '../../services/ukBackendClient';

export type UkBackendPhase = 'DISABLED' | 'CHECKING' | 'AUTH_REQUIRED' | 'READY' | 'ERROR';

export interface UkBackendHook {
  config: UkBackendConfigResult;
  phase: UkBackendPhase;
  session: UkBackendSession | null;
  workspace: UkBackendWorkspace | null;
  emailStatus: UkBackendEmailStatus | null;
  drafts: UkBackendEmailDraft[];
  messages: UkBackendEmailMessage[];
  suggestions: UkBackendSuggestion[];
  aiHealth: UkBackendAiHealth | null;
  workflowDetail: UkBackendWorkflowDetail | null;
  busy: boolean;
  error: string;
  notice: string;
  setNotice: (value: string) => void;
  setError: (value: string) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName?: string) => Promise<void>;
  logout: () => Promise<void>;
  reload: () => Promise<void>;
  perform: <T>(
    label: string,
    action: () => Promise<T>,
    options?: { quiet?: boolean; successNotice?: string | ((result: T) => string) }
  ) => Promise<T | null>;
  loadWorkflow: (workflowId: string) => Promise<UkBackendWorkflowDetail | null>;
  email: {
    prepare: () => Promise<void>;
    update: (draftId: string, subject: string, body: string) => Promise<void>;
    approve: (draftId: string, approvalText: string) => Promise<void>;
    sync: (draftId: string) => Promise<void>;
    send: (draftId: string, accountId?: string) => Promise<void>;
    syncReplies: () => Promise<void>;
    disconnect: (accountId?: string) => Promise<void>;
  };
}

export function useUkBackendWorkspace(): UkBackendHook {
  const config = useMemo(() => resolveUkBackendConfig(), []);
  const [phase, setPhase] = useState<UkBackendPhase>(config.enabled ? 'CHECKING' : 'DISABLED');
  const [session, setSession] = useState<UkBackendSession | null>(null);
  const [workspace, setWorkspace] = useState<UkBackendWorkspace | null>(null);
  const [emailStatus, setEmailStatus] = useState<UkBackendEmailStatus | null>(null);
  const [drafts, setDrafts] = useState<UkBackendEmailDraft[]>([]);
  const [messages, setMessages] = useState<UkBackendEmailMessage[]>([]);
  const [suggestions, setSuggestions] = useState<UkBackendSuggestion[]>([]);
  const [aiHealth, setAiHealth] = useState<UkBackendAiHealth | null>(null);
  const [workflowDetail, setWorkflowDetail] = useState<UkBackendWorkflowDetail | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const loadAll = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      const nextWorkspace = await getUkBackendWorkspace();
      if (!mounted.current) return;
      setWorkspace(nextWorkspace);
      let nextDrafts = nextWorkspace.emailDrafts;
      if (nextWorkspace.emailDrafts.length === 0) {
        try {
          const prepared = await prepareUkBackendEmailDrafts();
          nextDrafts = prepared.drafts;
          setNotice(
            `Prepared ${prepared.total} personalized draft emails on the server. None has been sent; every send requires explicit approval.`
          );
        } catch (cause) {
          if (cause instanceof UkBackendError && cause.code === 'ENCRYPTION_KEY_MISSING') {
            setNotice('Draft preparation is blocked until the server encryption key is configured.');
          } else {
            setNotice(`Draft preparation did not run: ${describeUkBackendError(cause)}`);
          }
        }
      }
      const [status, draftsResult, messagesResult, suggestionsResult, aiResult] = await Promise.all([
        getUkBackendEmailStatus().catch(() => null),
        listUkBackendEmailDrafts().catch(() => nextDrafts),
        getUkBackendReplies().catch(() => []),
        listUkBackendSuggestions().catch(() => []),
        getUkBackendAiHealth().catch(() => null),
      ]);
      if (!mounted.current) return;
      setEmailStatus(status);
      setDrafts(draftsResult);
      setMessages(messagesResult);
      setSuggestions(suggestionsResult);
      setAiHealth(aiResult);
      setPhase('READY');
    } catch (cause) {
      if (!mounted.current) return;
      setError(describeUkBackendError(cause));
      if (cause instanceof UkBackendError && cause.status === 401) {
        setPhase('AUTH_REQUIRED');
        setSession({ authenticated: false, user: null, csrfToken: null });
      } else {
        setPhase('ERROR');
      }
    } finally {
      if (mounted.current) setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (!config.enabled) return;
    let cancelled = false;
    (async () => {
      setPhase('CHECKING');
      try {
        const current = await fetchUkBackendSession();
        if (cancelled) return;
        setSession(current);
        if (current.authenticated) await loadAll();
        else setPhase('AUTH_REQUIRED');
      } catch (cause) {
        if (cancelled) return;
        setError(describeUkBackendError(cause));
        setPhase('ERROR');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [config.enabled, loadAll]);

  const login = useCallback(
    async (email: string, password: string) => {
      setBusy(true);
      setError('');
      try {
        const next = await loginUkBackendFounder({ email, password });
        setSession(next);
        await loadAll();
        setNotice('Signed in to the server workspace. Founder data is isolated to this account.');
      } catch (cause) {
        setError(describeUkBackendError(cause));
      } finally {
        setBusy(false);
      }
    },
    [loadAll]
  );

  const register = useCallback(
    async (email: string, password: string, displayName?: string) => {
      setBusy(true);
      setError('');
      try {
        const next = await registerUkBackendFounder({ email, password, displayName });
        setSession(next);
        await loadAll();
        setNotice('Server workspace created. Founder facts remain UNKNOWN until you provide and verify them.');
      } catch (cause) {
        setError(describeUkBackendError(cause));
      } finally {
        setBusy(false);
      }
    },
    [loadAll]
  );

  const logout = useCallback(async () => {
    setBusy(true);
    try {
      await logoutUkBackendFounder();
      setSession({ authenticated: false, user: null, csrfToken: null });
      setWorkspace(null);
      setDrafts([]);
      setMessages([]);
      setSuggestions([]);
      setWorkflowDetail(null);
      setPhase('AUTH_REQUIRED');
      setNotice('Signed out; server session revoked.');
    } catch (cause) {
      setError(describeUkBackendError(cause));
    } finally {
      setBusy(false);
    }
  }, []);

  const perform = useCallback(
    async <T,>(
      label: string,
      action: () => Promise<T>,
      options: { quiet?: boolean; successNotice?: string | ((result: T) => string) } = {}
    ) => {
      setBusy(true);
      setError('');
      try {
        const result = await action();
        if (!options.quiet) {
          const message =
            typeof options.successNotice === 'function'
              ? options.successNotice(result)
              : options.successNotice ?? `${label} completed.`;
          setNotice(message);
        }
        await loadAll();
        return result;
      } catch (cause) {
        setError(describeUkBackendError(cause));
        return null;
      } finally {
        setBusy(false);
      }
    },
    [loadAll]
  );

  const loadWorkflow = useCallback(async (workflowId: string) => {
    try {
      const detail = await getUkBackendWorkflow(workflowId);
      if (mounted.current) setWorkflowDetail(detail);
      return detail;
    } catch (cause) {
      setError(describeUkBackendError(cause));
      return null;
    }
  }, []);

  const email = useMemo(
    () => ({
      prepare: async () => {
        await perform('Preparing personalized drafts', () => prepareUkBackendEmailDrafts());
      },
      update: async (draftId: string, subject: string, body: string) => {
        await perform('Saving draft edits', () => updateUkBackendEmailDraft(draftId, subject, body));
      },
      approve: async (draftId: string, approvalText: string) => {
        await perform('Recording explicit founder approval', () =>
          approveUkBackendEmailDraft(draftId, approvalText)
        );
      },
      sync: async (draftId: string) => {
        await perform('Synchronizing provider draft', () => syncUkBackendEmailDraft(draftId));
      },
      send: async (draftId: string, accountId?: string) => {
        await perform('Sending approved email', () => sendUkBackendEmailDraft(draftId, accountId), {
          successNotice: (result) =>
            `Provider accepted the message (${result.providerResponse}). Delivery is NOT confirmed; status ${result.status}.`,
        });
      },
      syncReplies: async () => {
        await perform('Synchronizing mailbox replies', () => syncUkBackendReplies(), {
          successNotice: (result) =>
            `Mailbox sync finished: ${result.newReplies} new repl${result.newReplies === 1 ? 'y' : 'ies'}.`,
        });
      },
      disconnect: async (accountId?: string) => {
        await perform('Disconnecting mailbox', () => disconnectUkBackendEmail(accountId));
      },
    }),
    [perform]
  );

  return {
    config,
    phase,
    session,
    workspace,
    emailStatus,
    drafts,
    messages,
    suggestions,
    aiHealth,
    workflowDetail,
    busy,
    error,
    notice,
    setNotice,
    setError,
    login,
    register,
    logout,
    reload: loadAll,
    perform,
    loadWorkflow,
    email,
  };
}
