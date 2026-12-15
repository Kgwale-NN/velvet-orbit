import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { register, login, publicProfile, updateProfile } from './accounts.mjs';
import { placeOrder } from './orders.mjs';
import { changeCatalog, getCatalog } from './catalog.mjs';
import { serveDashboard } from './dashboard.mjs';
import { getOrders, changeStatus, summarise } from './history.mjs';

function readForm(body) {
  const input = JSON.parse(body);
  const form = {};
  for (const field of ['email', 'password', 'name', 'surname', 'phone', 'address', 'cardId']) {
    form[field] = typeof input?.[field] === 'string' ? input[field] : '';
  }
  form.email = form.email.trim().toLowerCase();
  return form;
}

export function createApi(db) {
  // Each signed-in app gets a temporary key. Restarting the server ends all sessions.
  const sessions = new Map();

  return createServer(async (request, response) => {
    function send(status, data) {
      response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify(data));
    }

    try {
      const route = request.method + ' ' + request.url;
      if (request.method === 'GET' && serveDashboard(request.url, response)) return;
      if (route === 'GET /menu') return send(200, getCatalog(db));
      const adminRoute = request.url.startsWith('/admin/');
      let form;
      if (request.method === 'POST' && (adminRoute || ['/register', '/login', '/me', '/orders'].includes(request.url))) {
        if (!request.headers['content-type']?.startsWith('application/json')) {
          return send(415, { error: 'Send JSON.' });
        }
        let body = '';
        request.setEncoding('utf8');
        for await (const chunk of request) {
          body += chunk;
          const limit = route === 'POST /orders' ? 65536 : 8192;
          if (body.length > limit) return send(413, { error: 'Please shorten your details.' });
        }
        form = adminRoute || route === 'POST /orders' ? JSON.parse(body) : readForm(body);
      }

      if (route === 'POST /register' || route === 'POST /login') {
        const result = route === 'POST /register' ? await register(db, form) : await login(db, form);
        if (result.error) return send(400, result);

        const token = randomBytes(32).toString('hex');
        sessions.set(token, { uid: result.user.uid, expires: Date.now() + 3600000 });
        return send(200, { user: result.user, token });
      }

      const token = request.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
      const session = sessions.get(token);
      if (!session || session.expires <= Date.now()) {
        sessions.delete(token);
        return send(401, { error: 'Please sign in again.' });
      }
      if (adminRoute) {
        const admin = db.prepare('SELECT uid FROM admins WHERE uid = ?').get(session.uid);
        if (!admin) return send(403, { error: 'This account does not have admin access.' });
        if (route === 'GET /admin/catalog') return send(200, getCatalog(db, true));
        if (route === 'GET /admin/orders') {
          const orders = getOrders(db);
          return send(200, { orders, summary: summarise(orders) });
        }
        if (route === 'POST /admin/status') {
          const result = changeStatus(db, form);
          return send(result.error ? 400 : 200, result);
        }
        const result = changeCatalog(db, route, form);
        return send(result.error ? 400 : 200, result);
      }
      if (route === 'GET /orders') return send(200, { orders: getOrders(db, session.uid) });
      if (route === 'POST /orders') {
        const result = placeOrder(db, session.uid, form);
        return send(result.error ? 400 : 200, result);
      }
      if (route === 'POST /logout') {
        sessions.delete(token);
        return send(200, { signedOut: true });
      }
      if (route === 'GET /me') {
        const user = db.prepare('SELECT * FROM users WHERE uid = ?').get(session.uid);
        return send(200, { user: publicProfile(user) });
      }
      if (route === 'POST /me') {
        // Only the signed-in session decides which account is updated.
        const result = updateProfile(db, session.uid, form);
        return send(result.error ? 400 : 200, result);
      }
      send(404, { error: 'Page not found.' });
    } catch (error) {
      if (error instanceof SyntaxError) return send(400, { error: 'Invalid form.' });
      send(500, { error: 'Unable to process this request. Please try again.' });
    }
  });
}
