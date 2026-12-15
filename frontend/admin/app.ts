function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error('Missing element ' + id);
  return element as T;
}

function field(form: HTMLFormElement, name: string) {
  const control = form.elements.namedItem(name);
  if (control instanceof HTMLInputElement || control instanceof HTMLSelectElement ||
      control instanceof HTMLTextAreaElement) return control;
  throw new Error('Missing form field ' + name);
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Request failed.';
}

const login = byId<HTMLFormElement>('signIn');
const restaurantForm = byId<HTMLFormElement>('restaurantForm');
const dishForm = byId<HTMLFormElement>('dishForm');
let token = '';
let catalog: Catalog | null = null;
let expiryTimer: number | undefined;

const presets = {
  burger: 'Burger', pizza: 'Pizza', fries: 'Chips',
  salad: 'Salad', cake: 'Cake', coffee: 'Coffee',
};
for (const [id, label] of Object.entries(presets)) {
  (field(dishForm, "photo") as HTMLSelectElement).add(new Option(label, id));
  (field(dishForm, "preset") as HTMLSelectElement).add(new Option(label, id));
}

function resetScreen() {
  resetOrders();
  clearTimeout(expiryTimer);
  token = '';
  catalog = null;
  document.querySelector<HTMLDialogElement>('dialog[open]')?.close();
  byId('dashboard').hidden = true;
  byId('logout').hidden = true;
  byId('login').hidden = false;
  login.reset();
  login.querySelector('output')!.textContent = '';
  byId('items').replaceChildren();
}

async function request<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      resetScreen();
      login.querySelector('output')!.textContent = result.error;
    }
    throw new Error(result.error);
  }
  return result;
}

function renderItems() {
  if (!catalog) return;
  const search = byId<HTMLInputElement>('search').value.toLowerCase().trim();
  const grid = byId('items');
  grid.replaceChildren();
  for (const dish of catalog.items) {
    if (!(dish.name + ' ' + dish.category).toLowerCase().includes(search)) continue;
    const card = byId<HTMLTemplateElement>('dishCard').content.cloneNode(true) as DocumentFragment;
    card.querySelector('img')!.src = '/admin/photos/' + dish.photo;
    card.querySelector('small')!.textContent = dish.category;
    const status = card.querySelector('span')!;
    status.textContent = dish.available ? 'Available' : 'Sold out';
    status.classList.toggle('off', !dish.available);
    card.querySelector('h3')!.textContent = dish.name;
    card.querySelector('p')!.textContent = dish.description;
    card.querySelector('strong')!.textContent = 'R' + dish.price;
    card.querySelector('button')!.onclick = () => openDish(dish);
    grid.append(card);
  }
  if (!grid.children.length) grid.textContent = search ? 'No matches. Try another name.' : 'Add your first dish.';
}

function render(message = '') {
  if (!catalog) return;
  const { restaurant, items } = catalog;
  byId('name').textContent = restaurant.name;
  byId('location').textContent = [restaurant.address, restaurant.phone, restaurant.hours].filter(Boolean).join(' · ');
  const available = items.filter(item => item.available).length;
  byId('count').textContent = String(items.length);
  byId('active').textContent = String(available);
  byId('hiddenCount').textContent = String(items.length - available);
  byId('message').textContent = message;
  byId('categories').replaceChildren();
  for (const category of new Set(items.map(item => item.category))) {
    byId('categories').append(new Option(category, category));
  }
  renderItems();
}

login.onsubmit = async event => {
  event.preventDefault();
  const button = login.querySelector('button')!;
  button.disabled = true;
  try {
    const session = await request<{ token: string }>('/login', Object.fromEntries(new FormData(login)));
    token = session.token;
    login.reset();
    catalog = await request<Catalog>('/admin/catalog');
    byId('login').hidden = true;
    byId('dashboard').hidden = false;
    byId('logout').hidden = false;
    byId<HTMLInputElement>('search').value = '';
    expiryTimer = setTimeout(resetScreen, 60 * 60 * 1000);
    render();
  } catch (error) {
    login.querySelector('output')!.textContent = errorMessage(error);
  } finally {
    button.disabled = false;
  }
};

byId('logout').onclick = () => {
  request('/logout', {}).catch(() => {});
  resetScreen();
};
byId<HTMLInputElement>('search').oninput = renderItems;
byId('editRestaurant').onclick = () => {
  if (!catalog) return;
  for (const [key, value] of Object.entries(catalog.restaurant)) {
    field(restaurantForm, key).value = value;
  }
  restaurantForm.querySelector('output')!.textContent = '';
  byId<HTMLDialogElement>('restaurantDialog').showModal();
};

function openDish(dish?: AdminDish) {
  dishForm.reset();
  field(dishForm, 'id').value = dish?.id || '';
  if (dish) {
    for (const key of ['name', 'category', 'price', 'description', 'photo', 'preset'] as const) {
      field(dishForm, key).value = String(dish[key]);
    }
    (field(dishForm, 'available') as HTMLInputElement).checked = dish.available;
  }
  byId('dishTitle').textContent = dish ? 'Edit dish' : 'Add dish';
  byId('remove').hidden = !dish;
  dishForm.querySelector('output')!.textContent = '';
  byId<HTMLDialogElement>('dishDialog').showModal();
}

byId('add').onclick = () => openDish();
for (const button of document.querySelectorAll<HTMLButtonElement>('.cancel')) {
  button.onclick = () => button.closest('dialog')!.close();
}

async function save(form: HTMLFormElement, path: string, data: object, message: string) {
  const dialog = form.closest('dialog')!;
  const buttons = form.querySelectorAll('button');
  buttons.forEach(button => button.disabled = true);
  dialog.oncancel = event => event.preventDefault();
  try {
    catalog = await request<Catalog>('/admin/' + path, data);
    byId<HTMLInputElement>('search').value = '';
    render(message);
    dialog.close();
  } catch (error) {
    form.querySelector('output')!.textContent = errorMessage(error);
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
  const dish: Record<string, unknown> = Object.fromEntries(new FormData(dishForm));
  dish.price = Number(dish.price);
  dish.available = (field(dishForm, 'available') as HTMLInputElement).checked;
  save(dishForm, 'dish', dish, 'Dish saved. Pull down on the mobile menu to refresh.');
};

byId('remove').onclick = () => {
  if (confirm('Delete this dish from the menu? Past orders will keep their details.')) {
    save(dishForm, 'delete', { id: field(dishForm, 'id').value }, 'Dish deleted.');
  }
};
