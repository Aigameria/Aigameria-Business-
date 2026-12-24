import type { AiProviderConfig, ServerConfig } from '../config';
import { sha256Hex } from '../security/crypto';

export interface AiUsage {
  inputTokens?: number;
  outputTokens?: number;
}

export interface AiCompletionResult {
  ok: boolean;
  status: 'OK' | 'BLOCKED' | 'PROVIDER_ERROR';
  provider: string | null;
  model: string | null;
  text: string;
  latencyMs: number;
  usage: AiUsage;
  error?: string;
  fallbackUsed?: boolean;
}

export interface AiHealthResult {
  status: 'OK' | 'BLOCKED' | 'ERROR';
  provider: string | null;
  model: string | null;
  latencyMs: number;
  detail: string;
  fallbackConfigured: boolean;
}

export interface AiCompletionRequest {
  system: string;
  user: string;
  expectsJson?: boolean;
  maxOutputTokens?: number;
  signal?: AbortSignal;
}

type FetchLike = typeof fetch;

const sleep = (ms: number): Promise<void> =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

const extractErrorText = async (response: Response): Promise<string> => {
  try {
    const text = await response.text();
    return text.slice(0, 300);
  } catch {
    return '';
  }
};

const retryableStatus = (status: number): boolean =>
  status === 408 || status === 409 || status === 425 || status === 429 || status >= 500;

export class AiProviderService {
  private readonly primary: AiProviderConfig | null;
  private readonly fallback: AiProviderConfig | null;
  private readonly fetchImpl: FetchLike;
  private readonly sleepImpl: (ms: number) => Promise<void>;
  private readonly retryBaseMs: number;

  constructor(
    config: Pick<ServerConfig, 'ai' | 'aiFallback'>,
    options: {
      fetchImpl?: FetchLike;
      sleepImpl?: (ms: number) => Promise<void>;
      retryBaseMs?: number;
    } = {}
  ) {
    this.primary = config.ai;
    this.fallback = config.aiFallback;
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.sleepImpl = options.sleepImpl ?? sleep;
    this.retryBaseMs = options.retryBaseMs ?? 250;
  }

  get configured(): boolean {
    return this.primary !== null;
  }

  describe(): { configured: boolean; provider: string | null; model: string | null; fallbackConfigured: boolean } {
    return {
      configured: this.configured,
      provider: this.primary?.name ?? null,
      model: this.primary?.model ?? null,
      fallbackConfigured: this.fallback !== null,
    };
  }

  private endpoint(provider: AiProviderConfig): string {
    if (provider.name === 'gemini') {
      return `${provider.baseUrl}/models/${encodeURIComponent(provider.model)}:generateContent`;
    }
    return `${provider.baseUrl}/chat/completions`;
  }

  private healthEndpoint(provider: AiProviderConfig): string {
    return `${provider.baseUrl}/models`;
  }

