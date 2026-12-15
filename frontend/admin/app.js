const byId = id => document.getElementById(id);
const login = byId('signIn');
const restaurantForm = byId('restaurantForm');
const dishForm = byId('dishForm');
let token = '';
let catalog;
let expiryTimer;

const presets = {
  burger: 'Burger', pizza: 'Pizza', fries: 'Chips',
  salad: 'Salad', cake: 'Cake', coffee: 'Coffee',
};
for (const [id, label] of Object.entries(presets)) {
  dishForm.elements.photo.add(new Option(label, id));
  dishForm.elements.preset.add(new Option(label, id));
}

function resetScreen() {
  resetOrders();
  clearTimeout(expiryTimer);
  token = '';
  catalog = null;
  document.querySelector('dialog[open]')?.close();
  byId('dashboard').hidden = true;
  byId('logout').hidden = true;
  byId('login').hidden = false;
  login.reset();
  login.querySelector('output').textContent = '';
  byId('items').replaceChildren();
}

async function request(path, body) {
  const response = await fetch(path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      resetScreen();
      login.querySelector('output').textContent = result.error;
    }
    throw new Error(result.error);
  }
  return result;
}

function renderItems() {
  const search = byId('search').value.toLowerCase().trim();
  const grid = byId('items');
  grid.replaceChildren();
  for (const dish of catalog.items) {
    if (!(dish.name + ' ' + dish.category).toLowerCase().includes(search)) continue;
    const card = byId('dishCard').content.cloneNode(true);
    card.querySelector('img').src = '/admin/photos/' + dish.photo;
    card.querySelector('small').textContent = dish.category;
    const status = card.querySelector('span');
    status.textContent = dish.available ? 'Available' : 'Sold out';
    status.classList.toggle('off', !dish.available);
    card.querySelector('h3').textContent = dish.name;
    card.querySelector('p').textContent = dish.description;
    card.querySelector('strong').textContent = 'R' + dish.price;
    card.querySelector('button').onclick = () => openDish(dish);
    grid.append(card);
  }
  if (!grid.children.length) grid.textContent = search ? 'No matches. Try another name.' : 'Add your first dish.';
}

function render(message = '') {
  const { restaurant, items } = catalog;
  byId('name').textContent = restaurant.name;
  byId('location').textContent = [restaurant.address, restaurant.phone, restaurant.hours].filter(Boolean).join(' · ');
  const available = items.filter(item => item.available).length;
  byId('count').textContent = items.length;
  byId('active').textContent = available;
  byId('hiddenCount').textContent = items.length - available;
  byId('message').textContent = message;
  byId('categories').replaceChildren();
  for (const category of new Set(items.map(item => item.category))) {
    byId('categories').append(new Option(category, category));
  }
  renderItems();
}

login.onsubmit = async event => {
  event.preventDefault();
  const button = login.querySelector('button');
  button.disabled = true;
  try {
    const session = await request('/login', Object.fromEntries(new FormData(login)));
    token = session.token;
    login.reset();
    catalog = await request('/admin/catalog');
    byId('login').hidden = true;
    byId('dashboard').hidden = false;
    byId('logout').hidden = false;
    byId('search').value = '';
    expiryTimer = setTimeout(resetScreen, 60 * 60 * 1000);
    render();
  } catch (error) {
    login.querySelector('output').textContent = error.message;
  } finally {
    button.disabled = false;
  }
};

byId('logout').onclick = () => {
  request('/logout', {}).catch(() => {});
  resetScreen();
};
byId('search').oninput = renderItems;
byId('editRestaurant').onclick = () => {
  for (const [key, value] of Object.entries(catalog.restaurant)) {
    restaurantForm.elements[key].value = value;
  }
  restaurantForm.querySelector('output').textContent = '';
  byId('restaurantDialog').showModal();
};

function openDish(dish) {
  dishForm.reset();
  dishForm.elements.id.value = dish?.id || '';
  if (dish) {
    for (const key of ['name', 'category', 'price', 'description', 'photo', 'preset']) {
      dishForm.elements[key].value = dish[key];
    }
    dishForm.elements.available.checked = dish.available;
  }
  byId('dishTitle').textContent = dish ? 'Edit dish' : 'Add dish';
  byId('remove').hidden = !dish;
  dishForm.querySelector('output').textContent = '';
  byId('dishDialog').showModal();
}

byId('add').onclick = () => openDish();
for (const button of document.querySelectorAll('.cancel')) {
  button.onclick = () => button.closest('dialog').close();
}

async function save(form, path, data, message) {
  const dialog = form.closest('dialog');
  const buttons = form.querySelectorAll('button');
  buttons.forEach(button => button.disabled = true);
  dialog.oncancel = event => event.preventDefault();
  try {
    catalog = await request('/admin/' + path, data);
    byId('search').value = '';
    render(message);
    dialog.close();
  } catch (error) {
    form.querySelector('output').textContent = error.message;
  } finally {
    buttons.forEach(button => button.disabled = false);
    dialog.oncancel = null;
  }
}

restaurantForm.onsubmit = event => {
  event.preventDefault();
  save(restaurantForm, 'restaurant', Object.fromEntries(new FormData(restaurantForm)), 'Restaurant details saved.');
};

dishForm.onsubmit = event => {
  event.preventDefault();
  const dish = Object.fromEntries(new FormData(dishForm));
  dish.price = Number(dish.price);
  dish.available = dishForm.elements.available.checked;
  save(dishForm, 'dish', dish, 'Dish saved. Pull down on the mobile menu to refresh.');
};

byId('remove').onclick = () => {
  if (confirm('Delete this dish from the menu? Past orders will keep their details.')) {
    save(dishForm, 'delete', { id: dishForm.elements.id.value }, 'Dish deleted.');
  }
};
