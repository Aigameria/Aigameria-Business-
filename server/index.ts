import 'dotenv/config';
import { loadConfig } from './config';
import { Database } from './db/database';
import { createApp } from './app';

const config = loadConfig();
const db = new Database(config);

async function main(): Promise<void> {
  if (!db.configured) {
    console.warn(
      JSON.stringify({
        level: 'warn',
        event: 'server_started_configuration_missing',
        detail: 'DATABASE_URL is not configured; protected APIs will report BLOCKED.',
      })
    );
  } else if (config.autoMigrate) {
    const result = await db.migrate();
    console.info(
      JSON.stringify({ level: 'info', event: 'database_migrated', applied: result.applied })
    );
  }
  const app = createApp({ config, db });
  const server = app.listen(config.port, '0.0.0.0', () => {
    console.info(
      JSON.stringify({
        level: 'info',
        event: 'server_listening',
        port: config.port,
        nodeEnv: config.nodeEnv,
      })
    );
  });
  const shutdown = (signal: string) => {
    console.info(JSON.stringify({ level: 'info', event: 'server_shutdown', signal }));
    server.close(() => {
      void db.close().finally(() => process.exit(0));
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((error) => {
  console.error(
    JSON.stringify({
      level: 'error',
      event: 'server_start_failed',
      errorName: error instanceof Error ? error.name : 'UnknownError',
      errorCode:
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: unknown }).code)
          : undefined,
      errorMessage:
        error instanceof Error ? error.message.replace(/\s+/g, ' ').slice(0, 300) : String(error),
    })
  );
  process.exit(1);
});
