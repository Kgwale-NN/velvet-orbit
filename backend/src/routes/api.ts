import type { Database } from '../database/postgres.ts';
import type { AccountForm, User } from '../../../frontend/mobile/src/types/models.ts';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { register, login, publicProfile, updateProfile } from '../services/accounts.ts';
import { placeOrder } from '../services/orders.ts';
import { changeCatalog, getCatalog } from '../services/catalog.ts';
import { serveDashboard } from './dashboard.ts';
import { getOrders, changeStatus, summarise } from '../services/history.ts';

function readForm(body: string): AccountForm {
  const input = JSON.parse(body);
  const form: AccountForm = { email: '', password: '', name: '', surname: '', phone: '', address: '', cardId: '' };
  for (const field of Object.keys(form) as (keyof AccountForm)[]) {
    form[field] = typeof input?.[field] === 'string' ? input[field] : '';
  }
  form.email = form.email.trim().toLowerCase();
  return form;
}

export function createApi(db: Database) {
  // Each signed-in app gets a temporary key. Restarting the server ends all sessions.
  const sessions = new Map<string, { uid: string; expires: number }>();

  return createServer(async (request, response) => {
    function send(status: number, data: unknown) {
      response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify(data));
    }

    try {
      if (!request.url) return send(400, { error: 'Missing path.' });
      const route = request.method + ' ' + request.url;
      if (request.method === 'GET' && serveDashboard(request.url, response)) return;
      if (request.method === 'GET' && ['/paypal/return', '/paypal/cancel'].includes(request.url.split('?')[0])) {
        const cancelled = request.url.startsWith('/paypal/cancel');
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        response.end(`<meta name="viewport" content="width=device-width,initial-scale=1">
          <title>Velvet Orbit</title><body style="font:18px system-ui;background:#e5a7b7;padding:10%">
          <h1>velvetorbit</h1><p>${cancelled ? 'Payment cancelled. Return to your cart.' : 'Return to Velvet Orbit and tap Confirm payment to finish your order.'}</p></body>`);
        return;
      }
      if (route === 'GET /menu') return send(200, await getCatalog(db));
      const adminRoute = request.url.startsWith('/admin/');
      let body = '';
      if (request.method === 'POST' && (adminRoute || ['/register', '/login', '/me', '/orders'].includes(request.url))) {
        if (!request.headers['content-type']?.startsWith('application/json')) {
          return send(415, { error: 'Send JSON.' });
        }
        request.setEncoding('utf8');
        for await (const chunk of request) {
          body += chunk;
          const limit = route === 'POST /orders' ? 65536 : 8192;
          if (body.length > limit) return send(413, { error: 'Please shorten your details.' });
        }
      }

      if (route === 'POST /register' || route === 'POST /login') {
        const form = readForm(body);
        const result = route === 'POST /register' ? await register(db, form) : await login(db, form);
        if ('error' in result) return send(400, result);

        const token = randomBytes(32).toString('hex');
        sessions.set(token, { uid: result.user.uid, expires: Date.now() + 3600000 });
        return send(200, { user: result.user, token });
      }

      const token = request.headers.authorization?.match(/^Bearer (.+)$/)?.[1] ?? '';
      const session = sessions.get(token);
      if (!session || session.expires <= Date.now()) {
        sessions.delete(token);
        return send(401, { error: 'Please sign in again.' });
      }
      if (adminRoute) {
        const admin = await db.prepare('SELECT uid FROM admins WHERE uid = ?').get(session.uid);
        if (!admin) return send(403, { error: 'This account does not have admin access.' });
        if (route === 'GET /admin/catalog') return send(200, await getCatalog(db, true));
        if (route === 'GET /admin/orders') {
          const orders = await getOrders(db);
          return send(200, { orders, summary: summarise(orders) });
        }
        const form = body ? JSON.parse(body) : {};
        if (route === 'POST /admin/status') {
          const result = await changeStatus(db, form);
          return send('error' in result ? 400 : 200, result);
        }
        const result = await changeCatalog(db, route, form);
        return send('error' in result ? 400 : 200, result);
      }
      if (route === 'GET /orders') return send(200, { orders: await getOrders(db, session.uid) });
      if (route === 'POST /orders') {
        const result = await placeOrder(db, session.uid, JSON.parse(body));
        return send('error' in result ? 400 : 200, result);
      }
      if (route === 'POST /logout') {
        sessions.delete(token);
        return send(200, { signedOut: true });
      }
      if (route === 'GET /me') {
        const user = await db.prepare('SELECT * FROM users WHERE uid = ?').get(session.uid);
        return send(200, { user: publicProfile(user as User) });
      }
      if (route === 'POST /me') {
        // Only the signed-in session decides which account is updated.
        const result = await updateProfile(db, session.uid, readForm(body));
        return send('error' in result ? 400 : 200, result);
      }
      send(404, { error: 'Page not found.' });
    } catch (error) {
      if (error instanceof SyntaxError) return send(400, { error: 'Invalid form.' });
      send(500, { error: 'Unable to process this request. Please try again.' });
    }
  });
}
