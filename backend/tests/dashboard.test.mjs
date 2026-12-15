import test from 'node:test';
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import { serveDashboard } from '../dashboard.mjs';

test('the dashboard serves both TypeScript files as browser scripts', () => {
  for (const path of ['/admin/app.js', '/admin/orders.js']) {
    const response = {
      writeHead(status, headers) {
        assert.equal(status, 200);
        assert.match(headers['Content-Type'], /^text\/javascript/);
      },
      end(script) {
        assert.ok(script.length > 0);
        // Check browser syntax without running the dashboard or sending requests.
        new Script(script, { filename: path });
      },
    };
    assert.equal(serveDashboard(path, response), true);
  }
});
