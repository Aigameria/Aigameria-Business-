import { randomUUID } from 'node:crypto';
import type { Database } from '../db/database';
import type { ServerConfig } from '../config';
import { HttpError } from '../http/errors';
import {
  decryptBuffer,
  decryptText,
  encryptBuffer,
  encryptText,
  hashToken,
  randomToken,
  safeEqual,
  sha256Hex,
} from '../security/crypto';
import {
  UK_EMAIL_PROVIDERS,
  classifyUkReply,
  type UkEmailProviderId,
} from '../../src/services/ukEmailIntegration';
import {
  UK_OPPORTUNITIES,
  buildUkOutreachDraft,
  type UkOpportunity,
} from '../../src/data/ukOpportunities';
import { recordAudit } from './authService';
import { getDocumentBytes } from './documentService';

type FetchLike = typeof fetch;

export interface EmailServiceOptions {
  fetchImpl?: FetchLike;
  now?: () => Date;
  oauthEndpoints?: {
    gmailTokenUrl?: string;
    outlookTokenUrl?: string;
    gmailApiBase?: string;
    graphApiBase?: string;
  };
}

export interface EmailAccountRow {
  id: string;
  user_id: string;
  provider: UkEmailProviderId;
  provider_account_id: string;
  email_address: string;
  scopes: string[];
  access_token_ciphertext: Buffer;
  access_token_iv: Buffer;
  access_token_tag: Buffer;
  refresh_token_ciphertext: Buffer | null;
  refresh_token_iv: Buffer | null;
  refresh_token_tag: Buffer | null;
  token_expires_at: string | null;
  status: string;
  connected_at: string;
  last_refreshed_at: string | null;
  last_sync_at: string | null;
  last_sync_cursor: string | null;
  last_error: string | null;
}

export interface EmailDraftRecord {
  id: string;
  opportunityId: string;
  toEmail: string;
  recipientVerified: boolean;
  recipientVerificationNote: string;
  subject: string;
  body: string;
  attachments: { id: string; documentId: string; fileName: string; mediaType: string; size: number }[];
  status: string;
  idempotencyKey: string;
  contentHash: string;
  provider: string | null;
  providerDraftId: string | null;
  providerMessageId: string | null;
  providerThreadId: string | null;
  deliveryStatus: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
  approvedAt: string | null;
  approvedBy: string | null;
  sentAt: string | null;
}

const iso = (value: unknown): string | null => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const partnerProvider = (provider: UkEmailProviderId) => {
  const definition = UK_EMAIL_PROVIDERS.find((item) => item.id === provider);
  if (!definition) throw new Error(`Unsupported email provider ${provider}`);
  return definition;
};

const cleanEmail = (value: string): string => value.trim().toLowerCase();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const safeHeaderValue = (value: string): string => {
  if (/[\r\n]/.test(value)) throw new HttpError(400, 'Email headers must not contain line breaks.', 'INVALID_EMAIL_HEADER');
  return value.trim();
};

const encodeBase64Lines = (buffer: Buffer): string => {
  const encoded = buffer.toString('base64');
  return encoded.replace(/.{1,76}/g, '$&\r\n');
};

const wrapBase64 = (buffer: Buffer): string => encodeBase64Lines(buffer).trimEnd();

const htmlToText = (value: string): string =>
  value
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .trim();

const base64UrlDecode = (value: string): Buffer => {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(padded, 'base64');
};

const sanitizeErrorText = (value: unknown, max = 300): string => {
  const text = value instanceof Error ? value.message : String(value);
  return text.replace(/[\r\n]+/g, ' ').slice(0, max);
};

export class EmailService {
  private readonly fetchImpl: FetchLike;
  private readonly now: () => Date;
  private readonly endpoints: NonNullable<EmailServiceOptions['oauthEndpoints']>;

  constructor(
    private readonly db: Database,
    private readonly config: ServerConfig,
    options: EmailServiceOptions = {}
  ) {
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.now = options.now ?? (() => new Date());
    this.endpoints = {
      gmailTokenUrl: 'https://oauth2.googleapis.com/token',
      outlookTokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
      gmailApiBase: 'https://gmail.googleapis.com/gmail/v1',
      graphApiBase: 'https://graph.microsoft.com/v1.0',
      ...options.oauthEndpoints,
    };
  }

  private requireKey(): Buffer {
    if (!this.config.encryptionKey) {
      throw new HttpError(
        503,
        'Server encryption key is not configured; OAuth token and email storage is unavailable.',
        'ENCRYPTION_KEY_MISSING'
      );
    }
    return this.config.encryptionKey;
  }

  private providerCredentials(provider: UkEmailProviderId): {
    clientId: string;
    clientSecret: string;
    redirectUri: string;
  } {
    const configured = provider === 'gmail' ? this.config.gmail : this.config.outlook;
    if (!configured) {
      throw new HttpError(
        503,
        `${provider === 'gmail' ? 'Google' : 'Microsoft'} OAuth credentials are not configured on the server.`,
        'EMAIL_PROVIDER_NOT_CONFIGURED'
      );
    }
    return {
      clientId: configured.clientId,
      clientSecret: configured.clientSecret,
      redirectUri: configured.redirectUri,
    };
  }

