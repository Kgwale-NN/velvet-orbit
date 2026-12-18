import { paypalCheckout } from './paypal.ts';
import type { Database } from '../database/postgres.ts';
import type { Choice, Dish, Receipt } from '../../../frontend/mobile/src/types/models.ts';
import { createHash, randomUUID } from 'node:crypto';
import { getCatalog } from './catalog.ts';
import { testCards } from '../../../frontend/mobile/src/data/testCards.ts';
import { getUnitPrice } from '../../../frontend/mobile/src/utils/pricing.ts';
import { getCartTotal } from '../../../frontend/mobile/src/utils/cart.ts';

type OrderRow = Omit<Receipt, 'number'> & {
  id: number; requestHash: string; paymentReference: string; paymentStatus: string;
};

function matchChoices<T extends Choice>(names: unknown, options: T[] = []) {
  if (!Array.isArray(names) || new Set(names).size !== names.length) return null;
  const choices = names.map(name => options.find(option => option.name === name));
  return choices.every((choice): choice is T => choice !== undefined) ? choices : null;
}

// Look up each price on the server and keep a copy of what the customer bought.
function prepareMeal(line: Record<string, unknown>, menuItems: Dish[]) {
  const item = menuItems.find(food => food.id === line?.itemId);
  if (!item || typeof line.quantity !== 'number' || !Number.isSafeInteger(line.quantity) || line.quantity < 1) return null;

  const side = item.sides?.find(option => option.name === line.side);
  const drink = item.drinks?.find(option => option.name === line.drink);
  if (item.sides ? !side : line.side != null) return null;
  if (item.drinks ? !drink : line.drink != null) return null;

  const extras = matchChoices(line.extras, item.extras);
  const removed = matchChoices(line.removed, item.removable);
  if (!extras || !removed) return null;

  return {
    itemId: item.id,
    name: item.name,
    basePrice: item.price,
    quantity: line.quantity,
    side, drink, extras, removed,
    unitPrice: getUnitPrice(item, drink, extras),
  };
}

function receipt(row: OrderRow) {
  return {
    number: 'VO-' + String(row.id).padStart(5, '0'),
    status: row.status,
    address: row.address,
    total: row.total,
    paymentReference: row.paymentReference,
    paymentStatus: row.paymentStatus,
    createdAt: row.createdAt,
  };
}

export async function placeOrder(db: Database, uid: string, order: Record<string, unknown>) {
  if (typeof order?.requestId !== 'string' || !/^[a-zA-Z0-9-]{8,100}$/.test(order.requestId)) {
    return { error: 'Missing order reference. Reopen checkout.' };
  }

  // If a response was lost, a retry should return the original receipt.
  const { paypalId, ...details } = order;
  const requestHash = createHash('sha256').update(JSON.stringify(details)).digest('hex');
  const findOrder = db.prepare('SELECT * FROM orders WHERE uid = ? AND "requestId" = ?');
  const previous = await findOrder.get(uid, order.requestId) as OrderRow | undefined;
  if (previous) {
    if (previous.requestHash !== requestHash) {
      return { error: 'This order was already saved with different details.' };
    }
    return { order: receipt(previous) };
  }

  if (typeof order.address !== 'string' || !order.address.trim()) {
    return { error: 'Enter a delivery address.' };
  }
  if (typeof order.cardId !== 'string' || (order.cardId !== 'paypal' && !testCards.some(card => card.id === order.cardId))) {
    return { error: 'Select a test card.' };
  }
  if (!Array.isArray(order.meals) || !order.meals.length) {
    return { error: 'Your cart is empty.' };
  }
  const { items } = await getCatalog(db);
  const meals = order.meals.map(line => prepareMeal(line, items));
  if (!meals.every(meal => meal !== null)) return { error: 'A meal or option is unavailable. Remove it and refresh the menu.' };
  const total = getCartTotal(meals);
  if (!Number.isSafeInteger(total) || total !== order.total) {
    return { error: 'Prices changed. Refresh the menu and add the updated meals again.' };
  }

  const customer = await db.prepare('SELECT name, surname, email, phone FROM users WHERE uid = ?').get(uid);
  let paymentReference = 'TEST-' + randomUUID();
  let paymentStatus = 'Simulated';
  if (order.cardId === 'paypal') {
    try {
      const result = await paypalCheckout(uid, requestHash, total, typeof paypalId === 'string' ? paypalId : undefined);
      if (!result.reference) return result;
      paymentReference = result.reference;
      paymentStatus = 'PayPal Sandbox';
      const saved = await findOrder.get(uid, order.requestId) as OrderRow | undefined;
      if (saved) return saved.requestHash === requestHash ? { order: receipt(saved) } : { error: 'Order reference already used.' };
    } catch {
      return { error: 'Cannot verify PayPal. Retry this same order.' };
    }
  }
  await db.prepare(`
    INSERT INTO orders (uid, "requestId", "requestHash", customer, address, meals, total,
      "cardId", "paymentReference", "paymentStatus", status, "createdAt")
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Received', ?)
    ON CONFLICT(uid, "requestId") DO NOTHING
  `).run(uid, order.requestId, requestHash, JSON.stringify(customer), order.address.trim(),
    JSON.stringify(meals), total, order.cardId, paymentReference, paymentStatus, new Date().toISOString());

  const saved = await findOrder.get(uid, order.requestId) as OrderRow;
  return saved.requestHash === requestHash ? { order: receipt(saved) } : { error: 'Order reference already used.' };
}
