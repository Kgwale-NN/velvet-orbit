import type { Database } from '../database/postgres.ts';
import type { Dish } from '../../../frontend/mobile/src/types/models.ts';
import { randomUUID } from 'node:crypto';
import { menuItems } from '../../../frontend/mobile/src/data/menuItems.ts';

export async function setupCatalog(db: Database, postgres: boolean) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS admins (uid TEXT PRIMARY KEY REFERENCES users(uid));
    CREATE TABLE IF NOT EXISTS restaurant (
      id INTEGER PRIMARY KEY, name TEXT, address TEXT, phone TEXT, hours TEXT
    );
    CREATE TABLE IF NOT EXISTS dishes (
      id TEXT PRIMARY KEY, name TEXT, category TEXT, description TEXT,
      price INTEGER, photo TEXT, preset TEXT, available INTEGER
      ${postgres ? ", rowid SERIAL" : ""}
    );
  `);

  // Seed only on first use. An admin may deliberately empty the menu.
  if (await db.prepare('SELECT id FROM restaurant').get()) return;
  await db.exec('BEGIN');
  try {
    await db.prepare('INSERT INTO restaurant VALUES (1, ?, ?, ?, ?)').run('Velvet Orbit', '', '', '');
    const insert = db.prepare('INSERT INTO dishes (id, name, category, description, price, photo, preset, available) VALUES (?, ?, ?, ?, ?, ?, ?, 1)');
    for (const item of menuItems) {
      await insert.run(item.id, item.name, item.category, item.description, item.price, item.id, item.id);
    }
    await db.exec('COMMIT');
  } catch (error) {
    await db.exec('ROLLBACK');
    throw error;
  }
}

export async function getCatalog(db: Database, admin = false) {
  const restaurant = await db.prepare('SELECT name, address, phone, hours FROM restaurant').get();
  type DishRow = Pick<Dish, 'id' | 'name' | 'description' | 'price' | 'category'> & { photo: string } & { preset: string; available: number };
  const rows = await db.prepare('SELECT id, name, category, description, price, photo, preset, available FROM dishes ORDER BY rowid').all() as DishRow[];
  const items = rows.filter(row => admin || row.available).map(row => {
    // A preset supplies the sides, drinks, extras and removable ingredients.
    const preset = menuItems.find(item => item.id === row.preset);
    if (!preset) throw new Error('Unknown dish preset');
    return { ...preset, ...row, available: Boolean(row.available) };
  });
  return { restaurant, items };
}

function validText(value: unknown, limit: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= limit;
}

export async function changeCatalog(db: Database, route: string, form: Record<string, unknown>) {
  if (!form || typeof form !== 'object') return { error: 'Complete the form.' };
  const { id, name, address, phone, hours, category, description, price, photo, preset, available } = form;

  if (route === 'POST /admin/restaurant') {
    if (!validText(name, 64) || !validText(address, 180) || !validText(hours, 100) ||
        typeof phone !== 'string' || !/^\+?[0-9]{9,15}$/.test(phone.replace(/[ ()-]/g, ''))) {
      return { error: 'Enter the restaurant name, address, hours and a valid phone number.' };
    }
    await db.prepare('UPDATE restaurant SET name = ?, address = ?, phone = ?, hours = ? WHERE id = 1')
      .run(name.trim(), address.trim(), phone.trim(), hours.trim());
  } else if (route === 'POST /admin/delete') {
    if (!validText(id, 64) || !(await db.prepare('DELETE FROM dishes WHERE id = ?').run(id)).changes) {
      return { error: 'Dish not found.' };
    }
  } else if (route === 'POST /admin/dish') {
    if (!validText(name, 64) || !validText(category, 32) || category.trim().toLowerCase() === 'all' ||
        !validText(description, 300) || typeof price !== 'number' || !Number.isSafeInteger(price) || price < 1 || price > 99999 ||
        typeof photo !== 'string' || typeof preset !== 'string' ||
        typeof available !== 'boolean' || !menuItems.some(item => item.id === photo) ||
        !menuItems.some(item => item.id === preset)) {
      return { error: 'Check all dish fields. Use a whole rand price and a category other than All.' };
    }
    const values = [name.trim(), category.trim(), description.trim(), price, photo, preset, Number(available)];
    if (id === '') {
      await db.prepare('INSERT INTO dishes (id, name, category, description, price, photo, preset, available) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(randomUUID(), ...values);
    } else {
      const update = db.prepare(`UPDATE dishes SET name = ?, category = ?, description = ?,
        price = ?, photo = ?, preset = ?, available = ? WHERE id = ?`);
      if (!validText(id, 64) || !(await update.run(...values, id)).changes) return { error: 'Dish not found.' };
    }
  } else {
    return { error: 'Unknown admin action.' };
  }
  return getCatalog(db, true);
}
