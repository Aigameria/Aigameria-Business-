import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from './app';
import { EmailService } from './services/emailService';
import {
  createTestContext,
  registerFounder,
  resetDatabase,
  type TestContext,
} from './test/helpers';

let baseCtx: TestContext;

const emailEnv = {
  GOOGLE_OAUTH_CLIENT_ID: 'google-client-id',
  GOOGLE_OAUTH_CLIENT_SECRET: 'google-client-secret',
  GOOGLE_OAUTH_REDIRECT_URI: 'http://localhost:4173/api/uk-email/oauth/gmail/callback',
  MICROSOFT_OAUTH_CLIENT_ID: 'microsoft-client-id',
  MICROSOFT_OAUTH_CLIENT_SECRET: 'microsoft-client-secret',
  MICROSOFT_OAUTH_REDIRECT_URI: 'http://localhost:4173/api/uk-email/oauth/outlook/callback',
  GMAIL_WEBHOOK_TOKEN: 'gmail-webhook-token',
  OUTLOOK_WEBHOOK_CLIENT_STATE: 'outlook-client-state',
};

before(async () => {
  baseCtx = await createTestContext(emailEnv);
});

after(async () => {
  await baseCtx.db.close();
});

beforeEach(async () => {
  await resetDatabase(baseCtx.db);
});