  private async httpJson<T>(
    url: string,
    init: RequestInit,
    timeoutMs = 25_000
  ): Promise<{ status: number; data: T; text: string }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await this.fetchImpl(url, { ...init, signal: controller.signal });
      const text = await response.text();
      let data = {} as T;
      if (text) {
        try {
          data = JSON.parse(text) as T;
        } catch {
          data = {} as T;
        }
      }
      if (!response.ok) {
        const error = new HttpError(
          response.status === 401 ? 401 : 502,
          `Email provider request failed (HTTP ${response.status}).`,
          'EMAIL_PROVIDER_REQUEST_FAILED',
          { providerStatus: response.status }
        );
        throw error;
      }
      return { status: response.status, data, text };
    } finally {
      clearTimeout(timer);
    }
  }

  private missingConfig(): string[] {
    const missing: string[] = [];
    if (!this.config.encryptionKey) missing.push('UK_ENCRYPTION_KEY (32-byte base64 or hex)');
    if (!this.config.gmail) {
      missing.push(
        'GOOGLE_OAUTH_CLIENT_ID',
        'GOOGLE_OAUTH_CLIENT_SECRET',
        'GOOGLE_OAUTH_REDIRECT_URI'
      );
    }
    if (!this.config.outlook) {
      missing.push(
        'MICROSOFT_OAUTH_CLIENT_ID',
        'MICROSOFT_OAUTH_CLIENT_SECRET',
        'MICROSOFT_OAUTH_REDIRECT_URI'
      );
    }
    if (this.config.gmail && !this.config.gmail.webhookToken) {
      missing.push('GMAIL_WEBHOOK_TOKEN (or Gmail polling)');
    }
    if (this.config.outlook && !this.config.outlook.webhookClientState) {
      missing.push('OUTLOOK_WEBHOOK_CLIENT_STATE (or Outlook polling)');
    }
    return missing;
  }

  async getStatus(userId: string) {
    const accountsResult = await this.db.query(
      `SELECT id, provider, email_address, status, scopes, connected_at, last_refreshed_at, last_sync_at, last_error
       FROM email_accounts WHERE user_id = $1 ORDER BY connected_at DESC`,
      [userId]
    );
    const accounts = accountsResult.rows.map((row) => ({
      id: String(row.id),
      provider: String(row.provider),
      emailAddress: String(row.email_address),
      status: String(row.status),
      scopes: Array.isArray(row.scopes) ? (row.scopes as string[]) : [],
      connectedAt: iso(row.connected_at) ?? '',
      lastRefreshedAt: iso(row.last_refreshed_at),
      lastSyncAt: iso(row.last_sync_at),
      lastError: row.last_error ? String(row.last_error) : null,
    }));
    const counts = await this.db.query(
      `SELECT
         count(*) FILTER (WHERE status = 'DRAFT')::int AS drafts_awaiting_approval,
         count(*) FILTER (WHERE status = 'APPROVED')::int AS approved_not_sent,
         count(*) FILTER (WHERE status = 'SENT')::int AS sent,
         count(*) FILTER (WHERE status = 'FAILED')::int AS failed,
         count(*)::int AS total
       FROM email_drafts WHERE user_id = $1`,
      [userId]
    );
    const replies = await this.db.query(
      `SELECT count(*)::int AS count FROM email_messages WHERE user_id = $1 AND direction = 'inbound'`,
      [userId]
    );
    const providers = UK_EMAIL_PROVIDERS.map((definition) => ({
      ...definition,
      configured:
        definition.id === 'gmail' ? Boolean(this.config.gmail) : Boolean(this.config.outlook),
    }));
    const anyConfigured = Boolean(this.config.gmail || this.config.outlook);
    const anyConnected = accounts.some((account) => account.status === 'CONNECTED');
    const status =
      !this.config.encryptionKey || !anyConfigured
        ? 'BLOCKED'
        : anyConnected
          ? 'CONNECTED'
          : 'CONFIGURED_NOT_CONNECTED';
    return {
      status,
      providers,
      accounts,
      missingConfiguration: this.missingConfig(),
      counts: {
        draftsAwaitingApproval: Number(counts.rows[0]?.drafts_awaiting_approval ?? 0),
        approvedNotSent: Number(counts.rows[0]?.approved_not_sent ?? 0),
        sent: Number(counts.rows[0]?.sent ?? 0),
        failed: Number(counts.rows[0]?.failed ?? 0),
        totalDrafts: Number(counts.rows[0]?.total ?? 0),
        replies: Number(replies.rows[0]?.count ?? 0),
      },
      note:
        status === 'BLOCKED'
          ? 'BLOCKED — no live Gmail/Outlook OAuth provider is configured or the server encryption key is missing. No email is sent and no delivery is claimed.'
          : status === 'CONFIGURED_NOT_CONNECTED'
            ? 'Provider credentials are configured, but no mailbox is connected. Connect Gmail or Outlook to enable draft sync and approved sending.'
            : 'Mailbox connected. Sending still requires explicit founder approval for each draft; provider acceptance is not the same as delivery confirmation.',
    };
  }

  async startOAuth(
    userId: string,
    provider: UkEmailProviderId,
    redirectAfter?: string
  ): Promise<{ url: string; state: string }> {
    this.requireKey();
    const credentials = this.providerCredentials(provider);
    const definition = partnerProvider(provider);
    const state = randomToken(32);
    const verifier = randomToken(64);
    const challenge = Buffer.from(sha256Hex(verifier), 'hex').toString('base64url');
    const safeRedirect =
      redirectAfter && redirectAfter.startsWith('/') && !redirectAfter.startsWith('//')
        ? redirectAfter.slice(0, 300)
        : '/';
    const encryptedVerifier = encryptText(verifier, this.requireKey());
    await this.db.query('DELETE FROM oauth_states WHERE expires_at < now()');
    await this.db.query(
      `INSERT INTO oauth_states
        (state_hash, user_id, provider, code_verifier_ciphertext, code_verifier_iv, code_verifier_tag, redirect_after, expires_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        hashToken(state),
        userId,
        provider,
        encryptedVerifier.ciphertext,
        encryptedVerifier.iv,
        encryptedVerifier.tag,
        safeRedirect,
        new Date(this.now().getTime() + 10 * 60 * 1000).toISOString(),
      ]
    );
    const params = new URLSearchParams({
      client_id: credentials.clientId,
      redirect_uri: credentials.redirectUri,
      response_type: 'code',
      scope: definition.scopes.join(' '),
      state,
      code_challenge: challenge,
      code_challenge_method: 'S256',
    });
    if (provider === 'gmail') {
      params.set('access_type', 'offline');
      params.set('include_granted_scopes', 'true');
      params.set('prompt', 'consent');
    } else {
      params.set('response_mode', 'query');
    }
    return { url: `${definition.oauthAuthorizeUrl}?${params.toString()}`, state };
  }

  private async exchangeCode(
    provider: UkEmailProviderId,
    code: string,
    verifier: string
  ): Promise<{
    accessToken: string;
    refreshToken: string | null;
    expiresIn: number;
    scopes: string[];
  }> {
    const credentials = this.providerCredentials(provider);
    const url =
      provider === 'gmail' ? this.endpoints.gmailTokenUrl! : this.endpoints.outlookTokenUrl!;
    const body = new URLSearchParams({
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: credentials.redirectUri,
      code_verifier: verifier,
    });
    const result = await this.httpJson<{
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      scope?: string;
    }>(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    if (!result.data.access_token) {
      throw new HttpError(502, 'OAuth provider returned no access token.', 'OAUTH_TOKEN_MISSING');
    }
    return {
      accessToken: result.data.access_token,
      refreshToken: result.data.refresh_token ?? null,
      expiresIn: Math.max(60, Number(result.data.expires_in) || 3600),
      scopes: (result.data.scope || partnerProvider(provider).scopes.join(' '))
        .split(/\s+/)
        .filter(Boolean),
    };
  }

  private async lookupAccount(
    provider: UkEmailProviderId,
    accessToken: string
  ): Promise<{ providerAccountId: string; emailAddress: string }> {
    if (provider === 'gmail') {
      // Gmail profile endpoint returns the authenticated mailbox address.
      const profile = await this.httpJson<{ emailAddress?: string }>(
        `${this.endpoints.gmailApiBase}/users/me/profile`,
        { method: 'GET', headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const email = cleanEmail(profile.data.emailAddress ?? '');
      if (!email) throw new HttpError(502, 'Gmail profile returned no email address.', 'OAUTH_ACCOUNT_MISSING');
      return { providerAccountId: email, emailAddress: email };
    }
    const me = await this.httpJson<{
      id?: string;
      mail?: string | null;
      userPrincipalName?: string | null;
    }>(`${this.endpoints.graphApiBase}/me?$select=id,mail,userPrincipalName`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const email = cleanEmail(me.data.mail ?? me.data.userPrincipalName ?? '');
    const id = me.data.id ?? email;
    if (!email || !id) throw new HttpError(502, 'Microsoft Graph returned no mailbox identity.', 'OAUTH_ACCOUNT_MISSING');
    return { providerAccountId: id, emailAddress: email };
  }

  async handleOAuthCallback(
    provider: UkEmailProviderId,
    input: { code?: string; state?: string; error?: string }
  ): Promise<{ accountId: string; provider: UkEmailProviderId; emailAddress: string; redirectAfter: string }> {
    this.requireKey();
    this.providerCredentials(provider);
    if (input.error) {
      throw new HttpError(400, `OAuth consent was not granted (${input.error}).`, 'OAUTH_DENIED');
    }
    if (!input.code || !input.state) {
      throw new HttpError(400, 'OAuth callback requires code and state.', 'OAUTH_CALLBACK_INVALID');
    }
    const stateRow = await this.db.query(
      `DELETE FROM oauth_states
       WHERE state_hash = $1 AND provider = $2 AND expires_at > now()
       RETURNING user_id, code_verifier_ciphertext, code_verifier_iv, code_verifier_tag, redirect_after`,
      [hashToken(input.state), provider]
    );
    if (!stateRow.rows[0]) {
      throw new HttpError(400, 'OAuth state is invalid or expired. Start the connection again.', 'OAUTH_STATE_INVALID');
    }
    const row = stateRow.rows[0];
    const verifier = decryptBuffer(
      {
        ciphertext: row.code_verifier_ciphertext as Buffer,
        iv: row.code_verifier_iv as Buffer,
        tag: row.code_verifier_tag as Buffer,
      },
      this.requireKey()
    ).toString('utf8');
    const tokens = await this.exchangeCode(provider, input.code, verifier);
    const account = await this.lookupAccount(provider, tokens.accessToken);
    const existing = await this.db.query(
      `SELECT id, refresh_token_ciphertext, refresh_token_iv, refresh_token_tag
       FROM email_accounts WHERE user_id = $1 AND provider = $2 AND email_address = $3`,
      [row.user_id, provider, account.emailAddress]
    );
    const encryptedAccess = encryptText(tokens.accessToken, this.requireKey());
    let encryptedRefresh = tokens.refreshToken
      ? encryptText(tokens.refreshToken, this.requireKey())
      : null;
    if (!encryptedRefresh && existing.rows[0]?.refresh_token_ciphertext) {
      encryptedRefresh = {
        ciphertext: existing.rows[0].refresh_token_ciphertext as Buffer,
        iv: existing.rows[0].refresh_token_iv as Buffer,
        tag: existing.rows[0].refresh_token_tag as Buffer,
      };
    }
    const expiresAt = new Date(this.now().getTime() + tokens.expiresIn * 1000).toISOString();
    const accountId = existing.rows[0]?.id ? String(existing.rows[0].id) : `MAIL-${randomUUID()}`;
    const status = encryptedRefresh ? 'CONNECTED' : 'RECONNECT_REQUIRED';
    await this.db.query(
      `INSERT INTO email_accounts
        (id, user_id, provider, provider_account_id, email_address, scopes,
         access_token_ciphertext, access_token_iv, access_token_tag,
         refresh_token_ciphertext, refresh_token_iv, refresh_token_tag,
         token_expires_at, status, connected_at, last_refreshed_at, last_error)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10,$11,$12,$13,$14,$15,$15,NULL)
       ON CONFLICT (user_id, provider, email_address) DO UPDATE SET
         provider_account_id = EXCLUDED.provider_account_id,
         scopes = EXCLUDED.scopes,
         access_token_ciphertext = EXCLUDED.access_token_ciphertext,
         access_token_iv = EXCLUDED.access_token_iv,
         access_token_tag = EXCLUDED.access_token_tag,
         refresh_token_ciphertext = coalesce(EXCLUDED.refresh_token_ciphertext, email_accounts.refresh_token_ciphertext),
         refresh_token_iv = coalesce(EXCLUDED.refresh_token_iv, email_accounts.refresh_token_iv),
         refresh_token_tag = coalesce(EXCLUDED.refresh_token_tag, email_accounts.refresh_token_tag),
         token_expires_at = EXCLUDED.token_expires_at,
         status = EXCLUDED.status,
         connected_at = EXCLUDED.connected_at,
         last_refreshed_at = EXCLUDED.last_refreshed_at,
         last_error = NULL`,
      [
        accountId,
        row.user_id,
        provider,
        account.providerAccountId,
        account.emailAddress,
        JSON.stringify(tokens.scopes),
        encryptedAccess.ciphertext,
        encryptedAccess.iv,
        encryptedAccess.tag,
        encryptedRefresh?.ciphertext ?? null,
        encryptedRefresh?.iv ?? null,
        encryptedRefresh?.tag ?? null,
        expiresAt,
        status,
        this.now().toISOString(),
      ]
    );
    const saved = await this.db.query(
      'SELECT id FROM email_accounts WHERE user_id = $1 AND provider = $2 AND email_address = $3',
      [row.user_id, provider, account.emailAddress]
    );
    await recordAudit(this.db, {
      userId: String(row.user_id),
      action: 'email.oauth_connected',
      entityType: 'email_account',
      entityId: String(saved.rows[0]?.id ?? accountId),
      metadata: { provider, status },
    });
    return {
      accountId: String(saved.rows[0]?.id ?? accountId),
      provider,
      emailAddress: account.emailAddress,
      redirectAfter: String(row.redirect_after || '/'),
    };
  }

  private async loadAccount(userId: string, accountId: string): Promise<EmailAccountRow> {
    const result = await this.db.query(
      'SELECT * FROM email_accounts WHERE id = $1 AND user_id = $2',
      [accountId, userId]
    );
    if (!result.rows[0]) throw new HttpError(404, 'Connected email account not found.', 'NOT_FOUND');
    return result.rows[0] as unknown as EmailAccountRow;
  }

  private async refreshAccessToken(account: EmailAccountRow): Promise<string> {
    this.requireKey();
    if (!account.refresh_token_ciphertext || !account.refresh_token_iv || !account.refresh_token_tag) {
      await this.db.query(
        `UPDATE email_accounts SET status = 'RECONNECT_REQUIRED', last_error = 'No refresh token; reconnect required.' WHERE id = $1`,
        [account.id]
      );
      throw new HttpError(401, 'Email account must be reconnected (no refresh token).', 'EMAIL_RECONNECT_REQUIRED');
    }
    const credentials = this.providerCredentials(account.provider);
    const refreshToken = decryptText(
      {
        ciphertext: account.refresh_token_ciphertext,
        iv: account.refresh_token_iv,
        tag: account.refresh_token_tag,
      },
      this.requireKey()
    );
    const url =
      account.provider === 'gmail'
        ? this.endpoints.gmailTokenUrl!
        : this.endpoints.outlookTokenUrl!;
    const body = new URLSearchParams({
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    });
    try {
      const result = await this.httpJson<{
        access_token?: string;
        refresh_token?: string;
        expires_in?: number;
      }>(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });
      if (!result.data.access_token) throw new Error('No access token returned');
      const encryptedAccess = encryptText(result.data.access_token, this.requireKey());
      const expiresAt = new Date(
        this.now().getTime() + Math.max(60, Number(result.data.expires_in) || 3600) * 1000
      ).toISOString();
      if (result.data.refresh_token) {
        const encryptedRefresh = encryptText(result.data.refresh_token, this.requireKey());
        await this.db.query(
          `UPDATE email_accounts
           SET access_token_ciphertext=$1, access_token_iv=$2, access_token_tag=$3,
               refresh_token_ciphertext=$4, refresh_token_iv=$5, refresh_token_tag=$6,
               token_expires_at=$7, last_refreshed_at=now(), status='CONNECTED', last_error=NULL
           WHERE id=$8`,
          [
            encryptedAccess.ciphertext,
            encryptedAccess.iv,
            encryptedAccess.tag,
            encryptedRefresh.ciphertext,
            encryptedRefresh.iv,
            encryptedRefresh.tag,
            expiresAt,
            account.id,
          ]
        );
      } else {
        await this.db.query(
          `UPDATE email_accounts
           SET access_token_ciphertext=$1, access_token_iv=$2, access_token_tag=$3,
               token_expires_at=$4, last_refreshed_at=now(), status='CONNECTED', last_error=NULL
           WHERE id=$5`,
          [
            encryptedAccess.ciphertext,
            encryptedAccess.iv,
            encryptedAccess.tag,
            expiresAt,
            account.id,
          ]
        );
      }
      return result.data.access_token;
    } catch (cause) {
      await this.db.query(
        `UPDATE email_accounts SET status='RECONNECT_REQUIRED', last_error=$2 WHERE id=$1`,
        [account.id, `Token refresh failed: ${sanitizeErrorText(cause, 120)}`]
      );
      throw new HttpError(401, 'Email account token refresh failed; reconnect required.', 'EMAIL_RECONNECT_REQUIRED');
    }
  }

  private async accessTokenFor(account: EmailAccountRow): Promise<string> {
    this.requireKey();
    const expiresAt = account.token_expires_at
      ? new Date(account.token_expires_at).getTime()
      : 0;
    if (expiresAt > this.now().getTime() + 60_000) {
      return decryptText(
        {
          ciphertext: account.access_token_ciphertext,
          iv: account.access_token_iv,
          tag: account.access_token_tag,
        },
        this.requireKey()
      );
    }
    return this.refreshAccessToken(account);
  }

  async disconnect(userId: string, accountId?: string): Promise<{ disconnected: number }> {
    const result = accountId
      ? await this.db.query('DELETE FROM email_accounts WHERE id = $1 AND user_id = $2 RETURNING id', [
          accountId,
          userId,
        ])
      : await this.db.query('DELETE FROM email_accounts WHERE user_id = $1 RETURNING id', [userId]);
    await recordAudit(this.db, {
      userId,
      action: 'email.disconnect',
      entityType: 'email_account',
      entityId: accountId ?? 'all',
      metadata: { disconnected: result.rowCount ?? 0 },
    });
    return { disconnected: result.rowCount ?? 0 };
  }

  // ---------------------------------------------------------------------------
  // Drafts
  // ---------------------------------------------------------------------------

  private encryptDraftBody(body: string): { ciphertext: Buffer; iv: Buffer; tag: Buffer } {
    return encryptText(body, this.requireKey());
  }

  private decryptDraftBody(row: Record<string, unknown>): string {
    if (row.body_ciphertext && row.body_iv && row.body_tag) {
      return decryptText(
        {
          ciphertext: row.body_ciphertext as Buffer,
          iv: row.body_iv as Buffer,
          tag: row.body_tag as Buffer,
        },
        this.requireKey()
      );
    }
    return String(row.body ?? '');
  }

  private recipientInfo(opportunityId: string, toEmail: string): {
    recipientVerified: boolean;
    recipientVerificationNote: string;
  } {
    const opportunity = UK_OPPORTUNITIES.find((item) => item.id === opportunityId);
    if (!opportunity) {
      return { recipientVerified: false, recipientVerificationNote: 'Opportunity not found in verified UK register.' };
    }
    if (
      opportunity.officialContactEmail &&
      cleanEmail(opportunity.officialContactEmail) === cleanEmail(toEmail) &&
      emailPattern.test(toEmail)
    ) {
      return {
        recipientVerified: true,
        recipientVerificationNote: 'Recipient matches the official contact email recorded in the verified UK opportunity register.',
      };
    }
    return {
      recipientVerified: false,
      recipientVerificationNote:
        'No verified official email for this opportunity is recorded. Use the official contact form/portal and verify the recipient before any email can be approved.',
    };
  }

  private async mapDraftRow(
    row: Record<string, unknown>,
    includeBody = true
  ): Promise<EmailDraftRecord> {
    const attachmentsResult = await this.db.query(
      `SELECT a.id, a.document_id, d.file_name, d.media_type, d.size_bytes
       FROM email_draft_attachments a
       JOIN founder_documents d ON d.id = a.document_id AND d.user_id = a.user_id
       WHERE a.draft_id = $1 AND a.user_id = $2 ORDER BY a.created_at`,
      [row.id, row.user_id]
    );
    const recipient = this.recipientInfo(String(row.opportunity_id), String(row.to_email));
    return {
      id: String(row.id),
      opportunityId: String(row.opportunity_id),
      toEmail: String(row.to_email),
      recipientVerified: recipient.recipientVerified,
      recipientVerificationNote: recipient.recipientVerificationNote,
      subject: String(row.subject),
      body: includeBody ? this.decryptDraftBody(row) : '',
      attachments: attachmentsResult.rows.map((attachment) => ({
        id: String(attachment.id),
        documentId: String(attachment.document_id),
        fileName: String(attachment.file_name),
        mediaType: String(attachment.media_type),
        size: Number(attachment.size_bytes),
      })),
      status: String(row.status),
      idempotencyKey: String(row.idempotency_key),
      contentHash: String(row.content_hash),
      provider: row.provider ? String(row.provider) : null,
      providerDraftId: row.provider_draft_id ? String(row.provider_draft_id) : null,
      providerMessageId: row.provider_message_id ? String(row.provider_message_id) : null,
      providerThreadId: row.provider_thread_id ? String(row.provider_thread_id) : null,
      deliveryStatus: row.delivery_status ? String(row.delivery_status) : null,
      lastError: row.last_error ? String(row.last_error) : null,
      createdAt: iso(row.created_at) ?? '',
      updatedAt: iso(row.updated_at) ?? '',
      approvedAt: iso(row.approved_at),
      approvedBy: row.approved_by ? String(row.approved_by) : null,
      sentAt: iso(row.sent_at),
    };
  }

  async prepareOutreachDrafts(userId: string): Promise<{
    created: number;
    existing: number;
    total: number;
    drafts: EmailDraftRecord[];
  }> {
    this.requireKey();
    const active = UK_OPPORTUNITIES.filter((item) => item.category !== 'Closed pathway');
    let created = 0;
    let existing = 0;
    for (const opportunity of active) {
      const generated = buildUkOutreachDraft(opportunity);
      const toEmail = opportunity.officialContactEmail ? cleanEmail(opportunity.officialContactEmail) : '';
      const contentHash = sha256Hex(`${toEmail}\n${generated.subject}\n${generated.body}`);
      const idempotencyKey = `outreach:${opportunity.id}:${generated.preparedAt}`;
      const encrypted = this.encryptDraftBody(generated.body);
      const result = await this.db.query(
        `INSERT INTO email_drafts
          (id, user_id, opportunity_id, to_email, subject, body, body_ciphertext, body_iv, body_tag,
           attachments, status, idempotency_key, content_hash)
         VALUES ($1,$2,$3,$4,$5,'',$6,$7,$8,'[]'::jsonb,'DRAFT',$9,$10)
         ON CONFLICT (user_id, idempotency_key) DO NOTHING
         RETURNING id`,
        [
          `DRAFT-${randomUUID()}`,
          userId,
          opportunity.id,
          toEmail,
          generated.subject,
          encrypted.ciphertext,
          encrypted.iv,
          encrypted.tag,
          idempotencyKey,
          contentHash,
        ]
      );
      if (result.rowCount) created += 1;
      else existing += 1;
    }
    const drafts = await this.listDrafts(userId);
    if (created > 0) {
      await recordAudit(this.db, {
        userId,
        action: 'email.drafts_prepared',
        entityType: 'email_draft',
        metadata: { created, existing, total: drafts.length, sent: 0 },
      });
    }
    return { created, existing, total: drafts.length, drafts };
  }

  async listDrafts(userId: string): Promise<EmailDraftRecord[]> {
    const result = await this.db.query(
      `SELECT * FROM email_drafts WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );
    const drafts: EmailDraftRecord[] = [];
    for (const row of result.rows) drafts.push(await this.mapDraftRow(row));
    return drafts;
  }

  async getDraft(userId: string, draftId: string): Promise<EmailDraftRecord> {
    const result = await this.db.query(
      'SELECT * FROM email_drafts WHERE id = $1 AND user_id = $2',
      [draftId, userId]
    );
    if (!result.rows[0]) throw new HttpError(404, 'Email draft not found.', 'NOT_FOUND');
    return this.mapDraftRow(result.rows[0]);
  }

  async updateDraft(
    userId: string,
    draftId: string,
    input: { subject: string; body: string }
  ): Promise<EmailDraftRecord> {
    const existing = await this.db.query(
      'SELECT * FROM email_drafts WHERE id = $1 AND user_id = $2',
      [draftId, userId]
    );
    if (!existing.rows[0]) throw new HttpError(404, 'Email draft not found.', 'NOT_FOUND');
    const status = String(existing.rows[0].status);
    if (!['DRAFT', 'APPROVED', 'FAILED'].includes(status)) {
      throw new HttpError(409, 'Only drafts that have not been sent can be edited.', 'DRAFT_NOT_EDITABLE');
    }
    const subject = safeHeaderValue(input.subject);
    const body = input.body.trim();
    if (subject.length < 3 || subject.length > 300) {
      throw new HttpError(400, 'Email subject must be 3-300 characters.', 'VALIDATION_FAILED');
    }
    if (body.length < 20 || body.length > 30_000) {
      throw new HttpError(400, 'Email body must be 20-30000 characters.', 'VALIDATION_FAILED');
    }
    if (!subject.includes('AIGAMERIA') || !body.includes('AIGAMERIA')) {
      throw new HttpError(400, 'Outreach email must be AIGAMERIA-specific.', 'VALIDATION_FAILED');
    }
    const encrypted = this.encryptDraftBody(body);
    const toEmail = String(existing.rows[0].to_email);
    const contentHash = sha256Hex(`${toEmail}\n${subject}\n${body}`);
    const updated = await this.db.query(
      `UPDATE email_drafts
       SET subject=$3, body='', body_ciphertext=$4, body_iv=$5, body_tag=$6,
           content_hash=$7, status='DRAFT', approved_at=NULL, approved_by=NULL,
           provider_draft_id=NULL, last_error=NULL, updated_at=now()
       WHERE id=$1 AND user_id=$2 RETURNING *`,
      [
        draftId,
        userId,
        subject,
        encrypted.ciphertext,
        encrypted.iv,
        encrypted.tag,
        contentHash,
      ]
    );
    await recordAudit(this.db, {
      userId,
      action: 'email.draft_updated',
      entityType: 'email_draft',
      entityId: draftId,
    });
    return this.mapDraftRow(updated.rows[0]);
  }

  async approveDraft(
    userId: string,
    draftId: string,
    input: { approvedByFounder: boolean; approvalText: string; actor: string; ipHash?: string }
  ): Promise<EmailDraftRecord> {
    if (!input.approvedByFounder) {
      throw new HttpError(403, 'Explicit founder approval is required.', 'EXPLICIT_APPROVAL_REQUIRED');
    }
    if (input.approvalText.trim().length < 10) {
      throw new HttpError(400, 'Approval text (at least 10 characters) is required.', 'APPROVAL_TEXT_REQUIRED');
    }
    const result = await this.db.query(
      'SELECT * FROM email_drafts WHERE id = $1 AND user_id = $2',
      [draftId, userId]
    );
    const row = result.rows[0];
    if (!row) throw new HttpError(404, 'Email draft not found.', 'NOT_FOUND');
    if (!['DRAFT', 'APPROVED'].includes(String(row.status))) {
      throw new HttpError(409, 'Only draft emails awaiting approval can be approved.', 'INVALID_DRAFT_STATUS');
    }
    const recipient = this.recipientInfo(String(row.opportunity_id), String(row.to_email));
    if (!recipient.recipientVerified) {
      throw new HttpError(
        409,
        `Recipient is not verified: ${recipient.recipientVerificationNote}`,
        'RECIPIENT_NOT_VERIFIED'
      );
    }
    const subject = String(row.subject);
    const body = this.decryptDraftBody(row);
    if (!subject.includes('AIGAMERIA') || !body.includes('AIGAMERIA')) {
      throw new HttpError(400, 'Draft is not AIGAMERIA-personalized.', 'VALIDATION_FAILED');
    }
    const contentHash = sha256Hex(`${String(row.to_email)}\n${subject}\n${body}`);
    if (contentHash !== String(row.content_hash)) {
      throw new HttpError(409, 'Draft content changed since it was saved; regenerate draft hash.', 'CONTENT_HASH_MISMATCH');
    }
    await this.db.withTransaction(async (client) => {
      await client.query(
        `INSERT INTO email_approvals (draft_id, user_id, content_hash, approval_text, ip_hash)
         VALUES ($1,$2,$3,$4,$5)`,
        [draftId, userId, contentHash, input.approvalText.trim(), input.ipHash ?? null]
      );
      await client.query(
        `UPDATE email_drafts
         SET status='APPROVED', approved_at=now(), approved_by=$3, updated_at=now(), last_error=NULL
         WHERE id=$1 AND user_id=$2`,
        [draftId, userId, input.actor]
      );
    });
    await recordAudit(this.db, {
      userId,
      action: 'email.draft_approved',
      entityType: 'email_draft',
      entityId: draftId,
      metadata: { contentHash },
      ipHash: input.ipHash,
    });
    return this.getDraft(userId, draftId);
  }

  async addDraftAttachment(userId: string, draftId: string, documentId: string) {
    const draft = await this.db.query(
      'SELECT id, status FROM email_drafts WHERE id = $1 AND user_id = $2',
      [draftId, userId]
    );
    if (!draft.rows[0]) throw new HttpError(404, 'Email draft not found.', 'NOT_FOUND');
    if (!['DRAFT', 'APPROVED', 'FAILED'].includes(String(draft.rows[0].status))) {
      throw new HttpError(409, 'Attachments cannot be changed for this draft status.', 'DRAFT_NOT_EDITABLE');
    }
    const doc = await this.db.query(
      `SELECT id, file_name, media_type, size_bytes FROM founder_documents
       WHERE id = $1 AND user_id = $2`,
      [documentId, userId]
    );
    if (!doc.rows[0]) throw new HttpError(404, 'Document not found.', 'NOT_FOUND');
    const total = await this.db.query(
      `SELECT coalesce(sum(d.size_bytes),0)::int AS total
       FROM email_draft_attachments a JOIN founder_documents d ON d.id = a.document_id
       WHERE a.draft_id = $1 AND a.user_id = $2`,
      [draftId, userId]
    );
    const nextTotal = Number(total.rows[0]?.total ?? 0) + Number(doc.rows[0].size_bytes);
    if (nextTotal > 15 * 1024 * 1024) {
      throw new HttpError(413, 'Combined draft attachments exceed the 15 MB limit.', 'ATTACHMENT_LIMIT_EXCEEDED');
    }
    await this.db.query(
      `INSERT INTO email_draft_attachments
        (id, user_id, draft_id, document_id, file_name, media_type, size_bytes)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (draft_id, document_id) DO NOTHING`,
      [
        `ATT-${randomUUID()}`,
        userId,
        draftId,
        documentId,
        String(doc.rows[0].file_name),
        String(doc.rows[0].media_type),
        Number(doc.rows[0].size_bytes),
      ]
    );
    await this.db.query(
      `UPDATE email_drafts SET status = CASE WHEN status = 'APPROVED' THEN 'DRAFT' ELSE status END,
         approved_at = CASE WHEN status = 'APPROVED' THEN NULL ELSE approved_at END,
         approved_by = CASE WHEN status = 'APPROVED' THEN NULL ELSE approved_by END,
         provider_draft_id = NULL, updated_at = now()
       WHERE id = $1 AND user_id = $2`,
      [draftId, userId]
    );
    return this.getDraft(userId, draftId);
  }

  async removeDraftAttachment(userId: string, draftId: string, attachmentId: string) {
    const result = await this.db.query(
      'DELETE FROM email_draft_attachments WHERE id = $1 AND draft_id = $2 AND user_id = $3 RETURNING id',
      [attachmentId, draftId, userId]
    );
    if (!result.rowCount) throw new HttpError(404, 'Draft attachment not found.', 'NOT_FOUND');
    await this.db.query(
      `UPDATE email_drafts SET status = CASE WHEN status = 'APPROVED' THEN 'DRAFT' ELSE status END,
         approved_at = CASE WHEN status = 'APPROVED' THEN NULL ELSE approved_at END,
         approved_by = CASE WHEN status = 'APPROVED' THEN NULL ELSE approved_by END,
         provider_draft_id = NULL, updated_at = now()
       WHERE id = $1 AND user_id = $2`,
      [draftId, userId]
    );
    return this.getDraft(userId, draftId);
  }

  private async loadDraftAttachments(userId: string, draftId: string): Promise<
    { fileName: string; mediaType: string; buffer: Buffer }[]
  > {
    const result = await this.db.query(
      `SELECT document_id FROM email_draft_attachments WHERE draft_id = $1 AND user_id = $2 ORDER BY created_at`,
      [draftId, userId]
    );
    const attachments: { fileName: string; mediaType: string; buffer: Buffer }[] = [];
    let total = 0;
    for (const row of result.rows) {
      const { metadata, buffer } = await getDocumentBytes(
        this.db,
        this.config,
        userId,
        String(row.document_id)
      );
      total += buffer.length;
      if (total > 15 * 1024 * 1024) {
        throw new HttpError(413, 'Combined draft attachments exceed the 15 MB limit.', 'ATTACHMENT_LIMIT_EXCEEDED');
      }
      attachments.push({
        fileName: metadata.fileName,
        mediaType: metadata.mediaType,
        buffer,
      });
    }
    return attachments;
  }

  private async pickAccount(userId: string, accountId?: string): Promise<EmailAccountRow> {
    if (accountId) return this.loadAccount(userId, accountId);
    const result = await this.db.query(
      `SELECT * FROM email_accounts
       WHERE user_id = $1 AND status = 'CONNECTED' ORDER BY connected_at DESC LIMIT 1`,
      [userId]
    );
    if (!result.rows[0]) {
      throw new HttpError(
        409,
        'No connected Gmail or Outlook mailbox. Connect a provider and retry.',
        'EMAIL_PROVIDER_NOT_CONNECTED'
      );
    }
    return result.rows[0] as unknown as EmailAccountRow;
  }

  private buildRawMessage(input: {
    from: string;
    to: string;
    subject: string;
    body: string;
    attachments: { fileName: string; mediaType: string; buffer: Buffer }[];
  }): Buffer {
    const from = safeHeaderValue(input.from);
    const to = safeHeaderValue(input.to);
    const subject = safeHeaderValue(input.subject);
    const encodedSubject = `=?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`;
    const bodyBase64 = wrapBase64(Buffer.from(input.body, 'utf8'));
    if (input.attachments.length === 0) {
      return Buffer.from(
        [
          `From: ${from}`,
          `To: ${to}`,
          `Subject: ${encodedSubject}`,
          'MIME-Version: 1.0',
          'Content-Type: text/plain; charset="UTF-8"',
          'Content-Transfer-Encoding: base64',
          '',
          bodyBase64,
          '',
        ].join('\r\n'),
        'utf8'
      );
    }
    const boundary = `aigameria-${randomToken(12)}`;
    const parts: string[] = [
      `From: ${from}`,
      `To: ${to}`,
      `Subject: ${encodedSubject}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/mixed; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      bodyBase64,
    ];
    for (const attachment of input.attachments) {
      const name = attachment.fileName.replace(/[\\r\\n"]/g, '_');
      parts.push(
        '',
        `--${boundary}`,
        `Content-Type: ${attachment.mediaType || 'application/octet-stream'}; name="${name}"`,
        `Content-Disposition: attachment; filename="${name}"`,
        'Content-Transfer-Encoding: base64',
        '',
        wrapBase64(attachment.buffer)
      );
    }
    parts.push('', `--${boundary}--`, '');
    return Buffer.from(parts.join('\r\n'), 'utf8');
  }

  private async createProviderDraft(
    account: EmailAccountRow,
    accessToken: string,
    draft: EmailDraftRecord,
    attachments: { fileName: string; mediaType: string; buffer: Buffer }[]
  ): Promise<{ providerDraftId: string; providerThreadId: string | null }> {
    if (account.provider === 'gmail') {
      const raw = this.buildRawMessage({
        from: account.email_address,
        to: draft.toEmail,
        subject: draft.subject,
        body: draft.body,
        attachments,
      }).toString('base64url');
      const created = await this.httpJson<{ id?: string; message?: { threadId?: string } }>(
        `${this.endpoints.gmailApiBase}/users/me/drafts`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ message: { raw } }),
        }
      );
      if (!created.data.id) throw new HttpError(502, 'Gmail returned no draft id.', 'PROVIDER_DRAFT_FAILED');
      return { providerDraftId: created.data.id, providerThreadId: created.data.message?.threadId ?? null };
    }
    const created = await this.httpJson<{ id?: string; conversationId?: string }>(
      `${this.endpoints.graphApiBase}/me/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          this.graphMessagePayload(draft.toEmail, draft.subject, draft.body, attachments)
        ),
      }
    );
    if (!created.data.id) throw new HttpError(502, 'Microsoft Graph returned no draft id.', 'PROVIDER_DRAFT_FAILED');
    return {
      providerDraftId: created.data.id,
      providerThreadId: created.data.conversationId ?? null,
    };
  }

  private graphMessagePayload(
    to: string,
    subject: string,
    body: string,
    attachments: { fileName: string; mediaType: string; buffer: Buffer }[]
  ) {
    return {
      subject,
      body: { contentType: 'Text', content: body },
      toRecipients: [{ emailAddress: { address: to } }],
      attachments: attachments.map((attachment) => ({
        '@odata.type': '#microsoft.graph.fileAttachment',
        name: attachment.fileName,
        contentType: attachment.mediaType || 'application/octet-stream',
        contentBytes: attachment.buffer.toString('base64'),
      })),
    };
  }

  async syncProviderDraft(userId: string, draftId: string, accountId?: string): Promise<EmailDraftRecord> {
    const draft = await this.getDraft(userId, draftId);
    if (!draft.recipientVerified) {
      throw new HttpError(409, 'Cannot sync a draft with an unverified recipient.', 'RECIPIENT_NOT_VERIFIED');
    }
    if (!['DRAFT', 'APPROVED'].includes(draft.status)) {
      throw new HttpError(409, 'Only unsent drafts can be synchronized.', 'DRAFT_NOT_EDITABLE');
    }
    const account = await this.pickAccount(userId, accountId);
    const token = await this.accessTokenFor(account);
    const attachments = await this.loadDraftAttachments(userId, draftId);
    const result = await this.createProviderDraft(account, token, draft, attachments);
    await this.db.query(
      `UPDATE email_drafts
       SET provider=$3, provider_draft_id=$4, provider_thread_id=coalesce($5, provider_thread_id), updated_at=now()
       WHERE id=$1 AND user_id=$2`,
      [draftId, userId, account.provider, result.providerDraftId, result.providerThreadId]
    );
    await this.db.query(
      `INSERT INTO email_events (user_id, draft_id, provider, event_type, detail)
       VALUES ($1,$2,$3,'draft_synced',$4::jsonb)`,
      [userId, draftId, account.provider, JSON.stringify({ providerDraftId: result.providerDraftId })]
    );
    await recordAudit(this.db, {
      userId,
      action: 'email.draft_synced',
      entityType: 'email_draft',
      entityId: draftId,
      metadata: { provider: account.provider },
    });
    return this.getDraft(userId, draftId);
  }

  async sendDraft(
    userId: string,
    draftId: string,
    input: { approvedByFounder: boolean; accountId?: string }
  ): Promise<{
    draft: EmailDraftRecord;
    messageId: string;
    threadId: string | null;
    providerResponse: string;
    deliveryConfirmed: false;
  }> {
    if (!input.approvedByFounder) {
      throw new HttpError(403, 'Explicit founder approval is required before sending.', 'EXPLICIT_APPROVAL_REQUIRED');
    }
    this.requireKey();
    const pre = await this.getDraft(userId, draftId);
    if (pre.status === 'SENT') {
      return {
        draft: pre,
        messageId: pre.providerMessageId ?? '',
        threadId: pre.providerThreadId,
        providerResponse: 'Already accepted by provider; idempotent replay did not resend.',
        deliveryConfirmed: false,
      };
    }
    if (!['APPROVED', 'FAILED'].includes(pre.status)) {
      throw new HttpError(409, 'Draft must be explicitly approved before sending.', 'DRAFT_NOT_APPROVED');
    }
    if (!pre.recipientVerified) {
      throw new HttpError(409, 'Recipient is not verified.', 'RECIPIENT_NOT_VERIFIED');
    }
    const contentHash = sha256Hex(`${pre.toEmail}\n${pre.subject}\n${pre.body}`);
    const approval = await this.db.query(
      `SELECT content_hash FROM email_approvals
       WHERE draft_id = $1 AND user_id = $2 ORDER BY approved_at DESC LIMIT 1`,
      [draftId, userId]
    );
    if (!approval.rows[0] || String(approval.rows[0].content_hash) !== contentHash) {
      throw new HttpError(409, 'Latest founder approval does not match the draft content.', 'APPROVAL_MISMATCH');
    }
    const account = await this.pickAccount(userId, input.accountId);
    // Claim the draft atomically to prevent duplicate provider sends.
    const claimed = await this.db.query(
      `UPDATE email_drafts SET status='SENDING', provider=$3, last_error=NULL, updated_at=now()
       WHERE id=$1 AND user_id=$2 AND status IN ('APPROVED','FAILED')
       RETURNING id`,
      [draftId, userId, account.provider]
    );
    if (!claimed.rowCount) {
      const current = await this.getDraft(userId, draftId);
      if (current.status === 'SENT') {
        return {
          draft: current,
          messageId: current.providerMessageId ?? '',
          threadId: current.providerThreadId,
          providerResponse: 'Already accepted by provider; idempotent replay did not resend.',
          deliveryConfirmed: false,
        };
      }
      throw new HttpError(409, 'Draft is currently being sent or cannot be sent.', 'DRAFT_SEND_CONFLICT');
    }
    try {
      const accessToken = await this.accessTokenFor(account);
      const attachments = await this.loadDraftAttachments(userId, draftId);
      let messageId = '';
      let threadId: string | null = pre.providerThreadId;
      let responseText = '';
      if (pre.providerDraftId) {
        if (account.provider === 'gmail') {
          const sent = await this.httpJson<{ id?: string; threadId?: string }>(
            `${this.endpoints.gmailApiBase}/users/me/drafts/send`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ id: pre.providerDraftId }),
            }
          );
          messageId = sent.data.id ?? '';
          threadId = sent.data.threadId ?? threadId;
          responseText = `Gmail accepted synchronized draft (HTTP ${sent.status}).`;
        } else {
          const sent = await this.httpJson<Record<string, unknown>>(
            `${this.endpoints.graphApiBase}/me/messages/${encodeURIComponent(pre.providerDraftId)}/send`,
            {
              method: 'POST',
              headers: { Authorization: `Bearer ${accessToken}` },
            }
          );
          messageId = pre.providerDraftId;
          responseText = `Microsoft Graph accepted synchronized draft (HTTP ${sent.status}).`;
        }
      } else if (account.provider === 'gmail') {
        const raw = this.buildRawMessage({
          from: account.email_address,
          to: pre.toEmail,
          subject: pre.subject,
          body: pre.body,
          attachments,
        }).toString('base64url');
        const sent = await this.httpJson<{ id?: string; threadId?: string }>(
          `${this.endpoints.gmailApiBase}/users/me/messages/send`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ raw }),
          }
        );
        messageId = sent.data.id ?? '';
        threadId = sent.data.threadId ?? null;
        responseText = `Gmail accepted message (HTTP ${sent.status}).`;
      } else {
        const created = await this.createProviderDraft(account, accessToken, pre, attachments);
        const sent = await this.httpJson<Record<string, unknown>>(
          `${this.endpoints.graphApiBase}/me/messages/${encodeURIComponent(created.providerDraftId)}/send`,
          {
            method: 'POST',
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );
        messageId = created.providerDraftId;
        threadId = created.providerThreadId;
        responseText = `Microsoft Graph accepted message (HTTP ${sent.status}).`;
      }
      if (!messageId) throw new Error('Provider returned no message identifier');
      const encryptedBody = this.encryptDraftBody(pre.body);
      const sentAt = this.now().toISOString();
      await this.db.withTransaction(async (client) => {
        await client.query(
          `UPDATE email_drafts
           SET status='SENT', sent_at=$3, provider_message_id=$4, provider_thread_id=$5,
               delivery_status='ACCEPTED_BY_PROVIDER', updated_at=now(), last_error=NULL
           WHERE id=$1 AND user_id=$2`,
          [draftId, userId, sentAt, messageId, threadId]
        );
        await client.query(
          `INSERT INTO email_messages
            (id, user_id, account_id, draft_id, provider, provider_message_id, provider_thread_id,
             direction, from_email, to_emails, subject, body_ciphertext, body_iv, body_tag,
             snippet, sent_at, delivery_status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,'outbound',$8,$9::jsonb,$10,$11,$12,$13,$14,$15,'ACCEPTED_BY_PROVIDER')`,
          [
            `MSG-${randomUUID()}`,
            userId,
            account.id,
            draftId,
            account.provider,
            messageId,
            threadId,
            account.email_address,
            JSON.stringify([pre.toEmail]),
            pre.subject,
            encryptedBody.ciphertext,
            encryptedBody.iv,
            encryptedBody.tag,
            pre.body.slice(0, 300),
            sentAt,
          ]
        );
        await client.query(
          `INSERT INTO email_events (user_id, draft_id, provider, event_type, provider_message_id, detail)
           VALUES ($1,$2,$3,'provider_accepted',$4,$5::jsonb)`,
          [
            userId,
            draftId,
            account.provider,
            messageId,
            JSON.stringify({ deliveryConfirmed: false, note: 'Provider accepted API call; delivery is not confirmed.' }),
          ]
        );
        await client.query(
          `INSERT INTO notifications (id, user_id, kind, title, body)
           VALUES ($1,$2,'EMAIL_ACCEPTED',$3,$4)`,
          [
            `NOTIF-${randomUUID()}`,
            userId,
            'Email accepted by provider (delivery not confirmed)',
            `Draft ${draftId} was accepted by ${account.provider}. No delivery confirmation has been received yet.`,
          ]
        );
      });
      await recordAudit(this.db, {
        userId,
        action: 'email.sent_provider_accepted',
        entityType: 'email_draft',
        entityId: draftId,
        metadata: { provider: account.provider, messageId, deliveryConfirmed: false },
      });
      const finalDraft = await this.getDraft(userId, draftId);
      return {
        draft: finalDraft,
        messageId,
        threadId,
        providerResponse: responseText,
        deliveryConfirmed: false,
      };
    } catch (cause) {
      const status = cause instanceof HttpError ? cause.status : 502;
      await this.db.query(
        `UPDATE email_drafts SET status='FAILED', last_error=$3, updated_at=now()
         WHERE id=$1 AND user_id=$2`,
        [draftId, userId, sanitizeErrorText(cause, 200)]
      );
      await this.db.query(
        `INSERT INTO email_events (user_id, draft_id, provider, event_type, detail)
         VALUES ($1,$2,$3,'provider_send_failed',$4::jsonb)`,
        [
          userId,
          draftId,
          account.provider,
          JSON.stringify({ providerStatus: status, error: sanitizeErrorText(cause, 200) }),
        ]
      );
      await recordAudit(this.db, {
        userId,
        action: 'email.send_failed',
        entityType: 'email_draft',
        entityId: draftId,
        metadata: { provider: account.provider, providerStatus: status },
      });
      throw new HttpError(
        status === 401 ? 401 : 502,
        'Email provider did not accept the message. No email is reported as sent.',
        status === 401 ? 'EMAIL_RECONNECT_REQUIRED' : 'PROVIDER_SEND_FAILED'
      );
    }
  }

  /**
   * Backward-compatible endpoint handler for the Mission 02 client contract.
   * It only sends when an APPROVED draft with matching idempotency key and
   * content hash exists for this authenticated user.
   */
  async sendByLegacyRequest(
    userId: string,
    body: {
      opportunityId: string;
      to: string;
      subject: string;
      body: string;
      idempotencyKey: string;
      approvedByFounder: boolean;
      draftId?: string;
    }
  ): Promise<{
    messageId: string;
    deliveryConfirmed: false;
    providerResponse: string;
    status: 'SENT_NOT_CONFIRMED';
  }> {
    let draftId = body.draftId;
    if (!draftId) {
      const found = await this.db.query(
        `SELECT id, content_hash FROM email_drafts
         WHERE user_id = $1 AND idempotency_key = $2`,
        [userId, body.idempotencyKey]
      );
      if (!found.rows[0]) {
        throw new HttpError(
          404,
          'No founder-approved draft matches this idempotency key. Prepare and approve the draft first.',
          'DRAFT_NOT_FOUND'
        );
      }
      draftId = String(found.rows[0].id);
    }
    const result = await this.sendDraft(userId, draftId, {
      approvedByFounder: body.approvedByFounder === true,
    });
    return {
      messageId: result.messageId,
      deliveryConfirmed: false,
      providerResponse: result.providerResponse,
      status: 'SENT_NOT_CONFIRMED',
    };
  }

  // ---------------------------------------------------------------------------
  // Replies / sync
  // ---------------------------------------------------------------------------

  private async upsertInboundMessage(input: {
    userId: string;
    account: EmailAccountRow;
    providerMessageId: string;
    providerThreadId: string | null;
    fromEmail: string;
    toEmails: string[];
    subject: string;
    body: string;
    snippet: string;
    receivedAt: string;
  }): Promise<{ inserted: boolean; classification: string; autoReply: boolean }> {
    const key = this.requireKey();
    const existing = await this.db.query(
      `SELECT id, classification FROM email_messages
       WHERE user_id = $1 AND provider = $2 AND provider_message_id = $3`,
      [input.userId, input.account.provider, input.providerMessageId]
    );
    const analysis = classifyUkReply(input.subject, input.body);
    const autoReply = /auto|out of office|unsubscribe|noreply|no-reply/i.test(
      `${input.fromEmail} ${input.subject}`
    );
    if (existing.rows[0]) {
      if (analysis.classification !== existing.rows[0].classification) {
        await this.db.query(
          `UPDATE email_messages SET classification = $2 WHERE id = $1 AND user_id = $3`,
          [analysis.classification, existing.rows[0].id, input.userId]
        );
      }
      return { inserted: false, classification: analysis.classification, autoReply };
    }
    const encrypted = encryptText(input.body, key);
    await this.db.query(
      `INSERT INTO email_messages
        (id, user_id, account_id, provider, provider_message_id, provider_thread_id, direction,
         from_email, to_emails, subject, body_ciphertext, body_iv, body_tag, snippet, received_at,
         delivery_status, classification)
       VALUES ($1,$2,$3,$4,$5,$6,'inbound',$7,$8::jsonb,$9,$10,$11,$12,$13,$14,'RECEIVED',$15)`,
      [
        `MSG-${randomUUID()}`,
        input.userId,
        input.account.id,
        input.account.provider,
        input.providerMessageId,
        input.providerThreadId,
        input.fromEmail,
        JSON.stringify(input.toEmails),
        input.subject,
        encrypted.ciphertext,
        encrypted.iv,
        encrypted.tag,
        input.snippet.slice(0, 500),
        input.receivedAt,
        analysis.classification,
      ]
    );
    await this.db.query(
      `INSERT INTO email_events (user_id, provider, event_type, provider_message_id, detail)
       VALUES ($1,$2,'reply_received',$3,$4::jsonb)`,
      [
        input.userId,
        input.account.provider,
        input.providerMessageId,
        JSON.stringify({ classification: analysis.classification }),
      ]
    );
    await this.db.query(
      `INSERT INTO notifications (id, user_id, kind, title, body)
       VALUES ($1,$2,'EMAIL_REPLY',$3,$4)`,
      [
        `NOTIF-${randomUUID()}`,
        input.userId,
        `Reply received: ${analysis.classification}`,
        `${input.fromEmail}: ${input.subject.slice(0, 140)}`,
      ]
    );
    return { inserted: true, classification: analysis.classification, autoReply };
  }

  private extractGmailBody(payload: Record<string, unknown>): string {
    const direct = payload.body as { data?: string } | undefined;
    const mimeType = String(payload.mimeType ?? '');
    if (direct?.data && mimeType === 'text/plain') {
      return base64UrlDecode(direct.data).toString('utf8');
    }
    const parts = Array.isArray(payload.parts) ? (payload.parts as Record<string, unknown>[]) : [];
    for (const part of parts) {
      const text = this.extractGmailBody(part);
      if (text) return text;
    }
    if (direct?.data) return base64UrlDecode(direct.data).toString('utf8');
    return '';
  }

  private async syncGmailAccount(account: EmailAccountRow, accessToken: string): Promise<number> {
    const listed = await this.httpJson<{ messages?: { id?: string }[] }>(
      `${this.endpoints.gmailApiBase}/users/me/messages?maxResults=25&q=${encodeURIComponent('in:inbox newer_than:30d')}`,
      { method: 'GET', headers: { Authorization: `Bearer ${accessToken}` } }
    );
    let count = 0;
    for (const messageRef of listed.data.messages ?? []) {
      if (!messageRef.id) continue;
      const fetched = await this.httpJson<{
        id?: string;
        threadId?: string;
        labelIds?: string[];
        snippet?: string;
        payload?: { headers?: { name?: string; value?: string }[] } & Record<string, unknown>;
      }>(
        `${this.endpoints.gmailApiBase}/users/me/messages/${encodeURIComponent(messageRef.id)}?format=full`,
        { method: 'GET', headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const headers = new Map(
        (fetched.data.payload?.headers ?? []).map((header) => [
          String(header.name ?? '').toLowerCase(),
          String(header.value ?? ''),
        ])
      );
      const fromEmail = headers.get('from') ?? '';
      if (fromEmail.toLowerCase().includes(account.email_address.toLowerCase())) continue;
      const subject = headers.get('subject') ?? '';
      const body = this.extractGmailBody((fetched.data.payload ?? {}) as Record<string, unknown>);
      const receivedAt = headers.get('date')
        ? new Date(headers.get('date')!).toISOString()
        : this.now().toISOString();
      const result = await this.upsertInboundMessage({
        userId: account.user_id,
        account,
        providerMessageId: String(fetched.data.id ?? messageRef.id),
        providerThreadId: fetched.data.threadId ?? null,
        fromEmail,
        toEmails: [account.email_address],
        subject,
        body,
        snippet: String(fetched.data.snippet ?? body.slice(0, 300)),
        receivedAt: Number.isNaN(new Date(receivedAt).getTime()) ? this.now().toISOString() : receivedAt,
      });
      if (result.inserted) count += 1;
      if (/mailer-daemon|postmaster|mail delivery/i.test(`${fromEmail} ${subject}`)) {
        await this.db.query(
          `INSERT INTO email_events (user_id, provider, event_type, provider_message_id, detail)
           VALUES ($1,'gmail','bounce_or_delivery_failure',$2,$3::jsonb)`,
          [account.user_id, fetched.data.id ?? messageRef.id, JSON.stringify({ subject })]
        );
      }
    }
    await this.db.query(
      `UPDATE email_accounts SET last_sync_at=now(), last_sync_cursor=$2, last_error=NULL WHERE id=$1`,
      [account.id, listed.data.messages?.[0]?.id ?? account.last_sync_cursor]
    );
    return count;
  }

  private async syncOutlookAccount(account: EmailAccountRow, accessToken: string): Promise<number> {
    const listed = await this.httpJson<{
      value?: {
        id?: string;
        conversationId?: string;
        from?: { emailAddress?: { address?: string; name?: string } };
        toRecipients?: { emailAddress?: { address?: string } }[];
        subject?: string;
        body?: { content?: string; contentType?: string };
        bodyPreview?: string;
        receivedDateTime?: string;
      }[];
    }>(
      `${this.endpoints.graphApiBase}/me/mailFolders/inbox/messages?$top=25&$select=id,conversationId,from,toRecipients,subject,body,bodyPreview,receivedDateTime`,
      { method: 'GET', headers: { Authorization: `Bearer ${accessToken}` } }
    );
    let count = 0;
    for (const message of listed.data.value ?? []) {
      if (!message.id) continue;
      const fromEmail = message.from?.emailAddress?.address ?? '';
      if (fromEmail.toLowerCase() === account.email_address.toLowerCase()) continue;
      const rawBody = message.body?.content ?? message.bodyPreview ?? '';
      const body =
        message.body?.contentType?.toLowerCase() === 'html' ? htmlToText(rawBody) : rawBody;
      const result = await this.upsertInboundMessage({
        userId: account.user_id,
        account,
        providerMessageId: message.id,
        providerThreadId: message.conversationId ?? null,
        fromEmail,
        toEmails: (message.toRecipients ?? [])
          .map((recipient) => recipient.emailAddress?.address ?? '')
          .filter(Boolean),
        subject: message.subject ?? '',
        body,
        snippet: message.bodyPreview ?? body.slice(0, 300),
        receivedAt: message.receivedDateTime ?? this.now().toISOString(),
      });
      if (result.inserted) count += 1;
      if (/mailer-daemon|postmaster|undeliverable|delivery status notification/i.test(`${fromEmail} ${message.subject ?? ''}`)) {
        await this.db.query(
          `INSERT INTO email_events (user_id, provider, event_type, provider_message_id, detail)
           VALUES ($1,'outlook','bounce_or_delivery_failure',$2,$3::jsonb)`,
          [account.user_id, message.id, JSON.stringify({ subject: message.subject ?? '' })]
        );
      }
    }
    await this.db.query(
      `UPDATE email_accounts SET last_sync_at=now(), last_error=NULL WHERE id=$1`,
      [account.id]
    );
    return count;
  }

  private async syncAccount(account: EmailAccountRow): Promise<number> {
    const accessToken = await this.accessTokenFor(account);
    return account.provider === 'gmail'
      ? this.syncGmailAccount(account, accessToken)
      : this.syncOutlookAccount(account, accessToken);
  }

  async syncReplies(
    userId: string,
    accountId?: string
  ): Promise<{ synced: number; newReplies: number; accounts: { id: string; provider: string; status: string; error?: string }[] }> {
    const result = accountId
      ? await this.db.query('SELECT * FROM email_accounts WHERE id = $1 AND user_id = $2', [
          accountId,
          userId,
        ])
      : await this.db.query(
          `SELECT * FROM email_accounts WHERE user_id = $1 AND status = 'CONNECTED'`,
          [userId]
        );
    if (accountId && !result.rows[0]) throw new HttpError(404, 'Connected email account not found.', 'NOT_FOUND');
    let newReplies = 0;
    const accounts: { id: string; provider: string; status: string; error?: string }[] = [];
    for (const row of result.rows) {
      const account = row as unknown as EmailAccountRow;
      try {
        const count = await this.syncAccount(account);
        newReplies += count;
        accounts.push({ id: account.id, provider: account.provider, status: 'SYNCED' });
      } catch (cause) {
        const message = sanitizeErrorText(cause, 160);
        await this.db.query(
          `UPDATE email_accounts SET last_error=$2 WHERE id=$1`,
          [account.id, message]
        );
        accounts.push({ id: account.id, provider: account.provider, status: 'ERROR', error: message });
      }
    }
    return { synced: accounts.length, newReplies, accounts };
  }

  async listReplies(userId: string): Promise<
    {
      id: string;
      provider: string;
      direction: string;
      providerMessageId: string;
      providerThreadId: string | null;
      fromEmail: string;
      toEmails: string[];
      subject: string;
      body: string;
      snippet: string;
      sentAt: string | null;
      receivedAt: string | null;
      deliveryStatus: string;
      classification: string | null;
    }[]
  > {
    const result = await this.db.query(
      `SELECT * FROM email_messages WHERE user_id = $1 ORDER BY coalesce(received_at, sent_at, created_at) DESC LIMIT 100`,
      [userId]
    );
    return result.rows.map((row) => {
      let body = '';
      if (row.body_ciphertext && row.body_iv && row.body_tag) {
        try {
          body = decryptText(
            {
              ciphertext: row.body_ciphertext as Buffer,
              iv: row.body_iv as Buffer,
              tag: row.body_tag as Buffer,
            },
            this.requireKey()
          );
        } catch {
          body = '[Unable to decrypt message body]';
        }
      }
      return {
        id: String(row.id),
        provider: String(row.provider),
        direction: String(row.direction),
        providerMessageId: String(row.provider_message_id),
        providerThreadId: row.provider_thread_id ? String(row.provider_thread_id) : null,
        fromEmail: String(row.from_email),
        toEmails: Array.isArray(row.to_emails) ? (row.to_emails as string[]) : [],
        subject: String(row.subject ?? ''),
        body,
        snippet: String(row.snippet ?? ''),
        sentAt: iso(row.sent_at),
        receivedAt: iso(row.received_at),
        deliveryStatus: String(row.delivery_status ?? 'UNKNOWN'),
        classification: row.classification ? String(row.classification) : null,
      };
    });
  }

  async handleGmailWebhook(token: string, body: unknown): Promise<{ accepted: boolean; synced: number }> {
    if (!this.config.gmail?.webhookToken) {
      throw new HttpError(503, 'Gmail webhook token is not configured.', 'WEBHOOK_NOT_CONFIGURED');
    }
    if (!token || !safeEqual(token, this.config.gmail.webhookToken)) {
      throw new HttpError(403, 'Invalid Gmail webhook token.', 'WEBHOOK_UNAUTHORIZED');
    }
    const encoded = (body as { message?: { data?: string } })?.message?.data;
    if (!encoded) return { accepted: true, synced: 0 };
    let payload: { emailAddress?: string; historyId?: string };
    try {
      payload = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8')) as typeof payload;
    } catch {
      throw new HttpError(400, 'Invalid Gmail Pub/Sub payload.', 'WEBHOOK_INVALID');
    }
    const email = cleanEmail(payload.emailAddress ?? '');
    if (!email) return { accepted: true, synced: 0 };
    const accounts = await this.db.query(
      `SELECT * FROM email_accounts WHERE provider = 'gmail' AND lower(email_address) = $1 AND status = 'CONNECTED'`,
      [email]
    );
    let synced = 0;
    for (const row of accounts.rows) {
      synced += await this.syncAccount(row as unknown as EmailAccountRow);
    }
    return { accepted: true, synced };
  }

  async handleOutlookWebhook(
    notifications: unknown
  ): Promise<{ accepted: boolean; synced: number }> {
    if (!this.config.outlook?.webhookClientState) {
      throw new HttpError(503, 'Outlook webhook client state is not configured.', 'WEBHOOK_NOT_CONFIGURED');
    }
    const list = Array.isArray((notifications as { value?: unknown })?.value)
      ? ((notifications as { value: Record<string, unknown>[] }).value)
      : [];
    let synced = 0;
    for (const notification of list) {
      if (String(notification.clientState ?? '') !== this.config.outlook.webhookClientState) {
        throw new HttpError(403, 'Invalid Outlook webhook clientState.', 'WEBHOOK_UNAUTHORIZED');
      }
      const resource = String(notification.resource ?? '');
      const accounts = await this.db.query(
        `SELECT * FROM email_accounts WHERE provider = 'outlook' AND status = 'CONNECTED'`
      );
      for (const row of accounts.rows) {
        const account = row as unknown as EmailAccountRow;
        if (
          resource.includes(account.provider_account_id) ||
          resource.includes(account.email_address)
        ) {
          synced += await this.syncAccount(account);
        }
      }
    }
    return { accepted: true, synced };
  }
}
