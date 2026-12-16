import { DatabaseSync } from 'node:sqlite';
import { setupCatalog } from '../services/catalog.ts';

export function openDatabase(filename: string) {
  const db = new DatabaseSync(filename);
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      uid TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      salt TEXT NOT NULL,
      passwordHash TEXT NOT NULL,
      name TEXT NOT NULL,
      surname TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      cardId TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uid TEXT NOT NULL REFERENCES users(uid),
      requestId TEXT NOT NULL,
      requestHash TEXT NOT NULL,
      customer TEXT NOT NULL,
      address TEXT NOT NULL,
      meals TEXT NOT NULL,
      total INTEGER NOT NULL,
      cardId TEXT NOT NULL,
      paymentReference TEXT NOT NULL,
      paymentStatus TEXT NOT NULL,
      status TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      UNIQUE(uid, requestId)
    );
  `);
  setupCatalog(db);
  return db;
}
