// app.js supplies the signed-in request function and the byId shortcut.
const money = value => 'R' + value.toLocaleString('en-ZA');
const orderDate = new Intl.DateTimeFormat('en-ZA', {
  timeZone: 'Africa/Johannesburg', dateStyle: 'medium', timeStyle: 'short',
});
let orders = [];
let selectedOrder;

function showOrders(open) {
  byId('menuPanel').hidden = open;
  byId('ordersPanel').hidden = !open;
  byId('menuTab').setAttribute('aria-pressed', String(!open));
  byId('orderTab').setAttribute('aria-pressed', String(open));
  if (open) loadOrders();
}

function resetOrders() {
  orders = [];
  selectedOrder = null;
  showOrders(false);
  byId('report').hidden = true;
  byId('findOrder').value = '';
  byId('filterStatus').value = '';
  byId('orderDetails').replaceChildren();
  byId('history').replaceChildren();
}

function element(tag, text, className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function drawChart(container, rows, format) {
  container.replaceChildren();
  const maximum = Math.max(1, ...rows.map(row => row[1]));
  for (const [name, value] of rows) {
    const row = element('div', '', 'bar');
    const bar = document.createElement('progress');
    bar.max = maximum;
    bar.value = value;
    bar.setAttribute('aria-label', name + ' ' + format(value));
    row.append(element('span', name), bar, element('strong', format(value)));
    container.append(row);
  }
  if (!rows.length) container.textContent = 'No dishes ordered yet.';
}

function renderSummary(summary) {
  byId('sales').textContent = money(summary.sales);
  byId('orderCount').textContent = summary.count;
  byId('pending').textContent = summary.pending;
  const days = summary.daily.map(([date, total]) => [
    new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', timeZone: 'Africa/Johannesburg',
    }), total,
  ]);
  drawChart(byId('daily'), days, money);
  drawChart(byId('popular'), summary.popular.map(dish => [dish.name, dish.quantity]), String);
}

function renderHistory() {
  const history = byId('history');
  const query = byId('findOrder').value.trim().toLowerCase();
  const status = byId('filterStatus').value;
  history.replaceChildren();

  for (const order of orders) {
    const { name, surname, email } = order.customer;
    const fullName = name + ' ' + surname;
    if (status && order.status !== status) continue;
    if (![order.number, fullName, email].some(value => value.toLowerCase().includes(query))) continue;

    const row = element('article', '', 'glass order');
    const receipt = element('div', '');
    receipt.append(element('strong', order.number), element('time', orderDate.format(new Date(order.createdAt))));
    const badge = element('span', order.status, 'status');
    badge.dataset.status = order.status;
    const button = element('button', 'View order');
    button.setAttribute('aria-label', 'View order ' + order.number);
    button.onclick = () => openReceipt(order);
    row.append(receipt, element('span', fullName), badge, element('strong', money(order.total)), button);
    history.append(row);
  }
  if (!history.children.length) {
    history.textContent = orders.length ? 'No matching orders. Try another search or status.' : 'No orders yet.';
  }
}

async function loadOrders(message = '') {
  const currentToken = token;
  byId('refreshOrders').disabled = true;
  byId('reportMessage').textContent = 'Loading orders…';
  try {
    const result = await request('/admin/orders');
    if (currentToken !== token) return;
    orders = result.orders;
    renderSummary(result.summary);
    renderHistory();
    byId('report').hidden = false;
    byId('reportMessage').textContent = message;
  } catch (error) {
    byId('reportMessage').textContent = message + ' Could not load orders. ' + error.message;
  } finally {
    byId('refreshOrders').disabled = false;
  }
}

function openReceipt(order) {
  selectedOrder = order;
  const details = byId('orderDetails');
  const customer = order.customer;
  byId('orderNumber').textContent = order.number;
  details.replaceChildren(
    element('strong', order.status + ' · ' + orderDate.format(new Date(order.createdAt))),
    element('p', customer.name + ' ' + customer.surname),
    element('p', customer.phone + ' · ' + customer.email),
    element('p', 'Deliver to ' + order.address),
  );
  for (const meal of order.meals) {
    const choices = [meal.side?.name, meal.drink?.name].filter(Boolean);
    for (const extra of meal.extras) choices.push(extra.name + ' (+' + money(extra.price) + ')');
    for (const removed of meal.removed) choices.push('No ' + removed.name);
    details.append(element('h3', meal.quantity + ' × ' + meal.name + ' · ' + money(meal.quantity * meal.unitPrice)));
    if (choices.length) details.append(element('p', choices.join(' · ')));
  }
  details.append(element('h3', 'Total ' + money(order.total)), element('p', order.paymentStatus + ' payment'));
  byId('nextStatus').replaceChildren(...order.nextSteps.map(step => new Option(step, step)));
  byId('statusLabel').hidden = !order.nextSteps.length;
  byId('saveStatus').hidden = !order.nextSteps.length;
  byId('statusForm').querySelector('output').textContent = '';
  byId('receipt').showModal();
}

byId('statusForm').onsubmit = async event => {
  event.preventDefault();
  const order = selectedOrder;
  const status = byId('nextStatus').value;
  if (!order.nextSteps.includes(status)) return;
  if (status === 'Cancelled' && !confirm('Cancel ' + order.number + '? This cannot be undone.')) return;

  const dialog = byId('receipt');
  const close = dialog.querySelector('.cancel');
  dialog.oncancel = event => event.preventDefault();
  close.disabled = true;
  byId('saveStatus').disabled = true;
  try {
    await request('/admin/status', { id: order.id, previous: order.status, status });
    dialog.close();
    await loadOrders(order.number + ' updated to ' + status + '.');
  } catch (error) {
    dialog.querySelector('output').textContent = error.message;
  } finally {
    dialog.oncancel = null;
    close.disabled = false;
    byId('saveStatus').disabled = false;
  }
};

byId('menuTab').onclick = () => showOrders(false);
byId('orderTab').onclick = () => showOrders(true);
byId('refreshOrders').onclick = () => loadOrders();
byId('findOrder').oninput = renderHistory;
byId('filterStatus').onchange = renderHistory;
