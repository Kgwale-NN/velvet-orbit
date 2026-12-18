import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApi } from '../src/routes/api.ts';
import { openDatabase } from '../src/database/database.ts';
import { sendRequest } from '../../frontend/mobile/src/services/http.ts';
import type { Dish, Session, User } from '../../frontend/mobile/src/types/models.ts';

test('the mobile HTTP client can browse, register, read a profile and sign out', async t => {
  const db = await openDatabase(':memory:');
  const server = createApi(db);
  t.after(() => {
    server.close();
    db.close();
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const url = 'http://127.0.0.1:' + address.port;

  const menu = await sendRequest<{ items: Dish[] }>(url, '/menu');
  assert.ok('items' in menu && menu.items.length > 0);

  const session = await sendRequest<Session>(url, '/register', {
    name: 'Sam', surname: 'Test', email: 'sam@example.com', password: 'test-only-123',
    phone: '0123456789', address: '1 Test Street', cardId: 'test-visa',
  });
  assert.ok('token' in session);
  const profile = await sendRequest<{ user: User }>(url, '/me', null, session.token);
  assert.deepEqual(profile, { user: session.user });

  const logout = await sendRequest(url, '/logout', {}, session.token);
  assert.deepEqual(logout, { signedOut: true });
  const expired = await sendRequest(url, '/me', null, session.token);
  assert.equal(expired.expired, true);

  const dashboard = await fetch(url + '/admin');
  assert.equal(dashboard.status, 200);
  assert.match(await dashboard.text(), /<html/i);
});
