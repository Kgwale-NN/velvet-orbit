import { fileURLToPath } from 'node:url';
import { openDatabase } from './database/database.ts';
import { createApi } from './routes/api.ts';
import { setupAdmin } from './services/setupAdmin.ts';

const file = process.env.DATABASE_PATH || fileURLToPath(new URL('../velvet.sqlite', import.meta.url));
const db = openDatabase(file);
const host = process.env.RENDER ? '0.0.0.0' : process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 4000);

await setupAdmin(db, process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
createApi(db).listen(port, host, () => {
  console.log(`Velvet Orbit listening on http://${host}:${port}`);
});
