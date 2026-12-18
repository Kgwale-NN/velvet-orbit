import { Pool } from 'pg';
import type { DatabaseSync } from 'node:sqlite';
import { initialize } from './database.ts';

type Value = string | number;
type Query = (sql: string, values: Value[]) => Promise<{
  rows: Record<string, unknown>[];
  rowCount: number | null;
}>;

// Keep the same parameterized statements in the local and hosted app.
export function postgresDatabase(query: Query) {
  return {
    async exec(sql: string) { await query(sql, []); },
    prepare(sql: string) {
      let index = 0;
      const statement = sql.replace(/\?/g, () => '$' + ++index);
      return {
        async get(...values: Value[]) { return (await query(statement, values)).rows[0]; },
        async all(...values: Value[]) { return (await query(statement, values)).rows; },
        async run(...values: Value[]) {
          return { changes: (await query(statement, values)).rowCount ?? 0 };
        },
      };
    },
  };
}

export type Database = DatabaseSync | ReturnType<typeof postgresDatabase>;

export async function openPostgres(connectionString: string) {
  const pool = new Pool({ connectionString, max: 5, connectionTimeoutMillis: 10000 });
  pool.on('error', () => console.error('Database connection interrupted.'));
  const client = await pool.connect();
  try {
    // All setup statements run on one connection, including the seed transaction.
    await initialize(postgresDatabase((sql, values) => client.query(sql, values)), true);
  } finally {
    client.release();
  }
  return postgresDatabase((sql, values) => pool.query(sql, values));
}
