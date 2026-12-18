import test from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../src/database/database.ts';
import { placeOrder } from '../src/services/orders.ts';
import { getOrders } from '../src/services/history.ts';

test('PayPal saves an order only after the matching USD capture, including retries', async t => {
  const db = await openDatabase(':memory:');
  t.after(() => db.close());
  db.exec("INSERT INTO users VALUES ('buyer','test@example.com','a','b','A','B','0123456789','Here','test-visa')");
  process.env.PAYPAL_CLIENT_ID = 'mock';
  process.env.PAYPAL_CLIENT_SECRET = 'mock';
  process.env.PUBLIC_URL = 'https://example.com';
  const order = {
    address: 'Here', requestId: 'request-123', cardId: 'paypal', total: 48,
    meals: [{ itemId: 'cake', quantity: 1, removed: [], extras: [] }],
  };
  const id = 'TEST123456789';
  let reference = '';
  let approved = false;
  let amount = '2.41';
  let captures = 0;
  t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    if (url.endsWith('/token')) return Response.json({ access_token: 'test' });
    if (url.endsWith('/orders')) {
      const unit = JSON.parse(String(options.body)).purchase_units[0];
      assert.deepEqual(unit.amount, { currency_code: 'USD', value: '2.40' });
      reference = unit.custom_id;
      return Response.json({ id, links: [{ rel: 'payer-action', href: 'https://www.sandbox.paypal.com/checkoutnow' }] });
    }
    if (url.endsWith('/capture')) {
      captures++;
      const capture = { id: 'CAPTURE123', status: 'COMPLETED', amount: { currency_code: 'USD', value: amount } };
      return Response.json({ status: 'COMPLETED', purchase_units: [{ payments: { captures: [capture] } }] });
    }
    return Response.json({ status: approved ? 'APPROVED' : 'CREATED', purchase_units: [{ custom_id: reference }] });
  });
  const start = await placeOrder(db, 'buyer', order);
  assert.ok('paypalId' in start && start.paypalId === id);
  const confirm = { ...order, paypalId: id };
  assert.ok('error' in await placeOrder(db, 'buyer', confirm));
  approved = true;
  assert.ok('error' in await placeOrder(db, 'buyer', { ...confirm, address: 'Different' }));
  assert.equal(captures, 0);
  assert.ok('error' in await placeOrder(db, 'buyer', confirm));
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM orders').get()?.count, 0);
  amount = '2.40';
  const paid = await placeOrder(db, 'buyer', confirm);
  assert.ok('order' in paid && paid.order?.paymentReference === 'CAPTURE123');
  assert.equal((await getOrders(db))[0].paymentReference, 'CAPTURE123');
  assert.deepEqual(await placeOrder(db, 'buyer', confirm), paid);
  assert.equal(captures, 2);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM orders').get()?.count, 1);
});
