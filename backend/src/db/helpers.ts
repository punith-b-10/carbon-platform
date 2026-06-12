import type { Database, SqlValue } from 'sql.js';

type Params = SqlValue[];

export function dbGet<T>(db: Database, sql: string, ...params: unknown[]): T | undefined {
  const stmt = db.prepare(sql);
  stmt.bind(params as Params);
  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as T;
    stmt.free();
    return row;
  }
  stmt.free();
  return undefined;
}

export function dbAll<T>(db: Database, sql: string, ...params: unknown[]): T[] {
  const stmt = db.prepare(sql);
  stmt.bind(params as Params);
  const rows: T[] = [];
  while (stmt.step()) rows.push(stmt.getAsObject() as unknown as T);
  stmt.free();
  return rows;
}

export function dbRun(db: Database, sql: string, ...params: unknown[]): void {
  db.run(sql, params as Params);
}
