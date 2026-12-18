import type { Database } from '../database/postgres.ts';

type SalesOrder = {
  createdAt: string;
  status: string;
  total: number;
  meals: { itemId: string; name: string; quantity: number }[];
};
type HistoryRow = Omit<SalesOrder, 'meals'> & {
  paymentReference?: string;
  id: number; address: string; paymentStatus: string; meals: string; customer: string;
};

const nextSteps: Record<string, string[]> = {
  Received: ['Preparing', 'Cancelled'],
  Preparing: ['Out for delivery', 'Cancelled'],
  'Out for delivery': ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

export async function getOrders(db: Database, uid?: string) {
  const fields = 'id, "createdAt", customer, address, meals, total, "paymentStatus", status';
  const rows = uid
    ? await db.prepare(`SELECT ${fields} FROM orders WHERE uid = ? ORDER BY id DESC`).all(uid)
    : await db.prepare(`SELECT ${fields}, "paymentReference" FROM orders ORDER BY id DESC`).all();

  return (rows as HistoryRow[]).map(row => ({
    ...row,
    number: 'VO-' + String(row.id).padStart(5, '0'),
    meals: JSON.parse(row.meals),
    customer: JSON.parse(row.customer),
    nextSteps: nextSteps[row.status],
  }));
}

export async function changeStatus(db: Database, form: Record<string, unknown>) {
  if (typeof form?.id !== 'number' || !Number.isSafeInteger(form.id)) return { error: 'Select an order.' };
  const order = await db.prepare('SELECT status FROM orders WHERE id = ?').get(form.id);
  if (!order) return { error: 'Order not found.' };
  if (typeof order.status !== 'string' || typeof form.status !== 'string' ||
      order.status !== form.previous || !nextSteps[order.status].includes(form.status)) {
    return { error: 'Cannot make that change. Refresh the orders and check the current status.' };
  }
  const updated = await db.prepare('UPDATE orders SET status = ? WHERE id = ? AND status = ?')
    .run(form.status, form.id, form.previous);
  if (!updated.changes) return { error: 'Refresh the orders and check the current status.' };
  return { status: form.status };
}

// Use the same calendar day for every device, including orders near midnight.
const localDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function summarise(orders: SalesOrder[], now = Date.now()) {
  const daily = new Map<string, number>();
  for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
    daily.set(localDate.format(now - daysAgo * 86400000), 0);
  }

  let sales = 0;
  let pending = 0;
  const dishes = new Map<string, { name: string; quantity: number }>();
  for (const order of orders) {
    if (order.status === 'Cancelled') continue;
    if (order.status !== 'Delivered') pending++;
    sales += order.total;
    const day = localDate.format(new Date(order.createdAt));
    if (daily.has(day)) daily.set(day, (daily.get(day) ?? 0) + order.total);

    for (const meal of order.meals) {
      const dish = dishes.get(meal.itemId) || { name: meal.name, quantity: 0 };
      dish.quantity += meal.quantity;
      dishes.set(meal.itemId, dish);
    }
  }

  const popular = [...dishes.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  return { sales, pending, count: orders.length, daily: [...daily], popular };
}
