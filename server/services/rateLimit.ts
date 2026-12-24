import type { Queryable } from '../db/database';
import { HttpError } from '../http/errors';

export interface RateLimitResult {
  allowed: boolean;
  count: number;
  limit: number;
  retryAfterSeconds: number;
}

export async function consumeRateLimit(
  db: Queryable,
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const result = await db.query<{ count: number; retry_after: number }>(
    `INSERT INTO rate_limits (key, window_start, count)
     VALUES ($1, to_timestamp(floor(extract(epoch from now()) / $3) * $3), 1)
     ON CONFLICT (key) DO UPDATE SET
       window_start = EXCLUDED.window_start,
       count = CASE
         WHEN rate_limits.window_start = EXCLUDED.window_start THEN rate_limits.count + 1
         ELSE 1
       END
     RETURNING count,
       GREATEST(1, ceil(extract(epoch from (window_start + ($3::double precision * interval '1 second') - now()))))::int AS retry_after`,
    [key, windowSeconds, windowSeconds]
  );
  const row = result.rows[0];
  const count = Number(row?.count ?? 1);
  return {
    allowed: count <= limit,
    count,
    limit,
    retryAfterSeconds: Math.max(1, Number(row?.retry_after ?? windowSeconds)),
  };
}

export async function enforceRateLimit(
  db: Queryable,
  key: string,
  limit: number,
  windowSeconds: number
): Promise<void> {
  const result = await consumeRateLimit(db, key, limit, windowSeconds);
  if (!result.allowed) {
    throw new HttpError(429, 'Too many requests. Try again later.', 'RATE_LIMITED', {
      retryAfterSeconds: result.retryAfterSeconds,
    });
  }
}
