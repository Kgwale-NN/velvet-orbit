import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { initialize } from '../src/database/database.ts';
import { postgresDatabase } from '../src/database/postgres.ts';
import { setupAdmin } from '../src/services/setupAdmin.ts';
import { login, register, updateProfile } from '../src/services/accounts.ts';
import { getOrders, changeStatus } from '../src/services/history.ts';
import { placeOrder } from '../src/services/orders.ts';

// Exercise real PostgreSQL syntax without using a customer's database.
test('Postgres keeps the account, profile and order after a server restart', async t => {
  const pg = new PGlite();
  t.after(() => pg.close());
  async function restart() {
    const db = postgresDatabase(async (sql, values) => {
      if (sql.includes('CREATE TABLE')) {
        await pg.exec(sql);
        return { rows: [], rowCount: null };
      }
      const result = await pg.query<Record<string, unknown>>(sql, values);
      return { rows: result.rows, rowCount: result.affectedRows ?? 0 };
    });
    await initialize(db, true);
    await setupAdmin(db, 'manager@example.com', 'local-test-only');
    return db;
  }
  const db = await restart();
  const form = {
    name: 'Demo', surname: 'Customer', email: 'customer@example.com', password: 'test-only-123',
    phone: '0000000000', address: 'Test Street', cardId: 'test-visa',
  };
  const created = await register(db, form);
  assert.ok(created.user);
  const uid = created.user.uid;
  await updateProfile(db, uid, { ...form, address: 'New Street' });
  const result = await placeOrder(db, uid, {
    address: 'New Street', requestId: 'request-123', cardId: 'test-visa', total: 48,
    meals: [{ itemId: 'cake', quantity: 1, removed: [], extras: [] }],
  });
  assert.ok('order' in result);
  const next = await restart();
  assert.ok((await login(next, { ...form, password: 'wrong' })).error);
  const signedIn = await login(next, form);
  assert.equal(signedIn.user?.uid, uid);
  assert.equal(signedIn.user?.address, 'New Street');
  assert.ok((await register(next, form)).error);
  const [receipt] = await getOrders(next, uid);
  assert.equal(receipt.total, 48);
  await changeStatus(next, { id: receipt.id, previous: 'Received', status: 'Preparing' });
  assert.equal((await getOrders(next, uid))[0].status, 'Preparing');
});
