import { defineConfig, devices } from '@playwright/test';

const serverMode = process.env.E2E_SERVER_MODE === 'server';
const serverUrl = 'http://127.0.0.1:4173';
const inheritedEnv: Record<string, string> = Object.fromEntries(
  Object.entries(process.env).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string'
  )
);

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 12_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: serverUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: serverMode
    ? {
        command: 'npm start',
        url: `${serverUrl}/api/health`,
        reuseExistingServer: false,
        timeout: 120_000,
        env: {
          ...inheritedEnv,
          NODE_ENV: 'production',
          PORT: '4173',
          SERVE_STATIC: 'true',
          AUTO_MIGRATE: 'true',
          COOKIE_SECURE: 'false',
          COOKIE_SAME_SITE: 'Lax',
          DATABASE_SSL: 'false',
          APP_BASE_URL: serverUrl,
          APP_ORIGIN: serverUrl,
          UK_ENCRYPTION_KEY:
            process.env.UK_ENCRYPTION_KEY ?? 'BwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwc=',
        },
      }
    : {
        command: 'npm run preview -- --host 127.0.0.1 --port 4173',
        url: serverUrl,
        reuseExistingServer: true,
        timeout: 120_000,
      },
  projects: [
    {
      name: 'desktop-chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 1000 },
      },
    },
    {
      name: 'mobile-chromium',
      use: {
        ...devices['Pixel 7'],
      },
    },
  ],
});
