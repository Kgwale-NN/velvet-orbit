import type { Database } from '../database/postgres.ts';
import type { AccountForm, User, Profile } from '../../../frontend/mobile/src/types/models.ts';
import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { validateAccount, validateProfile } from '../../../frontend/mobile/src/utils/validateAccount.ts';

type AccountRow = User & { salt: string; passwordHash: string };

function makeHash(password: string, salt: string) {
  const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, options, (error, hash) => {
      if (error) reject(error);
      else resolve(hash);
    });
  });
}

export function publicProfile(user: User) {
  const { uid, email, name, surname, phone, address, cardId } = user;
  return { uid, email, name, surname, phone, address, cardId };
}

export async function register(db: Database, form: AccountForm) {
  const error = validateAccount(form, true);
  if (error) return { error };

  const uid = randomUUID();
  const salt = randomBytes(16).toString('hex');
  const hash = await makeHash(form.password, salt);
  const result = await db.prepare(`
    INSERT INTO users (uid, email, salt, "passwordHash", name, surname, phone, address, "cardId")
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(email) DO NOTHING
  `).run(uid, form.email, salt, hash.toString('hex'), form.name.trim(),
    form.surname.trim(), form.phone.trim(), form.address.trim(), form.cardId);

  if (!result.changes) return { error: 'This email is registered. Please sign in.' };
  return { user: publicProfile(await db.prepare('SELECT * FROM users WHERE uid = ?').get(uid) as User) };
}

export async function login(db: Database, form: AccountForm) {
  const error = validateAccount(form, false);
  if (error) return { error };
  const user = await db.prepare('SELECT * FROM users WHERE email = ?').get(form.email) as AccountRow | undefined;
  const hash = await makeHash(form.password, user?.salt ?? 'unknown-account-salt');
  if (!user || !timingSafeEqual(hash, Buffer.from(user.passwordHash, 'hex'))) {
    return { error: 'Incorrect email or password.' };
  }
  return { user: publicProfile(user) };
}

export async function updateProfile(db: Database, uid: string, form: Profile) {
  const error = validateProfile(form);
  if (error) return { error };

  const taken = await db.prepare('SELECT uid FROM users WHERE email = ? AND uid != ?')
    .get(form.email, uid);
  if (taken) return { error: 'That email is already in use.' };

  await db.prepare(`
    UPDATE users SET email = ?, name = ?, surname = ?, phone = ?, address = ?, "cardId" = ?
    WHERE uid = ?
  `).run(form.email, form.name.trim(), form.surname.trim(), form.phone.trim(),
    form.address.trim(), form.cardId, uid);
  const user = await db.prepare('SELECT * FROM users WHERE uid = ?').get(uid) as User;
  return { user: publicProfile(user) };
}
