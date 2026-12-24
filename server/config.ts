export interface AiProviderConfig {
  name: 'openai' | 'gemini' | 'aigameria';
  baseUrl: string;
  model: string;
  apiKey: string;
  timeoutMs: number;
  maxRetries: number;
}

export interface ServerConfig {
  nodeEnv: string;
  isProduction: boolean;
  port: number;
  appOrigins: string[];
  databaseUrl: string | null;
  databaseSsl: boolean;
  sessionCookieName: string;
  sessionTtlHours: number;
  cookieSecure: boolean;
  cookieSameSite: 'Lax' | 'None' | 'Strict';
  encryptionKey: Buffer | null;
  uploadMaxBytes: number;
  uploadDir: string;
  requireMalwareScan: boolean;
  clamavHost: string | null;
  clamavPort: number;
  ocrEnabled: boolean;
  ai: AiProviderConfig | null;
  aiFallback: AiProviderConfig | null;
  gmail: {
    clientId: string;
    clientSecret: string;
    redirectUri: string;
    pubsubTopic: string | null;
    webhookToken: string | null;
  } | null;
  outlook: {
    clientId: string;
    clientSecret: string;
    redirectUri: string;
    webhookClientState: string | null;
  } | null;
  publicBaseUrl: string;
  serveStatic: boolean;
  autoMigrate: boolean;
}

const clean = (value: string | undefined): string => (value ?? '').trim();

const parseEncryptionKey = (raw: string): Buffer | null => {
  if (!raw) return null;
  try {
    const decoded = /^[0-9a-f]+$/i.test(raw) && raw.length === 64
      ? Buffer.from(raw, 'hex')
      : Buffer.from(raw, 'base64');
    return decoded.length === 32 ? decoded : null;
  } catch {
    return null;
  }
};

const parseBoolean = (value: string | undefined, fallback: boolean): boolean => {
  const normalized = clean(value).toLowerCase();
  if (!normalized) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(normalized);
};

