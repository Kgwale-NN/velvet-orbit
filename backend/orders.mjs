import { createHash, randomUUID } from 'node:crypto';
import { getCatalog } from './catalog.mjs';
import { testCards } from '../frontend/mobile/src/data/testCards.ts';
import { getUnitPrice } from '../frontend/mobile/src/utils/pricing.ts';
import { getCartTotal } from '../frontend/mobile/src/utils/cart.ts';

function matchChoices(names, options = []) {
  if (!Array.isArray(names) || new Set(names).size !== names.length) return null;
  const choices = names.map(name => options.find(option => option.name === name));
  return choices.every(Boolean) ? choices : null;
}

// Look up each price on the server and keep a copy of what the customer bought.
function prepareMeal(line, menuItems) {
  const item = menuItems.find(food => food.id === line?.itemId);
  if (!item || !Number.isSafeInteger(line.quantity) || line.quantity < 1) return null;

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

function receipt(row) {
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

export function placeOrder(db, uid, order) {
  if (typeof order?.requestId !== 'string' || !/^[a-zA-Z0-9-]{8,100}$/.test(order.requestId)) {
    return { error: 'Missing order reference. Reopen checkout.' };
  }

  // If a response was lost, a retry should return the original receipt.
  const requestHash = createHash('sha256').update(JSON.stringify(order)).digest('hex');
  const findOrder = db.prepare('SELECT * FROM orders WHERE uid = ? AND requestId = ?');
  const previous = findOrder.get(uid, order.requestId);
  if (previous) {
    if (previous.requestHash !== requestHash) {
      return { error: 'This order was already saved with different details.' };
    }
    return { order: receipt(previous) };
  }

  if (typeof order.address !== 'string' || !order.address.trim()) {
    return { error: 'Enter a delivery address.' };
  }
  if (!testCards.some(card => card.id === order.cardId)) {
    return { error: 'Select a test card.' };
  }
  if (!Array.isArray(order.meals) || !order.meals.length) {
    return { error: 'Your cart is empty.' };
  }
  const { items } = getCatalog(db);
  const meals = order.meals.map(line => prepareMeal(line, items));
  if (meals.includes(null)) return { error: 'A meal or option is unavailable. Remove it and refresh the menu.' };
  const total = getCartTotal(meals);
  if (!Number.isSafeInteger(total) || total !== order.total) {
    return { error: 'Prices changed. Refresh the menu and add the updated meals again.' };
  }

  const customer = db.prepare('SELECT name, surname, email, phone FROM users WHERE uid = ?').get(uid);
  const paymentReference = 'TEST-' + randomUUID();
  db.prepare(`
    INSERT INTO orders (uid, requestId, requestHash, customer, address, meals, total,
      cardId, paymentReference, paymentStatus, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Simulated', 'Received', ?)
  `).run(uid, order.requestId, requestHash, JSON.stringify(customer), order.address.trim(),
    JSON.stringify(meals), total, order.cardId, paymentReference, new Date().toISOString());

  return { order: receipt(findOrder.get(uid, order.requestId)) };
}
