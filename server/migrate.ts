import 'dotenv/config';
import { loadConfig } from './config';
import { Database } from './db/database';

async function main(): Promise<void> {
  const config = loadConfig();
  const db = new Database(config);
  if (!db.configured) {
    console.error('DATABASE_URL is required to run migrations.');
    process.exit(1);
  }
  const result = await db.migrate();
  console.log(
    result.applied.length > 0
      ? `Applied migrations: ${result.applied.join(', ')}`
      : 'Database already up to date.'
  );
  await db.close();
}

main().catch((error) => {
  console.error('Migration failed:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});
