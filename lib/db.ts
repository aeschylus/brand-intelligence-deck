/**
 * Database connection.
 *
 * Uses @neondatabase/serverless in production (Vercel/edge) for HTTP-based
 * Postgres access with no persistent TCP connections.
 * Falls back to standard pg Pool in local Node.js dev.
 *
 * The module exports a single `query` function with the same interface
 * in both environments, so callers don't need to care about the environment.
 */

import { Pool } from "pg";

let _pool: Pool | null = null;

const getPool = (): Pool => {
  if (!_pool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL environment variable is not set");
    _pool = new Pool({ connectionString: url, ssl: { rejectUnauthorized: false } });
  }
  return _pool;
};

export type QueryResult<T = Record<string, unknown>> = { rows: T[] };

export const query = async <T = Record<string, unknown>>(
  text: string,
  values?: unknown[]
): Promise<QueryResult<T>> => {
  const pool = getPool();
  const result = await pool.query(text, values);
  return { rows: result.rows as T[] };
};

/** Tagged template literal helper for SQL queries */
export const sql = async <T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
): Promise<T[]> => {
  // Build parameterized query from template literal
  let text = "";
  const params: unknown[] = [];
  strings.forEach((str, i) => {
    text += str;
    if (i < values.length) {
      const val = values[i];
      // Handle arrays (for Postgres array params like TEXT[])
      if (Array.isArray(val)) {
        params.push(val);
        text += `$${params.length}`;
      } else {
        params.push(val);
        text += `$${params.length}`;
      }
    }
  });
  const result = await query<T>(text, params);
  return result.rows;
};
