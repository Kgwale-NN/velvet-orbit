import type { DatabaseSync } from 'node:sqlite';
import { login, register } from './accounts.ts';

// Only a server operator can supply these values. Never trust a role from registration.
export async function setupAdmin(db: DatabaseSync, email?: string, password?: string) {
  if (!email && !password) return;
  if (!email || !password) throw new Error('Set both admin credentials.');
  const account = {
    email: email.trim().toLowerCase(), password,
    name: 'Restaurant', surname: 'Manager', phone: '0000000000',
    address: 'Restaurant office', cardId: 'test-visa',
  };
  const exists = db.prepare('SELECT uid FROM users WHERE email = ?').get(account.email);
  const result = exists ? await login(db, account) : await register(db, account);
  if (!result.user) throw new Error('Check the admin credentials. No access was granted.');
  db.prepare('INSERT OR IGNORE INTO admins (uid) VALUES (?)').run(result.user.uid);
}
