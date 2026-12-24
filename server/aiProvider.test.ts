import test from 'node:test';
import assert from 'node:assert/strict';
import { AiProviderService, extractJsonObject } from './services/aiProvider';

const baseProvider = {
  name: 'openai' as const,
  baseUrl: 'https://mock.ai/v1',
  model: 'mock-model',
  apiKey: 'test-key',
  timeoutMs: 2000,
  maxRetries: 2,
};

test('AI provider health reports BLOCKED when no credentials are configured', async () => {
  const ai = new AiProviderService({ ai: null, aiFallback: null });
  assert.equal(ai.configured, false);
  const health = await ai.health();
  assert.equal(health.status, 'BLOCKED');
  const completion = await ai.complete({ system: 's', user: 'u' });
  assert.equal(completion.ok, false);
  assert.equal(completion.status, 'BLOCKED');
});

test('AI provider retries retryable failures and returns a successful completion', async () => {
  let calls = 0;
  const fetchImpl: typeof fetch = async () => {
    calls += 1;
    if (calls < 3) return new Response('temporary failure', { status: 503 });
    return new Response(
      JSON.stringify({
        choices: [{ message: { content: '{"ok":true}' } }],
        usage: { prompt_tokens: 12, completion_tokens: 4 },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };
  const sleeps: number[] = [];
  const ai = new AiProviderService(
    { ai: baseProvider, aiFallback: null },
    { fetchImpl, sleepImpl: async (ms) => { sleeps.push(ms); }, retryBaseMs: 10 }
  );
  const result = await ai.complete({ system: 'system', user: 'user', expectsJson: true });
  assert.equal(result.ok, true);
  assert.equal(calls, 3);
  assert.deepEqual(sleeps, [10, 20]);
  assert.equal(result.usage.inputTokens, 12);
  assert.deepEqual(extractJsonObject(result.text), { ok: true });
});

test('AI provider does not retry non-retryable 400 errors and reports the error honestly', async () => {
  let calls = 0;
  const fetchImpl: typeof fetch = async () => {
    calls += 1;
    return new Response('bad request', { status: 400 });
  };
  const ai = new AiProviderService(
    { ai: baseProvider, aiFallback: null },
    { fetchImpl, sleepImpl: async () => undefined }
  );
  const result = await ai.complete({ system: 'system', user: 'user' });
  assert.equal(result.ok, false);
  assert.equal(result.status, 'PROVIDER_ERROR');
  assert.equal(calls, 1);
  assert.match(result.error ?? '', /HTTP 400/);
});

test('AI provider falls back to the configured second provider when the primary fails', async () => {
  const calls: string[] = [];
  const fetchImpl: typeof fetch = async (url) => {
    calls.push(String(url));
    if (String(url).includes('primary.ai')) {
      return new Response('down', { status: 503 });
    }
    return new Response(
      JSON.stringify({ choices: [{ message: { content: 'fallback answer' } }] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };
  const ai = new AiProviderService(
    {
      ai: { ...baseProvider, baseUrl: 'https://primary.ai/v1', maxRetries: 0 },
      aiFallback: { ...baseProvider, baseUrl: 'https://fallback.ai/v1', model: 'fallback-model', maxRetries: 0 },
    },
    { fetchImpl, sleepImpl: async () => undefined }
  );
  const result = await ai.complete({ system: 'system', user: 'user' });
  assert.equal(result.ok, true);
  assert.equal(result.fallbackUsed, true);
  assert.equal(result.text, 'fallback answer');
  assert.equal(calls.some((url) => url.includes('fallback.ai')), true);
});

test('AI provider health calls the provider models endpoint and validates credentials', async () => {
  const urls: string[] = [];
  const fetchImpl: typeof fetch = async (url, init) => {
    urls.push(String(url));
    assert.equal((init?.headers as Record<string, string>).Authorization, 'Bearer test-key');
    return new Response(JSON.stringify({ data: [] }), { status: 200 });
  };
  const ai = new AiProviderService({ ai: baseProvider, aiFallback: null }, { fetchImpl });
  const health = await ai.health();
  assert.equal(health.status, 'OK');
  assert.equal(urls[0], 'https://mock.ai/v1/models');
});

test('AI streaming parses OpenAI-compatible SSE data frames', async () => {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode('data: {"choices":[{"delta":{"content":"Hel"}}]}\n\n'));
      controller.enqueue(encoder.encode('data: {"choices":[{"delta":{"content":"lo"}}]}\n\n'));
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    },
  });
  const fetchImpl: typeof fetch = async () => new Response(stream, { status: 200 });
  const ai = new AiProviderService({ ai: baseProvider, aiFallback: null }, { fetchImpl });
  let text = '';
  for await (const chunk of ai.stream({ system: 's', user: 'u' })) text += chunk;
  assert.equal(text, 'Hello');
});
