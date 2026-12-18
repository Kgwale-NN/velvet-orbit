import { fileURLToPath } from 'node:url';
import { openDatabase } from '../src/database/database.ts';

const [action, email] = process.argv.slice(2);
if (!['grant', 'revoke'].includes(action) || !email) {
  console.error('Usage: node backend/scripts/admin.ts grant or revoke followed by a registered email');
  process.exit(1);
}

const db = await openDatabase(fileURLToPath(new URL('../velvet.sqlite', import.meta.url)));
const user = db.prepare('SELECT uid FROM users WHERE email = ?').get(email.trim().toLowerCase());
if (typeof user?.uid !== 'string') {
  console.error('Register that account in the app first.');
  process.exitCode = 1;
} else if (action === 'grant') {
  db.prepare('INSERT OR IGNORE INTO admins VALUES (?)').run(user.uid);
  console.log('Admin access granted. Sign in at /admin on your running server.');
} else {
  db.prepare('DELETE FROM admins WHERE uid = ?').run(user.uid);
  console.log('Admin access revoked.');
}
db.close();