const parseOrigins = (raw: string): string[] =>
  raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const readProvider = (
  env: NodeJS.ProcessEnv,
  prefix = ''
): AiProviderConfig | null => {
  const key = (suffix: string) => `${prefix}${suffix}`;
  const defaultProvider =
    clean(env[key('AI_API_KEY')]) || clean(env[key('API_KEY')])
      ? 'openai'
      : clean(env.OPENAI_API_KEY)
        ? 'openai'
        : clean(env.GEMINI_API_KEY)
          ? 'gemini'
          : clean(env.AIGAMERIA_AI_API_KEY)
            ? 'aigameria'
            : 'openai';
  const providerRaw = clean(env[key('AI_PROVIDER')]) || clean(env[key('PROVIDER')]) || defaultProvider;
  const normalized =
    providerRaw === 'gemini'
      ? 'gemini'
      : providerRaw === 'aigameria'
        ? 'aigameria'
        : 'openai';
  const apiKey =
    clean(env[key('AI_API_KEY')]) ||
    clean(env[key('API_KEY')]) ||
    (normalized === 'gemini'
      ? clean(env.GEMINI_API_KEY)
      : normalized === 'aigameria'
        ? clean(env.AIGAMERIA_AI_API_KEY)
        : clean(env.OPENAI_API_KEY));
  if (!apiKey) return null;
  const baseUrl =
    clean(env[key('AI_BASE_URL')]) ||
    clean(env[key('BASE_URL')]) ||
    (normalized === 'gemini'
      ? 'https://generativelanguage.googleapis.com/v1beta'
      : normalized === 'aigameria'
        ? clean(env.AIGAMERIA_AI_API_URL)
        : 'https://api.openai.com/v1');
  if (!baseUrl) return null;
  const model =
    clean(env[key('AI_MODEL')]) ||
    clean(env[key('MODEL')]) ||
    (normalized === 'gemini' ? 'gemini-2.5-flash' : normalized === 'aigameria' ? 'aigameria' : 'gpt-4.1-mini');
  return {
    name: normalized,
    baseUrl: baseUrl.replace(/\/$/, ''),
    model,
    apiKey,
    timeoutMs: Math.max(1000, Number(env.AI_TIMEOUT_MS) || 30_000),
    maxRetries: Math.max(0, Math.min(5, Number(env.AI_MAX_RETRIES) || 2)),
  };
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const isProduction = clean(env.NODE_ENV) === 'production';
  const databaseUrl = clean(env.DATABASE_URL) || null;
  const encryptionKey = parseEncryptionKey(
    clean(env.UK_ENCRYPTION_KEY) || clean(env.UK_EMAIL_TOKEN_ENCRYPTION_KEY)
  );
  const publicBaseUrl = (clean(env.APP_BASE_URL) || `http://localhost:${clean(env.PORT) || '8080'}`).replace(/\/$/, '');
  const rawOrigins = parseOrigins(clean(env.APP_ORIGIN) || clean(env.APP_BASE_URL) || 'http://localhost:5173,http://localhost:3000,http://localhost:4173');
  const appOrigins = Array.from(new Set([...rawOrigins, publicBaseUrl]));
  const sameSiteRaw = clean(env.COOKIE_SAME_SITE).toLowerCase();
  const cookieSameSite: ServerConfig['cookieSameSite'] =
    sameSiteRaw === 'none' ? 'None' : sameSiteRaw === 'strict' ? 'Strict' : 'Lax';
  const gmailConfigured =
    clean(env.GOOGLE_OAUTH_CLIENT_ID) && clean(env.GOOGLE_OAUTH_CLIENT_SECRET);
  const outlookConfigured =
    clean(env.MICROSOFT_OAUTH_CLIENT_ID) && clean(env.MICROSOFT_OAUTH_CLIENT_SECRET);
  return {
    nodeEnv: clean(env.NODE_ENV) || 'development',
    isProduction,
    port: Number(env.PORT) || 8080,
    appOrigins,
    databaseUrl,
    databaseSsl: parseBoolean(env.DATABASE_SSL, isProduction),
    sessionCookieName: clean(env.SESSION_COOKIE_NAME) || 'aigameria_session',
    sessionTtlHours: Math.max(1, Number(env.SESSION_TTL_HOURS) || 168),
    cookieSecure: parseBoolean(env.COOKIE_SECURE, isProduction || cookieSameSite === 'None'),
    cookieSameSite,
    encryptionKey,
    uploadMaxBytes: Math.max(1024, Number(env.UPLOAD_MAX_BYTES) || 15 * 1024 * 1024),
    uploadDir: clean(env.UPLOAD_DIR) || '',
    requireMalwareScan: parseBoolean(env.REQUIRE_MALWARE_SCAN, false),
    clamavHost: clean(env.CLAMAV_HOST) || null,
    clamavPort: Number(env.CLAMAV_PORT) || 3310,
    ocrEnabled: parseBoolean(env.OCR_ENABLED, true),
    ai: readProvider(env),
    aiFallback: readProvider(env, 'AI_FALLBACK_'),
    gmail: gmailConfigured
      ? {
          clientId: clean(env.GOOGLE_OAUTH_CLIENT_ID),
          clientSecret: clean(env.GOOGLE_OAUTH_CLIENT_SECRET),
          redirectUri:
            clean(env.GOOGLE_OAUTH_REDIRECT_URI) ||
            `${publicBaseUrl}/api/uk-email/oauth/gmail/callback`,
          pubsubTopic: clean(env.GMAIL_PUBLISHED_PUBSUB_TOPIC_OR_WEBHOOK_URL) || null,
          webhookToken: clean(env.GMAIL_WEBHOOK_TOKEN) || null,
        }
      : null,
    outlook: outlookConfigured
      ? {
          clientId: clean(env.MICROSOFT_OAUTH_CLIENT_ID),
          clientSecret: clean(env.MICROSOFT_OAUTH_CLIENT_SECRET),
          redirectUri:
            clean(env.MICROSOFT_OAUTH_REDIRECT_URI) ||
            `${publicBaseUrl}/api/uk-email/oauth/outlook/callback`,
          webhookClientState: clean(env.OUTLOOK_WEBHOOK_CLIENT_STATE) || clean(env.OUTLOOK_WEBHOOK_SECRET) || null,
        }
      : null,
    publicBaseUrl,
    serveStatic: parseBoolean(env.SERVE_STATIC, isProduction),
    autoMigrate: parseBoolean(env.AUTO_MIGRATE, false),
  };
}

export function describeConfiguration(config: ServerConfig) {
  return {
    database: config.databaseUrl ? 'configured_not_verified' : 'missing',
    encryptionKey: config.encryptionKey ? 'configured' : 'missing',
    ai: config.ai ? `${config.ai.name}:${config.ai.model}` : 'missing',
    aiFallback: config.aiFallback ? `${config.aiFallback.name}:${config.aiFallback.model}` : null,
    gmailOAuth: config.gmail ? 'configured_not_verified' : 'missing',
    outlookOAuth: config.outlook ? 'configured_not_verified' : 'missing',
    malwareScanning: config.clamavHost ? 'configured_not_verified' : 'not_configured',
    ocr: config.ocrEnabled ? 'configured_not_verified' : 'disabled',
    uploadMaxBytes: config.uploadMaxBytes,
  };
}
