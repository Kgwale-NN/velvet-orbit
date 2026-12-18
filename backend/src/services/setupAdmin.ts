import type { Database } from '../database/postgres.ts';
import { login, register } from './accounts.ts';

// Only a server operator can supply these values. Never trust a role from registration.
export async function setupAdmin(db: Database, email?: string, password?: string) {
  if (!email && !password) return;
  if (!email || !password) throw new Error('Set both admin credentials.');
  const account = {
    email: email.trim().toLowerCase(), password,
    name: 'Restaurant', surname: 'Manager', phone: '0000000000',
    address: 'Restaurant office', cardId: 'test-visa',
  };
  const exists = await db.prepare('SELECT uid FROM users WHERE email = ?').get(account.email);
  const result = exists ? await login(db, account) : await register(db, account);
  if (!result.user) throw new Error('Check the admin credentials. No access was granted.');
  await db.prepare('INSERT INTO admins (uid) VALUES (?) ON CONFLICT(uid) DO NOTHING').run(result.user.uid);
}
