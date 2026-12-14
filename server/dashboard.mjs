import { readFileSync } from 'node:fs';
import { menuItems } from '../mobile/src/data/menuItems.js';

// Only the dashboard files and six public photos can be served.
const files = new Map([
  ['/admin', ['../admin/index.html', 'text/html']],
  ['/admin/', ['../admin/index.html', 'text/html']],
  ['/admin/style.css', ['../admin/style.css', 'text/css']],
  ['/admin/app.js', ['../admin/app.js', 'text/javascript']],
  ['/admin/orders.js', ['../admin/orders.js', 'text/javascript']],
  ['/admin/orders.css', ['../admin/orders.css', 'text/css']],
]);
for (const item of menuItems) {
  files.set('/admin/photos/' + item.id, ['../mobile/assets/food/' + item.id + '.jpg', 'image/jpeg']);
}

export function serveDashboard(path, response) {
  const file = files.get(path);
  if (!file) return false;
  const content = readFileSync(new URL(file[0], import.meta.url));
  response.writeHead(200, {
    'Content-Type': file[1] + '; charset=utf-8',
    'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'",
  });
  response.end(content);
  return true;
}