const jsonResponse = (value: unknown, status = 200): Response =>
  new Response(JSON.stringify(value), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const startOAuthAndCaptureState = async (
  agent: ReturnType<typeof request.agent>,
  provider: 'gmail' | 'outlook'
): Promise<string> => {
  const start = await agent.get(`/api/uk-email/oauth/${provider}/start`).redirects(0);
  assert.equal(start.status, 302);
  const location = new URL(String(start.headers.location));
  return location.searchParams.get('state') ?? '';
};

test('Gmail OAuth stores encrypted tokens server-side, prepares 15 drafts, enforces approval and records provider acceptance without claiming delivery', async () => {
  let sendCalls = 0;
  let draftCreateCalls = 0;
  const mockFetch: typeof fetch = async (url, init) => {
    const target = String(url);
    if (target.includes('oauth2.googleapis.com/token')) {
      const body = String(init?.body ?? '');
      assert.match(body, /grant_type=authorization_code/);
      assert.ok(body.includes('code_verifier='));
      return jsonResponse({
        access_token: 'gmail-access-token-secret',
        refresh_token: 'gmail-refresh-token-secret',
        expires_in: 3600,
        scope: 'https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.compose',
      });
    }
    if (target.endsWith('/users/me/profile')) {
      assert.equal((init?.headers as Record<string, string>).Authorization, 'Bearer gmail-access-token-secret');
      return jsonResponse({ emailAddress: 'founder@gmail.com' });
    }
    if (target.endsWith('/users/me/drafts')) {
      draftCreateCalls += 1;
      return jsonResponse({ id: 'gmail-draft-1', message: { threadId: 'gmail-thread-1' } });
    }
    if (target.endsWith('/users/me/drafts/send')) {
      sendCalls += 1;
      return jsonResponse({ id: 'gmail-message-1', threadId: 'gmail-thread-1' });
    }
    if (target.includes('/users/me/messages?')) {
      return jsonResponse({ messages: [{ id: 'gmail-inbound-1' }] });
    }
    if (target.includes('/users/me/messages/gmail-inbound-1')) {
      const bodyText = 'Please send your business plan and financial documents by 15 Jan 2027.';
      return jsonResponse({
        id: 'gmail-inbound-1',
        threadId: 'gmail-thread-1',
        snippet: bodyText,
        payload: {
          mimeType: 'text/plain',
          headers: [
            { name: 'From', value: 'partner@example.org' },
            { name: 'To', value: 'founder@gmail.com' },
            { name: 'Subject', value: 'Re: AIGAMERIA enquiry' },
            { name: 'Date', value: '2026-12-24T10:00:00.000Z' },
          ],
          body: { data: Buffer.from(bodyText, 'utf8').toString('base64url') },
        },
      });
    }
    throw new Error(`Unexpected Gmail mock URL: ${target}`);
  };
  const email = new EmailService(baseCtx.db, baseCtx.config, { fetchImpl: mockFetch });
  const app = createApp({ config: baseCtx.config, db: baseCtx.db, emailService: email });
  const founder = await registerFounder(app, 'gmail@example.com');

  const state = await startOAuthAndCaptureState(founder.agent, 'gmail');
  const callback = await request(app)
    .get('/api/uk-email/oauth/gmail/callback')
    .query({ code: 'oauth-code-gmail', state, format: 'json' })
    .set('Accept', 'application/json');
  assert.equal(callback.status, 200, JSON.stringify(callback.body));
  assert.equal(callback.body.emailAddress, 'founder@gmail.com');

  const replay = await request(app)
    .get('/api/uk-email/oauth/gmail/callback')
    .query({ code: 'oauth-code-gmail', state, format: 'json' });
  assert.equal(replay.status, 400);
  assert.equal(replay.body.error, 'OAUTH_STATE_INVALID');

  const tokenRows = await ctxDb(baseCtx).query(
    `SELECT access_token_ciphertext, refresh_token_ciphertext FROM email_accounts
     WHERE user_id = $1 AND provider = 'gmail'`,
    [founder.userId]
  );
  assert.equal(tokenRows.rows.length, 1);
  assert.equal(
    Buffer.from(tokenRows.rows[0].access_token_ciphertext).includes(Buffer.from('gmail-access-token-secret')),
    false
  );
  assert.equal(
    Buffer.from(tokenRows.rows[0].refresh_token_ciphertext).includes(Buffer.from('gmail-refresh-token-secret')),
    false
  );

  const status = await founder.agent.get('/api/uk-email/status');
  assert.equal(status.status, 200);
  assert.equal(status.body.status, 'CONNECTED');
  assert.equal(status.body.accounts.length, 1);
  assert.equal(JSON.stringify(status.body).includes('gmail-access-token-secret'), false);

  const prepared = await founder.agent
    .post('/api/uk-email/drafts/prepare')
    .set('x-csrf-token', founder.csrf)
    .send({});
  assert.equal(prepared.status, 200, JSON.stringify(prepared.body));
  assert.equal(prepared.body.total, 15);
  assert.equal(prepared.body.drafts.length, 15);
  const ukesDraft = prepared.body.drafts.find((draft: { opportunityId: string }) => draft.opportunityId === 'ukes');
  const noEmailDraft = prepared.body.drafts.find(
    (draft: { recipientVerified: boolean }) => !draft.recipientVerified
  );
  assert.ok(ukesDraft);
  assert.ok(noEmailDraft);
  assert.equal(ukesDraft.recipientVerified, true);
  assert.equal(ukesDraft.status, 'DRAFT');

  const storedBody = await baseCtx.db.query(
    'SELECT body, body_ciphertext FROM email_drafts WHERE id = $1',
    [ukesDraft.id]
  );
  assert.equal(storedBody.rows[0].body, '');
  assert.equal(
    Buffer.from(storedBody.rows[0].body_ciphertext).includes(Buffer.from('AIGAMERIA')),
    false,
    'draft body must be encrypted at rest'
  );

  const approveUnverified = await founder.agent
    .post(`/api/uk-email/drafts/${noEmailDraft.id}/approve`)
    .set('x-csrf-token', founder.csrf)
    .send({ approvedByFounder: true, approvalText: 'I approve sending this draft to an unverified recipient.' });
  assert.equal(approveUnverified.status, 409);
  assert.equal(approveUnverified.body.error, 'RECIPIENT_NOT_VERIFIED');

  const approveWithoutFlag = await founder.agent
    .post(`/api/uk-email/drafts/${ukesDraft.id}/approve`)
    .set('x-csrf-token', founder.csrf)
    .send({ approvalText: 'Approval without explicit true flag should fail.' });
  assert.equal(approveWithoutFlag.status, 403);

  const sendBeforeApproval = await founder.agent
    .post(`/api/uk-email/drafts/${ukesDraft.id}/send`)
    .set('x-csrf-token', founder.csrf)
    .send({ approvedByFounder: true });
  assert.equal(sendBeforeApproval.status, 409);
  assert.equal(sendBeforeApproval.body.error, 'DRAFT_NOT_APPROVED');
  assert.equal(sendCalls, 0);
  assert.equal(draftCreateCalls, 0);

  const approved = await founder.agent
    .post(`/api/uk-email/drafts/${ukesDraft.id}/approve`)
    .set('x-csrf-token', founder.csrf)
    .send({
      approvedByFounder: true,
      approvalText: 'I reviewed the recipient, subject and body and explicitly approve sending this email.',
    });
  assert.equal(approved.status, 200, JSON.stringify(approved.body));
  assert.equal(approved.body.draft.status, 'APPROVED');

  const sync = await founder.agent
    .post(`/api/uk-email/drafts/${ukesDraft.id}/sync`)
    .set('x-csrf-token', founder.csrf)
    .send({});
  assert.equal(sync.status, 200, JSON.stringify(sync.body));
  assert.equal(sync.body.draft.providerDraftId, 'gmail-draft-1');
  assert.equal(draftCreateCalls, 1);

  const sendWithoutFlag = await founder.agent
    .post(`/api/uk-email/drafts/${ukesDraft.id}/send`)
    .set('x-csrf-token', founder.csrf)
    .send({});
  assert.equal(sendWithoutFlag.status, 403);
  assert.equal(sendCalls, 0);

  const sent = await founder.agent
    .post(`/api/uk-email/drafts/${ukesDraft.id}/send`)
    .set('x-csrf-token', founder.csrf)
    .send({ approvedByFounder: true });
  assert.equal(sent.status, 200, JSON.stringify(sent.body));
  assert.equal(sent.body.status, 'SENT_NOT_CONFIRMED');
  assert.equal(sent.body.deliveryConfirmed, false);
  assert.equal(sent.body.messageId, 'gmail-message-1');
  assert.equal(sent.body.draft.status, 'SENT');
  assert.equal(sent.body.draft.deliveryStatus, 'ACCEPTED_BY_PROVIDER');
  assert.equal(sendCalls, 1);

  const replaySend = await founder.agent
    .post(`/api/uk-email/drafts/${ukesDraft.id}/send`)
    .set('x-csrf-token', founder.csrf)
    .send({ approvedByFounder: true });
  assert.equal(replaySend.status, 200);
  assert.equal(replaySend.body.messageId, 'gmail-message-1');
  assert.equal(sendCalls, 1, 'idempotent replay must not call provider twice');

  const outbound = await baseCtx.db.query(
    `SELECT provider_message_id, delivery_status FROM email_messages
     WHERE user_id = $1 AND direction = 'outbound'`,
    [founder.userId]
  );
  assert.equal(outbound.rows.length, 1);
  assert.equal(outbound.rows[0].delivery_status, 'ACCEPTED_BY_PROVIDER');

  const syncReplies = await founder.agent
    .post('/api/uk-email/replies/sync')
    .set('x-csrf-token', founder.csrf)
    .send({});
  assert.equal(syncReplies.status, 200, JSON.stringify(syncReplies.body));
  assert.equal(syncReplies.body.newReplies, 1);

  const replies = await founder.agent.get('/api/uk-email/replies');
  assert.equal(replies.status, 200);
  const inbound = replies.body.messages.find(
    (message: { direction: string }) => message.direction === 'inbound'
  );
  assert.equal(inbound.classification, 'request_for_documents');
  assert.match(inbound.body, /business plan and financial documents/);
  assert.match(inbound.subject, /AIGAMERIA/);

  const webhook = await request(app)
    .post('/api/uk-email/webhooks/gmail?token=gmail-webhook-token')
    .send({
      message: {
        data: Buffer.from(
          JSON.stringify({ emailAddress: 'founder@gmail.com', historyId: '12345' }),
          'utf8'
        ).toString('base64'),
        messageId: 'pubsub-1',
      },
    });
  assert.equal(webhook.status, 200);
  assert.equal(webhook.body.accepted, true);
  const badWebhook = await request(app)
    .post('/api/uk-email/webhooks/gmail?token=wrong')
    .send({ message: { data: 'e30=' } });
  assert.equal(badWebhook.status, 403);

  const disconnect = await founder.agent
    .post('/api/uk-email/disconnect')
    .set('x-csrf-token', founder.csrf)
    .send({});
  assert.equal(disconnect.status, 200);
  assert.equal(disconnect.body.disconnected, 1);
  const afterDisconnect = await founder.agent.get('/api/uk-email/status');
  assert.equal(afterDisconnect.body.status, 'CONFIGURED_NOT_CONNECTED');
});

function ctxDb(ctx: TestContext) {
  return ctx.db;
}

test('Outlook OAuth uses Graph draft/send flow, validates webhook clientState and refreshes expired access tokens', async () => {
  let graphSendCalls = 0;
  let refreshCalls = 0;
  let currentAccessToken = 'outlook-access-1';
  let graphMessageId = 'graph-message-1';
  const mockFetch: typeof fetch = async (url, init) => {
    const target = String(url);
    if (target.includes('login.microsoftonline.com/common/oauth2/v2.0/token')) {
      const body = String(init?.body ?? '');
      if (body.includes('grant_type=refresh_token')) {
        refreshCalls += 1;
        currentAccessToken = 'outlook-access-2';
        return jsonResponse({
          access_token: 'outlook-access-2',
          refresh_token: 'outlook-refresh-2',
          expires_in: 3600,
        });
      }
      assert.match(body, /grant_type=authorization_code/);
      return jsonResponse({
        access_token: 'outlook-access-1',
        refresh_token: 'outlook-refresh-1',
        expires_in: 3600,
        scope: 'offline_access Mail.Send Mail.ReadWrite User.Read',
      });
    }
    if (target.includes('/me?$select=id,mail,userPrincipalName')) {
      assert.equal(
        (init?.headers as Record<string, string>).Authorization,
        `Bearer ${currentAccessToken}`
      );
      return jsonResponse({ id: 'ms-user-1', mail: 'founder@outlook.com', userPrincipalName: 'founder@outlook.com' });
    }
    if (target.endsWith('/me/messages') && init?.method === 'POST') {
      graphSendCalls += 1;
      const payload = JSON.parse(String(init?.body)) as {
        toRecipients: { emailAddress: { address: string } }[];
        body: { content: string };
      };
      assert.equal(payload.toRecipients[0].emailAddress.address, 'info@ukesapp.co.uk');
      assert.match(payload.body.content, /AIGAMERIA/);
      graphMessageId = `graph-message-${graphSendCalls}`;
      return jsonResponse({ id: graphMessageId, conversationId: 'graph-conv-1' }, 201);
    }
    if (target.endsWith(`/me/messages/${graphMessageId}/send`)) {
      return jsonResponse({}, 202);
    }
    if (target.includes('/me/mailFolders/inbox/messages')) {
      return jsonResponse({
        value: [
          {
            id: 'outlook-inbound-1',
            conversationId: 'graph-conv-1',
            from: { emailAddress: { address: 'partner@example.org' } },
            toRecipients: [{ emailAddress: { address: 'founder@outlook.com' } }],
            subject: 'Re: AIGAMERIA enquiry',
            body: { contentType: 'text', content: 'We are interested. Please share your application pack by 20 Jan 2027.' },
            bodyPreview: 'We are interested.',
            receivedDateTime: '2026-12-24T11:00:00.000Z',
          },
        ],
      });
    }
    throw new Error(`Unexpected Outlook mock URL: ${target}`);
  };
  const email = new EmailService(baseCtx.db, baseCtx.config, { fetchImpl: mockFetch });
  const app = createApp({ config: baseCtx.config, db: baseCtx.db, emailService: email });
  const founder = await registerFounder(app, 'outlook@example.com');

  const state = await startOAuthAndCaptureState(founder.agent, 'outlook');
  const callback = await request(app)
    .get('/api/uk-email/oauth/outlook/callback')
    .query({ code: 'oauth-code-outlook', state, format: 'json' })
    .set('Accept', 'application/json');
  assert.equal(callback.status, 200, JSON.stringify(callback.body));
  assert.equal(callback.body.emailAddress, 'founder@outlook.com');

  const prepared = await founder.agent
    .post('/api/uk-email/drafts/prepare')
    .set('x-csrf-token', founder.csrf)
    .send({});
  assert.equal(prepared.status, 200);
  const ukesDraft = prepared.body.drafts.find((draft: { opportunityId: string }) => draft.opportunityId === 'ukes');
  assert.ok(ukesDraft);

  const approved = await founder.agent
    .post(`/api/uk-email/drafts/${ukesDraft.id}/approve`)
    .set('x-csrf-token', founder.csrf)
    .send({
      approvedByFounder: true,
      approvalText: 'I reviewed this Outlook outreach draft and explicitly approve sending it.',
    });
  assert.equal(approved.status, 200);

  const sent = await founder.agent
    .post(`/api/uk-email/drafts/${ukesDraft.id}/send`)
    .set('x-csrf-token', founder.csrf)
    .send({ approvedByFounder: true });
  assert.equal(sent.status, 200, JSON.stringify(sent.body));
  assert.equal(sent.body.draft.provider, 'outlook');
  assert.equal(sent.body.draft.providerMessageId, 'graph-message-1');
  assert.equal(sent.body.deliveryConfirmed, false);
  assert.equal(graphSendCalls, 1);

  await baseCtx.db.query(
    `UPDATE email_accounts SET token_expires_at = now() - interval '1 hour'
     WHERE user_id = $1 AND provider = 'outlook'`,
    [founder.userId]
  );
  const synced = await founder.agent
    .post('/api/uk-email/replies/sync')
    .set('x-csrf-token', founder.csrf)
    .send({});
  assert.equal(synced.status, 200, JSON.stringify(synced.body));
  assert.equal(synced.body.newReplies, 1);
  assert.equal(refreshCalls, 1, 'expired access token should be refreshed server-side');
  const refreshed = await baseCtx.db.query(
    `SELECT status, last_refreshed_at FROM email_accounts WHERE user_id = $1 AND provider = 'outlook'`,
    [founder.userId]
  );
  assert.equal(refreshed.rows[0].status, 'CONNECTED');
  assert.ok(refreshed.rows[0].last_refreshed_at);

  const validation = await request(app)
    .get('/api/uk-email/webhooks/outlook')
    .query({ validationToken: 'graph-validation-token' });
  assert.equal(validation.status, 200);
  assert.equal(validation.text, 'graph-validation-token');

  const badWebhook = await request(app)
    .post('/api/uk-email/webhooks/outlook')
    .send({ value: [{ clientState: 'wrong', resource: '/users/ms-user-1/messages/abc' }] });
  assert.equal(badWebhook.status, 403);

  const goodWebhook = await request(app)
    .post('/api/uk-email/webhooks/outlook')
    .send({
      value: [
        {
          clientState: 'outlook-client-state',
          changeType: 'created',
          resource: '/users/ms-user-1/messages/new-1',
        },
      ],
    });
  assert.equal(goodWebhook.status, 200);
  assert.equal(goodWebhook.body.accepted, true);
});

test('missing OAuth configuration reports BLOCKED, never fakes send, and drafts remain user-isolated', async () => {
  const noOauthCtx = await createTestContext({
    GOOGLE_OAUTH_CLIENT_ID: '',
    GOOGLE_OAUTH_CLIENT_SECRET: '',
    MICROSOFT_OAUTH_CLIENT_ID: '',
    MICROSOFT_OAUTH_CLIENT_SECRET: '',
  });
  const app = createApp({ config: noOauthCtx.config, db: noOauthCtx.db });
  const founder = await registerFounder(app, 'blocked@example.com');
  const other = await registerFounder(app, 'blocked-other@example.com');
  try {
    const status = await founder.agent.get('/api/uk-email/status');
    assert.equal(status.status, 200);
    assert.equal(status.body.status, 'BLOCKED');
    assert.ok(status.body.missingConfiguration.some((item: string) => item.includes('GOOGLE_OAUTH_CLIENT_ID')));

    const start = await founder.agent.get('/api/uk-email/oauth/gmail/start').redirects(0);
    assert.equal(start.status, 503);
    assert.equal(start.body.error, 'EMAIL_PROVIDER_NOT_CONFIGURED');

    const prepared = await founder.agent
      .post('/api/uk-email/drafts/prepare')
      .set('x-csrf-token', founder.csrf)
      .send({});
    assert.equal(prepared.status, 200);
    const ukesDraft = prepared.body.drafts.find((draft: { opportunityId: string }) => draft.opportunityId === 'ukes');
    assert.ok(ukesDraft);

    const approve = await founder.agent
      .post(`/api/uk-email/drafts/${ukesDraft.id}/approve`)
      .set('x-csrf-token', founder.csrf)
      .send({
        approvedByFounder: true,
        approvalText: 'I approve this draft, but no provider is connected.',
      });
    assert.equal(approve.status, 200);

    const send = await founder.agent
      .post(`/api/uk-email/drafts/${ukesDraft.id}/send`)
      .set('x-csrf-token', founder.csrf)
      .send({ approvedByFounder: true });
    assert.equal(send.status, 409);
    assert.equal(send.body.error, 'EMAIL_PROVIDER_NOT_CONNECTED');
    const stored = await noOauthCtx.db.query(
      'SELECT status, sent_at FROM email_drafts WHERE id = $1',
      [ukesDraft.id]
    );
    assert.equal(stored.rows[0].status, 'APPROVED');
    assert.equal(stored.rows[0].sent_at, null);

    const crossList = await other.agent.get('/api/uk-email/drafts');
    assert.equal(crossList.status, 200);
    assert.equal(crossList.body.drafts.length, 0);
    const crossUpdate = await other.agent
      .put(`/api/uk-email/drafts/${ukesDraft.id}`)
      .set('x-csrf-token', other.csrf)
      .send({ subject: 'AIGAMERIA cross-user attempt', body: 'AIGAMERIA cross-user attempt body with enough characters.' });
    assert.equal(crossUpdate.status, 404);
    const crossSend = await other.agent
      .post(`/api/uk-email/drafts/${ukesDraft.id}/send`)
      .set('x-csrf-token', other.csrf)
      .send({ approvedByFounder: true });
    assert.equal(crossSend.status, 404);
  } finally {
    await noOauthCtx.db.close();
  }
});
