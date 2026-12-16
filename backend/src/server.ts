import { fileURLToPath } from 'node:url';
import { openDatabase } from './database/database.ts';
import { createApi } from './routes/api.ts';

const file = fileURLToPath(new URL('../velvet.sqlite', import.meta.url));
const db = openDatabase(file);
const host = process.env.HOST || '127.0.0.1';

createApi(db).listen(4000, host, () => {
  console.log(`Velvet Orbit demo server running at http://${host}:4000`);
});
