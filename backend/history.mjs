const nextSteps = {
  Received: ['Preparing', 'Cancelled'],
  Preparing: ['Out for delivery', 'Cancelled'],
  'Out for delivery': ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

export function getOrders(db, uid) {
  const fields = 'id, createdAt, customer, address, meals, total, paymentStatus, status';
  const rows = uid
    ? db.prepare(`SELECT ${fields} FROM orders WHERE uid = ? ORDER BY id DESC`).all(uid)
    : db.prepare(`SELECT ${fields} FROM orders ORDER BY id DESC`).all();

  return rows.map(row => ({
    ...row,
    number: 'VO-' + String(row.id).padStart(5, '0'),
    meals: JSON.parse(row.meals),
    customer: JSON.parse(row.customer),
    nextSteps: nextSteps[row.status],
  }));
}

export function changeStatus(db, form) {
  if (!Number.isSafeInteger(form?.id)) return { error: 'Select an order.' };
  const order = db.prepare('SELECT status FROM orders WHERE id = ?').get(form.id);
  if (!order) return { error: 'Order not found.' };
  if (order.status !== form.previous || !nextSteps[order.status].includes(form.status)) {
    return { error: 'Cannot make that change. Refresh the orders and check the current status.' };
  }
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(form.status, form.id);
  return { status: form.status };
}

// Use the same calendar day for every device, including orders near midnight.
const localDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function summarise(orders, now = Date.now()) {
  const daily = new Map();
  for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
    daily.set(localDate.format(now - daysAgo * 86400000), 0);
  }

  let sales = 0;
  let pending = 0;
  const dishes = new Map();
  for (const order of orders) {
    if (order.status === 'Cancelled') continue;
    if (order.status !== 'Delivered') pending++;
    sales += order.total;
    const day = localDate.format(new Date(order.createdAt));
    if (daily.has(day)) daily.set(day, daily.get(day) + order.total);

    for (const meal of order.meals) {
      const dish = dishes.get(meal.itemId) || { name: meal.name, quantity: 0 };
      dish.quantity += meal.quantity;
      dishes.set(meal.itemId, dish);
    }
  }

  const popular = [...dishes.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  return { sales, pending, count: orders.length, daily: [...daily], popular };
}
