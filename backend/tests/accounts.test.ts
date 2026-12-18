import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApi } from '../src/routes/api.ts';
import { openDatabase } from '../src/database/database.ts';
import type { Dish, User, Receipt, Restaurant } from '../../frontend/mobile/src/types/models.ts';
import { summarise, getOrders } from '../src/services/history.ts';

// Fields read by the API tests across the different endpoints.
type TestResponse = {
  token: string;
  user: User & { passwordHash?: string; password?: string; salt?: string };
  order: Receipt;
  orders: Awaited<ReturnType<typeof getOrders>>;
  summary: ReturnType<typeof summarise>;
  items: Dish[];
  restaurant: Restaurant;
};

const customer = {
  name: 'Sam', surname: 'Sample', email: 'sam@example.com', password: 'example-only',
  phone: '0123456789', address: '12 Demo Road', cardId: 'test-visa',
};

async function start(file: string) {
  const db = await openDatabase(file);
  const server = createApi(db);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');

  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const port = address.port;

  async function request(path: string, body?: object | null, token?: string) {
    const response = await fetch(`http://127.0.0.1:${port}/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify(body),
    });
    return { status: response.status, ...await response.json() as TestResponse };
  }

  return { db, request, close() { server.close(); db.close(); } };
}

test('registration checks contact details and only accepts demo card IDs', async t => {
  const api = await start(':memory:');
  t.after(() => api.close());
  for (const field of Object.keys(customer)) {
    const result = await api.request('register', { ...customer, [field]: '' });
    assert.equal(result.status, 400, field);
  }
  for (const bad of [{ phone: 'hello' }, { email: 'sam' }, { password: 'short' }, { cardId: 'other' }]) {
    const result = await api.request('register', { ...customer, ...bad });
    assert.equal(result.status, 400);
  }
  assert.equal(api.db.prepare('SELECT count(*) AS n FROM users').get()!.n, 0);
});

test('signing back in with only email and password restores all registration details', async t => {
  const api = await start(':memory:');
  t.after(() => api.close());
  const registration = await api.request('register', customer);
  assert.equal(registration.status, 200);
  await api.request('logout', {}, registration.token);

  const { email, password, name, surname, phone, address, cardId } = customer;
  for (const incomplete of [{ email }, { password }]) {
    const rejected = await api.request('login', incomplete);
    assert.equal(rejected.status, 400);
    assert.equal(rejected.token, undefined);
  }

  const login = await api.request('login', { email, password });
  assert.equal(login.status, 200);
  const profile = await api.request('me', undefined, login.token);
  assert.equal(profile.status, 200);
  assert.deepEqual(profile.user, {
    uid: registration.user.uid, email, name, surname, phone, address, cardId,
  });
});

test('registration, duplicate email, login, private account and logout', async t => {
  const api = await start(':memory:');
  t.after(() => api.close());
  const result = await api.request('register', customer);
  assert.equal(result.status, 200);
  assert.ok(result.user.uid);
  assert.equal(result.user.passwordHash, undefined);
  assert.equal(result.user.password, undefined);
  assert.equal(result.user.salt, undefined);
  const row = api.db.prepare('SELECT * FROM users').get()!;
  assert.notEqual(row.passwordHash, customer.password);
  assert.equal(row.cardId, customer.cardId);
  const duplicate = await api.request('register', { ...customer, email: ' SAM@EXAMPLE.COM ' });
  assert.equal(duplicate.status, 400);
  assert.equal((await api.request('login', { ...customer, password: 'incorrect' })).status, 400);
  assert.equal((await api.request('me')).status, 401);
  const account = await api.request('me', undefined, result.token);
  assert.deepEqual(account.user, result.user);
  await api.request('logout', {}, result.token);
  assert.equal((await api.request('me', undefined, result.token)).status, 401);
});

test('profile changes keep the same UID and use the new login email', async t => {
  const api = await start(':memory:');
  t.after(() => api.close());
  const first = await api.request('register', customer);
  const changes = {
    name: 'Alex', surname: 'Tester', email: 'alex@example.com',
    phone: '0987654321', address: '25 Example Street', cardId: 'test-mastercard',
  };
  const saved = await api.request('me', changes, first.token);
  assert.deepEqual(saved.user, { uid: first.user.uid, ...changes });
  assert.deepEqual((await api.request('me', undefined, first.token)).user, saved.user);
  assert.equal((await api.request('login', customer)).status, 400);
  const signedIn = await api.request('login', { email: changes.email, password: customer.password });
  assert.deepEqual(signedIn.user, saved.user);
});

test('only the session owner can change their profile', async t => {
  const api = await start(':memory:');
  t.after(() => api.close());
  const first = await api.request('register', customer);
  const second = await api.request('register', { ...customer, email: 'other@example.com' });
  assert.equal((await api.request('me', customer)).status, 401);
  const changes = { ...first.user, uid: second.user.uid, name: 'Updated' };
  const saved = await api.request('me', changes, first.token);
  assert.deepEqual(saved.user, { ...first.user, name: 'Updated' });
  assert.deepEqual((await api.request('me', undefined, second.token)).user, second.user);
  await api.request('logout', {}, first.token);
  assert.equal((await api.request('me', customer, first.token)).status, 401);
});

test('invalid profile changes leave saved details untouched', async t => {
  const api = await start(':memory:');
  t.after(() => api.close());
  const first = await api.request('register', customer);
  await api.request('register', { ...customer, email: 'other@example.com' });
  for (const invalid of [
    { email: ' OTHER@example.com ' }, { email: 'oops' }, { phone: 'letters' },
    { name: ' ' }, { surname: '' }, { address: '' }, { cardId: 'invalid' },
  ]) {
    const response = await api.request('me', { ...first.user, ...invalid }, first.token);
    assert.equal(response.status, 400);
  }
  assert.deepEqual((await api.request('me', undefined, first.token)).user, first.user);
});

const order = {
  requestId: 'checkout-123',
  address: '3 Test Street',
  cardId: 'test-mastercard',
  meals: [
    { itemId: 'burger', quantity: 2, side: 'Chips', drink: 'Lemonade',
      extras: ['Extra cheddar'], removed: ['Lettuce'] },
    { itemId: 'coffee', quantity: 1, extras: [], removed: ['Ice'] },
  ],
  total: 293,
};

test('orders use the session owner and save the selected meals and simulated payment', async t => {
  const api = await start(':memory:');
  t.after(() => api.close());
  const account = await api.request('register', customer);
  const result = await api.request('orders', { ...order, uid: 'someone-else' }, account.token);
  assert.equal(result.status, 200);
  assert.equal(result.order.number, 'VO-00001');
  const saved = api.db.prepare('SELECT * FROM orders').get()!;
  assert.equal(saved.uid, account.user.uid);
  assert.equal(JSON.parse(String(saved.customer)).phone, customer.phone);
  assert.equal(saved.address, order.address);
  assert.equal(saved.cardId, order.cardId);
  assert.equal(saved.total, 293);
  assert.equal(saved.status, 'Received');
  assert.equal(saved.paymentStatus, 'Simulated');
  assert.match(String(saved.paymentReference), /^TEST-/);
  const [burger, coffee] = JSON.parse(String(saved.meals));
  assert.equal(burger.unitPrice, 129);
  assert.equal(burger.quantity, 2);
  assert.equal(burger.side.name, 'Chips');
  assert.equal(burger.drink.name, 'Lemonade');
  assert.equal(burger.extras[0].name, 'Extra cheddar');
  assert.equal(burger.removed[0].name, 'Lettuce');
  assert.equal(coffee.removed[0].name, 'Ice');
  assert.deepEqual((await api.request('me', undefined, account.token)).user, account.user);
});

test('guests, invalid meal choices and incorrect totals cannot create orders', async t => {
  const api = await start(':memory:');
  t.after(() => api.close());
  assert.equal((await api.request('orders', order)).status, 401);
  const { token } = await api.request('register', customer);
  for (const invalid of [{ total: 1 }, { address: ' ' }, { cardId: 'other' }, { meals: [] }]) {
    assert.equal((await api.request('orders', { ...order, ...invalid }, token)).status, 400);
  }
  for (const invalid of [{ quantity: 0 }, { quantity: 1.5 }, { itemId: 'other' },
    { side: 'unknown' }, { drink: 'other' }, { removed: ['Unknown'] },
    { extras: ['Extra cheddar', 'Extra cheddar'] }]) {
    const meals = [{ ...order.meals[0], ...invalid }, order.meals[1]];
    assert.equal((await api.request('orders', { ...order, meals }, token)).status, 400);
  }
  assert.equal(api.db.prepare('SELECT count(*) AS n FROM orders').get()!.n, 0);
});

test('retries return the original receipt and separate orders get new numbers', async t => {
  const api = await start(':memory:');
  t.after(() => api.close());
  const { token } = await api.request('register', customer);
  const first = await api.request('orders', order, token);
  const retry = await api.request('orders', order, token);
  assert.deepEqual(retry.order, first.order);
  const changed = await api.request('orders', { ...order, address: 'Other street' }, token);
  assert.equal(changed.status, 400);
  const second = await api.request('orders', { ...order, requestId: 'checkout-456' }, token);
  assert.notEqual(second.order.number, first.order.number);
  assert.equal(api.db.prepare('SELECT count(*) AS n FROM orders').get()!.n, 2);
});

test('admin changes reach the public menu and order pricing, without changing old receipts', async t => {
  const api = await start(':memory:');
  t.after(() => api.close());
  const { token, user } = await api.request('register', customer);
  assert.equal((await api.request('admin/catalog')).status, 401);
  assert.equal((await api.request('admin/catalog', undefined, token)).status, 403);
  assert.equal((await api.request('admin/delete', { id: 'burger' }, token)).status, 403);
  api.db.prepare('INSERT INTO admins VALUES (?)').run(user.uid);
  const restaurant = { name: 'Test Kitchen', phone: '0123456789', address: '1 Demo Lane', hours: '9 to 5' };
  const saved = await api.request('admin/restaurant', restaurant, token);
  assert.deepEqual(saved.restaurant, restaurant);
  const dish = { id: '', name: 'Test cake', category: 'Desserts', price: 45,
    description: 'A slice', available: true, preset: 'cake', photo: 'cake' };
  assert.equal((await api.request('admin/dish', { ...dish, price: -1 }, token)).status, 400);
  const added = await api.request('admin/dish', dish, token);
  const id = added.items.at(-1)!.id;
  assert.equal(added.items.length, 7);
  const menu = await api.request('menu');
  assert.deepEqual(menu.restaurant, restaurant);
  assert.equal(menu.items.at(-1)!.id, id);
  const meal = { itemId: id, quantity: 1, extras: [], removed: [] };
  const purchase = { ...order, meals: [meal], total: 45 };
  await api.request('admin/dish', { ...dish, id, price: 52 }, token);
  assert.equal((await api.request('orders', purchase, token)).status, 400);
  const placed = await api.request('orders', { ...purchase, total: 52 }, token);
  assert.equal(placed.order.total, 52);
  await api.request('admin/dish', { ...dish, id, available: false }, token);
  assert.equal((await api.request('menu')).items.length, 6);
  const soldOut = await api.request('orders', { ...purchase, requestId: 'another-order' }, token);
  assert.equal(soldOut.status, 400);
  const removed = await api.request('admin/delete', { id }, token);
  assert.equal(removed.items.length, 6);
  assert.equal(api.db.prepare('SELECT total FROM orders').get()!.total, 52);
  api.db.prepare('DELETE FROM admins WHERE uid = ?').run(user.uid);
  assert.equal((await api.request('admin/restaurant', restaurant, token)).status, 403);
});

test('daily sales use South African midnight, include empty days and exclude cancellations', () => {
  const now = Date.parse('2026-12-14T12:00:00Z');
  const meals = [{ itemId: 'coffee', name: 'Iced latte', quantity: 2 }];
  const entry = { status: 'Delivered', total: 70, meals };
  const summary = summarise([
    { ...entry, createdAt: '2026-12-13T21:59:00Z' },
    { ...entry, createdAt: '2026-12-13T22:00:00Z', status: 'Received', total: 35,
      meals: [{ ...meals[0], quantity: 1 }] },
    { ...entry, createdAt: '2026-12-01T08:00:00Z' },
    { ...entry, createdAt: '2026-12-14T09:00:00Z', status: 'Cancelled' },
  ], now);
  assert.equal(summary.count, 4);
  assert.equal(summary.pending, 1);
  assert.equal(summary.sales, 175);
  assert.equal(summary.daily.length, 7);
  assert.deepEqual(summary.daily.slice(-3), [
    ['2026-12-12', 0], ['2026-12-13', 70], ['2026-12-14', 35],
  ]);
  assert.deepEqual(summary.popular, [{ name: 'Iced latte', quantity: 5 }]);
  assert.equal(summarise([], now).sales, 0);
});

test('customers see their own receipts and only admins can change order status', async t => {
  const api = await start(':memory:');
  t.after(() => api.close());
  const first = await api.request('register', customer);
  const other = await api.request('register', { ...customer, email: 'staff@example.com' });
  assert.equal((await api.request('orders')).status, 401);
  await api.request('orders', order, first.token);
  assert.deepEqual((await api.request('orders', undefined, other.token)).orders, []);
  const change = { id: 1, previous: 'Received', status: 'Preparing' };
  assert.equal((await api.request('admin/orders', undefined, first.token)).status, 403);
  assert.equal((await api.request('admin/status', change, first.token)).status, 403);
  api.db.prepare('INSERT INTO admins VALUES (?)').run(other.user.uid);
  const report = await api.request('admin/orders', undefined, other.token);
  assert.equal(report.summary.sales, 293);
  assert.equal(report.summary.popular[0].quantity, 2);
  assert.equal(report.orders[0].number, 'VO-00001');
  assert.match(report.orders[0].paymentReference ?? '', /^TEST-/);
  const update = (data: object) => api.request('admin/status', data, other.token);
  assert.equal((await update({ ...change, status: 'Delivered' })).status, 400);
  assert.equal((await update(change)).status, 'Preparing');
  assert.equal((await update(change)).status, 400);
  const history = await api.request('orders', undefined, first.token);
  assert.equal(history.orders[0].status, 'Preparing');
  assert.equal(history.orders[0].paymentReference, undefined);
  assert.equal(history.orders[0].meals[0].extras[0].name, 'Extra cheddar');
  await update({ id: 1, previous: 'Preparing', status: 'Cancelled' });
  assert.equal((await update({ id: 1, previous: 'Cancelled', status: 'Preparing' })).status, 400);
  const after = await api.request('admin/orders', undefined, other.token);
  assert.equal(after.summary.sales, 0);
  assert.equal(after.summary.count, 1);
  assert.deepEqual(after.summary.popular, []);
});

test('a customer order reaches the dashboard, delivery and private history', async t => {
  const api = await start(':memory:');
  t.after(() => api.close());
  const buyer = await api.request('register', customer);
  const staff = await api.request('register', { ...customer, email: 'staff@example.com' });
  api.db.prepare('INSERT INTO admins VALUES (?)').run(staff.user.uid);

  // Two burgers with cheddar and one iced latte cost 2 × (95 + 12) + 35.
  const meals = [{ ...order.meals[0], drink: 'No drink' }, order.meals[1]];
  const placed = await api.request('orders', { ...order, meals, total: 249 }, buyer.token);
  assert.equal(placed.status, 200);
  const report = await api.request('admin/orders', undefined, staff.token);
  assert.equal(report.summary.sales, 249);
  assert.equal(report.summary.pending, 1);
  assert.equal(report.orders[0].number, placed.order.number);
  assert.deepEqual(report.summary.popular.map(dish => dish.quantity), [2, 1]);

  let previous = 'Received';
  for (const status of ['Preparing', 'Out for delivery', 'Delivered']) {
    const update = { id: report.orders[0].id, previous, status };
    await api.request('admin/status', update, staff.token);
    const history = await api.request('orders', undefined, buyer.token);
    assert.equal(history.orders[0].status, status);
    previous = status;
  }

  const final = await api.request('admin/orders', undefined, staff.token);
  assert.equal(final.summary.pending, 0);
  assert.equal(final.summary.sales, 249);
  assert.deepEqual(final.orders[0].nextSteps, []);
  assert.deepEqual((await api.request('orders', undefined, staff.token)).orders, []);
});

test('accounts and orders survive a server restart', async t => {
  const folder = mkdtempSync(join(tmpdir(), 'velvet-test-'));
  const file = join(folder, 'test.sqlite');
  let api = await start(file);
  t.after(() => {
    api.close();
    rmSync(file);
    rmdirSync(folder);
  });
  const first = await api.request('register', customer);
  const placed = await api.request('orders', order, first.token);
  api.close();
  api = await start(file);
  assert.equal((await api.request('me', undefined, first.token)).status, 401);
  const login = await api.request('login', { email: customer.email, password: customer.password });
  assert.equal(login.status, 200);
  assert.deepEqual(login.user, first.user);
  const retry = await api.request('orders', order, login.token);
  assert.deepEqual(retry.order, placed.order);
  assert.equal(api.db.prepare('SELECT count(*) AS n FROM orders').get()!.n, 1);
});