  private async fetchWithTimeout(
    provider: AiProviderConfig,
    url: string,
    init: RequestInit,
    externalSignal?: AbortSignal
  ): Promise<Response> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), provider.timeoutMs);
    const onAbort = () => controller.abort();
    externalSignal?.addEventListener('abort', onAbort, { once: true });
    try {
      return await this.fetchImpl(url, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timeout);
      externalSignal?.removeEventListener('abort', onAbort);
    }
  }

  private async singleAttempt(
    provider: AiProviderConfig,
    request: AiCompletionRequest
  ): Promise<AiCompletionResult> {
    const startedAt = Date.now();
    if (provider.name === 'gemini') {
      const response = await this.fetchWithTimeout(
        provider,
        this.endpoint(provider),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': provider.apiKey,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: request.system }] },
            contents: [{ role: 'user', parts: [{ text: request.user }] }],
            generationConfig: {
              temperature: 0.1,
              maxOutputTokens: request.maxOutputTokens ?? 2400,
              responseMimeType: request.expectsJson ? 'application/json' : 'text/plain',
            },
          }),
        },
        request.signal
      );
      if (!response.ok) {
        const detail = await extractErrorText(response);
        const error = new Error(`Gemini HTTP ${response.status}${detail ? `: ${detail}` : ''}`);
        (error as Error & { status?: number }).status = response.status;
        throw error;
      }
      const payload = (await response.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
        usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
      };
      const text = (payload.candidates?.[0]?.content?.parts ?? [])
        .map((part) => part.text ?? '')
        .join('');
      return {
        ok: true,
        status: 'OK',
        provider: provider.name,
        model: provider.model,
        text,
        latencyMs: Date.now() - startedAt,
        usage: {
          inputTokens: payload.usageMetadata?.promptTokenCount,
          outputTokens: payload.usageMetadata?.candidatesTokenCount,
        },
      };
    }

    const response = await this.fetchWithTimeout(
      provider,
      this.endpoint(provider),
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${provider.apiKey}`,
        },
        body: JSON.stringify({
          model: provider.model,
          temperature: 0.1,
          max_tokens: request.maxOutputTokens ?? 2400,
          messages: [
            { role: 'system', content: request.system },
            { role: 'user', content: request.user },
          ],
          ...(request.expectsJson ? { response_format: { type: 'json_object' } } : {}),
        }),
      },
      request.signal
    );
    if (!response.ok) {
      const detail = await extractErrorText(response);
      const error = new Error(`AI provider HTTP ${response.status}${detail ? `: ${detail}` : ''}`);
      (error as Error & { status?: number }).status = response.status;
      throw error;
    }
    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    return {
      ok: true,
      status: 'OK',
      provider: provider.name,
      model: provider.model,
      text: payload.choices?.[0]?.message?.content ?? '',
      latencyMs: Date.now() - startedAt,
      usage: {
        inputTokens: payload.usage?.prompt_tokens,
        outputTokens: payload.usage?.completion_tokens,
      },
    };
  }

  private async withRetries(
    provider: AiProviderConfig,
    request: AiCompletionRequest
  ): Promise<AiCompletionResult> {
    let lastError = 'AI provider call failed';
    for (let attempt = 0; attempt <= provider.maxRetries; attempt += 1) {
      try {
        const result = await this.singleAttempt(provider, request);
        if (!result.text.trim()) throw new Error('AI provider returned an empty response');
        return result;
      } catch (cause) {
        const status =
          cause && typeof cause === 'object' && 'status' in cause
            ? Number((cause as { status?: unknown }).status)
            : undefined;
        lastError = cause instanceof Error ? cause.message : String(cause);
        const canRetry = status === undefined || retryableStatus(status);
        if (!canRetry || attempt === provider.maxRetries) break;
        await this.sleepImpl(this.retryBaseMs * 2 ** attempt);
      }
    }
    throw new Error(lastError);
  }

  async complete(request: AiCompletionRequest): Promise<AiCompletionResult> {
    if (!this.primary) {
      return {
        ok: false,
        status: 'BLOCKED',
        provider: null,
        model: null,
        text: '',
        latencyMs: 0,
        usage: {},
        error: 'No AI provider credentials are configured on the server.',
      };
    }
    const startedAt = Date.now();
    try {
      return await this.withRetries(this.primary, request);
    } catch (primaryError) {
      if (this.fallback) {
        try {
          const result = await this.withRetries(this.fallback, request);
          return {
            ...result,
            latencyMs: Date.now() - startedAt,
            fallbackUsed: true,
          };
        } catch (fallbackError) {
          return {
            ok: false,
            status: 'PROVIDER_ERROR',
            provider: this.primary.name,
            model: this.primary.model,
            text: '',
            latencyMs: Date.now() - startedAt,
            usage: {},
            error: `Primary: ${primaryError instanceof Error ? primaryError.message : String(primaryError)}; fallback: ${fallbackError instanceof Error ? fallbackError.message : String(fallbackError)}`,
            fallbackUsed: true,
          };
        }
      }
      return {
        ok: false,
        status: 'PROVIDER_ERROR',
        provider: this.primary.name,
        model: this.primary.model,
        text: '',
        latencyMs: Date.now() - startedAt,
        usage: {},
        error: primaryError instanceof Error ? primaryError.message : String(primaryError),
      };
    }
  }

  async health(): Promise<AiHealthResult> {
    if (!this.primary) {
      return {
        status: 'BLOCKED',
        provider: null,
        model: null,
        latencyMs: 0,
        detail: 'No AI provider credentials configured (AI_API_KEY/OPENAI_API_KEY/GEMINI_API_KEY).',
        fallbackConfigured: false,
      };
    }
    const startedAt = Date.now();
    try {
      const provider = this.primary;
      const headers: Record<string, string> =
        provider.name === 'gemini'
          ? { 'x-goog-api-key': provider.apiKey }
          : { Authorization: `Bearer ${provider.apiKey}` };
      const response = await this.fetchWithTimeout(provider, this.healthEndpoint(provider), {
        method: 'GET',
        headers,
      });
      if (!response.ok) {
        return {
          status: 'ERROR',
          provider: provider.name,
          model: provider.model,
          latencyMs: Date.now() - startedAt,
          detail: `Provider health endpoint returned HTTP ${response.status}.`,
          fallbackConfigured: this.fallback !== null,
        };
      }
      return {
        status: 'OK',
        provider: provider.name,
        model: provider.model,
        latencyMs: Date.now() - startedAt,
        detail: 'Provider credentials were accepted by the configured health endpoint.',
        fallbackConfigured: this.fallback !== null,
      };
    } catch (cause) {
      return {
        status: 'ERROR',
        provider: this.primary.name,
        model: this.primary.model,
        latencyMs: Date.now() - startedAt,
        detail: cause instanceof Error ? cause.message : String(cause),
        fallbackConfigured: this.fallback !== null,
      };
    }
  }

  /**
   * Streams text for OpenAI-compatible endpoints. Gemini uses its SSE endpoint.
   * If no credential is configured, yields an explicit error event object via throw.
   */
  async *stream(request: AiCompletionRequest): AsyncGenerator<string> {
    if (!this.primary) throw new Error('AI provider is not configured');
    const provider = this.primary;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), provider.timeoutMs);
    const onAbort = () => controller.abort();
    request.signal?.addEventListener('abort', onAbort, { once: true });
    try {
      const gemini = provider.name === 'gemini';
      const url = gemini
        ? `${provider.baseUrl}/models/${encodeURIComponent(provider.model)}:streamGenerateContent?alt=sse`
        : this.endpoint(provider);
      const headers: Record<string, string> = gemini
        ? { 'Content-Type': 'application/json', 'x-goog-api-key': provider.apiKey }
        : { 'Content-Type': 'application/json', Authorization: `Bearer ${provider.apiKey}` };
      const body = gemini
        ? {
            systemInstruction: { parts: [{ text: request.system }] },
            contents: [{ role: 'user', parts: [{ text: request.user }] }],
            generationConfig: { temperature: 0.1 },
          }
        : {
            model: provider.model,
            temperature: 0.1,
            stream: true,
            messages: [
              { role: 'system', content: request.system },
              { role: 'user', content: request.user },
            ],
          };
      const response = await this.fetchImpl(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        throw new Error(`AI provider stream failed with HTTP ${response.status}`);
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const data = line.slice(5).trim();
          if (!data || data === '[DONE]') continue;
          try {
            const parsed = JSON.parse(data) as {
              choices?: { delta?: { content?: string } }[];
              candidates?: { content?: { parts?: { text?: string }[] } }[];
            };
            const text = gemini
              ? (parsed.candidates?.[0]?.content?.parts ?? []).map((part) => part.text ?? '').join('')
              : parsed.choices?.[0]?.delta?.content ?? '';
            if (text) yield text;
          } catch {
            // Ignore malformed SSE heartbeat or provider metadata.
          }
        }
      }
    } finally {
      clearTimeout(timeout);
      request.signal?.removeEventListener('abort', onAbort);
    }
  }
}

export function hashAiInput(system: string, user: string): string {
  return sha256Hex(`${system}\n---\n${user}`);
}

export function extractJsonObject<T = unknown>(text: string): T {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const first = trimmed.indexOf('{');
    const last = trimmed.lastIndexOf('}');
    if (first >= 0 && last > first) {
      return JSON.parse(trimmed.slice(first, last + 1)) as T;
    }
    throw new Error('AI response was not valid JSON');
  }
}
