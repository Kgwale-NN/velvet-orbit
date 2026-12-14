import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApi } from '../api.mjs';
import { openDatabase } from '../database.mjs';

const customer = {
  name: 'Sam', surname: 'Sample', email: 'sam@example.com', password: 'example-only',
  phone: '0123456789', address: '12 Demo Road', cardId: 'test-visa',
};

async function start(file) {
  const db = openDatabase(file);
  const server = createApi(db);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');

  async function request(path, body, token) {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify(body),
    });
    return { status: response.status, ...await response.json() };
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
  assert.equal(api.db.prepare('SELECT count(*) AS n FROM users').get().n, 0);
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
  const row = api.db.prepare('SELECT * FROM users').get();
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

test('the same account can sign in after restarting the server', async t => {
  const folder = mkdtempSync(join(tmpdir(), 'velvet-test-'));
  const file = join(folder, 'test.sqlite');
  let api = await start(file);
  t.after(() => {
    api.close();
    rmSync(file);
    rmdirSync(folder);
  });
  const first = await api.request('register', customer);
  api.close();
  api = await start(file);
  assert.equal((await api.request('me', undefined, first.token)).status, 401);
  const login = await api.request('login', { email: customer.email, password: customer.password });
  assert.equal(login.status, 200);
  assert.deepEqual(login.user, first.user);
});
