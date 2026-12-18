import { DatabaseSync } from 'node:sqlite';
import { setupCatalog } from '../services/catalog.ts';

import type { Database } from './postgres.ts';

export async function openDatabase(filename: string) {
  const db = new DatabaseSync(filename);
  await initialize(db, false);
  return db;
}

export async function initialize(db: Database, postgres: boolean) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      uid TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      salt TEXT NOT NULL,
      "passwordHash" TEXT NOT NULL,
      name TEXT NOT NULL,
      surname TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      "cardId" TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      id ${postgres ? 'SERIAL PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT'},
      uid TEXT NOT NULL REFERENCES users(uid),
      "requestId" TEXT NOT NULL,
      "requestHash" TEXT NOT NULL,
      customer TEXT NOT NULL,
      address TEXT NOT NULL,
      meals TEXT NOT NULL,
      total INTEGER NOT NULL,
      "cardId" TEXT NOT NULL,
      "paymentReference" TEXT NOT NULL,
      "paymentStatus" TEXT NOT NULL,
      status TEXT NOT NULL,
      "createdAt" TEXT NOT NULL,
      UNIQUE(uid, "requestId")
    );
  `);
  await setupCatalog(db, postgres);
}
