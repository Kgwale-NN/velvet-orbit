import test from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../src/database/database.ts';
import { setupAdmin } from '../src/services/setupAdmin.ts';

test('staff setup verifies existing accounts and runs safely on restart', async t => {
  const db = await openDatabase(':memory:');
  t.after(() => db.close());
  const email = 'staff@example.com';
  await setupAdmin(db, email, 'test-password');
  await setupAdmin(db, email, 'test-password');
  assert.equal(db.prepare('SELECT count(*) AS n FROM admins').get()?.n, 1);
  db.exec('DELETE FROM admins');
  await assert.rejects(setupAdmin(db, email, 'wrong-password'));
  assert.equal(db.prepare('SELECT count(*) AS n FROM admins').get()?.n, 0);
});
