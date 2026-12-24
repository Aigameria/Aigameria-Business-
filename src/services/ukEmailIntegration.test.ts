import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UK_EMAIL_PROVIDERS,
  UK_EMAIL_REQUIRED_ENDPOINTS,
  buildUkEmailSendRequest,
  classifyUkReply,
  readUkEmailIntegrationStatus,
  scheduleUkFollowUp,
  sendApprovedUkEmail,
  validateUkEmailSendApproval,
} from './ukEmailIntegration';
import { UK_OPPORTUNITIES, buildUkOutreachDraft } from '../data/ukOpportunities';

test('email integration reports blocked accurately with Gmail and Outlook configuration requirements', () => {
  const status = readUkEmailIntegrationStatus({});
  assert.equal(status.status, 'BLOCKED');
  assert.equal(status.emailsSent, 0);
  assert.equal(status.repliesReceived, 0);
  assert.equal(status.providers.length, 2);
  assert.ok(status.missingConfiguration.some((item) => item.includes('GOOGLE_OAUTH_CLIENT_ID')));
  assert.ok(status.missingConfiguration.some((item) => item.includes('MICROSOFT_OAUTH_CLIENT_SECRET')));
  assert.ok(UK_EMAIL_REQUIRED_ENDPOINTS.includes('POST /api/uk-email/send'));
  assert.ok(UK_EMAIL_PROVIDERS[0].scopes.some((scope) => scope.includes('gmail.send')));
  assert.ok(UK_EMAIL_PROVIDERS[1].scopes.some((scope) => scope.includes('Mail.Send')));
  const configured = readUkEmailIntegrationStatus({ VITE_UK_EMAIL_API_BASE: 'https://api.example.test' });
  assert.equal(configured.status, 'CONFIGURED_NOT_VERIFIED');
  assert.equal(configured.baseUrl, 'https://api.example.test');
});

test('sending requires explicit founder approval and never fakes delivery', async () => {
  const opportunity = UK_OPPORTUNITIES.find((item) => item.id === 'ukes')!;
  const draft = buildUkOutreachDraft(opportunity);
  const blocked = readUkEmailIntegrationStatus({});
  const issues = validateUkEmailSendApproval({ draft, approvedByFounder: false, integration: blocked });
  assert.ok(issues.some((issue) => issue.includes('Explicit founder approval')));
  assert.ok(issues.some((issue) => issue.includes('blocked')));
  const result = await sendApprovedUkEmail(draft, { approvedByFounder: false, integration: blocked });
  assert.equal(result.status, 'BLOCKED');
  assert.equal(result.deliveryConfirmed, false);

  const integration = readUkEmailIntegrationStatus({ VITE_UK_EMAIL_API_BASE: 'https://api.example.test' });
  let requestedUrl = '';
  let requestBody: Record<string, unknown> = {};
  const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
    requestedUrl = String(url);
    requestBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
    return new Response(JSON.stringify({ messageId: 'MSG-1', deliveryConfirmed: true, providerResponse: '250 OK' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }) as typeof fetch;
  const sent = await sendApprovedUkEmail(draft, { approvedByFounder: true, integration, fetchImpl });
  assert.equal(requestedUrl, 'https://api.example.test/api/uk-email/send');
  assert.equal(requestBody.opportunityId, 'ukes');
  assert.ok(String(requestBody.idempotencyKey).includes('ukes:'));
  assert.equal(requestBody.approvedByFounder, true);
  assert.equal(sent.status, 'DELIVERED_CONFIRMED');
  assert.equal(sent.deliveryConfirmed, true);
  const request = buildUkEmailSendRequest(draft);
  assert.ok(request.idempotencyKey.includes('ukes:'));
  assert.ok(request.attachments.length > 0);
});

test('reply classification and follow-up scheduling distinguish auto-replies and actual deadlines', () => {
  const auto = classifyUkReply('Automatic reply: Out of office', 'I am on leave until 2027-01-05.');
  assert.equal(auto.classification, 'auto_reply_or_out_of_office');
  assert.equal(auto.replyIsActual, false);
  assert.ok(auto.detectedDeadlines.includes('2027-01-05'));
  const docs = classifyUkReply('Next steps', 'Please send your business plan and financial documents by 15 Jan 2027.');
  assert.equal(docs.classification, 'request_for_documents');
  assert.ok(docs.extractedRequests.length > 0);
  assert.ok(docs.detectedDeadlines.includes('15 Jan 2027'));
  const decline = classifyUkReply('Your enquiry', 'Unfortunately we are unable to support your application at this stage.');
  assert.equal(decline.classification, 'not_eligible_or_decline');
  assert.equal(scheduleUkFollowUp('2026-12-22T00:00:00.000Z', 7), '2026-12-29T00:00:00.000Z');
});
