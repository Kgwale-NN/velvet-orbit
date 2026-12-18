import { stripTypeScriptTypes } from 'node:module';
import { readFileSync } from 'node:fs';
import { menuItems } from '../../../frontend/mobile/src/data/menuItems.ts';

// Only the dashboard files and six public photos can be served.
const files = new Map<string, [string, string]>([
  ['/admin/fredoka.ttf', ['../../../frontend/admin/fredoka.ttf', 'font/ttf']],
  ['/admin', ['../../../frontend/admin/index.html', 'text/html']],
  ['/admin/', ['../../../frontend/admin/index.html', 'text/html']],
  ['/admin/style.css', ['../../../frontend/admin/style.css', 'text/css']],
  ['/admin/app.js', ['../../../frontend/admin/app.ts', 'text/javascript']],
  ['/admin/orders.js', ['../../../frontend/admin/orders.ts', 'text/javascript']],
  ['/admin/orders.css', ['../../../frontend/admin/orders.css', 'text/css']],
]);
for (const item of menuItems) {
  files.set('/admin/photos/' + item.id, ['../../../frontend/mobile/assets/food/' + item.id + '.jpg', 'image/jpeg']);
}

type DashboardResponse = {
  writeHead(status: number, headers: Record<string, string>): void;
  end(content: string | Buffer): void;
};

export function serveDashboard(path: string, response: DashboardResponse) {
  const file = files.get(path);
  if (!file) return false;
  const content = readFileSync(new URL(file[0], import.meta.url));
  response.writeHead(200, {
    'Content-Type': file[1] + '; charset=utf-8',
    'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'",
  });
  // The browser receives JavaScript while we keep TypeScript source files.
  const script = file[0].endsWith('.ts');
  response.end(script ? stripTypeScriptTypes(content.toString('utf8')) : content);
  return true;
}
