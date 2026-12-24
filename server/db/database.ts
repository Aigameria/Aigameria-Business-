import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool, type PoolClient, type QueryResultRow } from 'pg';
import type { ServerConfig } from '../config';

export interface Queryable {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[]
  ): Promise<{ rows: T[]; rowCount: number | null }>;
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super('DATABASE_URL is not configured');
    this.name = 'DatabaseNotConfiguredError';
  }
}

export class Database {
  private readonly pool: Pool | null;

  constructor(private readonly config: Pick<ServerConfig, 'databaseUrl' | 'databaseSsl'>) {
    this.pool = config.databaseUrl
      ? new Pool({
          connectionString: config.databaseUrl,
          ssl: config.databaseSsl ? { rejectUnauthorized: false } : undefined,
          max: 10,
          idleTimeoutMillis: 30_000,
          connectionTimeoutMillis: 10_000,
        })
      : null;
  }

  get configured(): boolean {
    return this.pool !== null;
  }

  private requirePool(): Pool {
    if (!this.pool) throw new DatabaseNotConfiguredError();
    return this.pool;
  }

  async query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params: unknown[] = []
  ): Promise<{ rows: T[]; rowCount: number | null }> {
    return this.requirePool().query<T>(text, params);
  }

  async withTransaction<T>(fn: (client: Queryable) => Promise<T>): Promise<T> {
    const client: PoolClient = await this.requirePool().connect();
    try {
      await client.query('BEGIN');
      const result = await fn(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async healthCheck(): Promise<{ ok: boolean; detail: string }> {
    if (!this.pool) return { ok: false, detail: 'DATABASE_URL is not configured' };
    try {
      await this.pool.query('SELECT 1');
      return { ok: true, detail: 'PostgreSQL reachable' };
    } catch (error) {
      return {
        ok: false,
        detail: error instanceof Error ? error.message : 'PostgreSQL unreachable',
      };
    }
  }

  async close(): Promise<void> {
    if (this.pool) await this.pool.end();
  }

  async migrate(): Promise<{ applied: string[] }> {
    const pool = this.requirePool();
    await pool.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations');
    const files = (await readdir(dir)).filter((file) => file.endsWith('.sql')).sort();
    const applied: string[] = [];
    for (const file of files) {
      const existing = await pool.query('SELECT 1 FROM schema_migrations WHERE id = $1', [file]);
      if ((existing.rowCount ?? 0) > 0) continue;
      const sql = await readFile(path.join(dir, file), 'utf8');
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (id) VALUES ($1)', [file]);
        await client.query('COMMIT');
        applied.push(file);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    }
    return { applied };
  }
}
