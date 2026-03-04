import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

function getDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL not set');
  const sql = neon(databaseUrl);
  return drizzle(sql, { schema });
}

type DbInstance = ReturnType<typeof getDb>;

let _db: DbInstance | null = null;

export function db(): DbInstance {
  if (!_db) _db = getDb();
  return _db;
}

export type DB = DbInstance;
