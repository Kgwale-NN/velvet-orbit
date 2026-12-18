import test from 'node:test';
import assert from 'node:assert/strict';
import { addMeal, getCartTotal, removeMeal, restoreMeal, updateMeal } from '../src/utils/cart.ts';
import { getUnitPrice } from '../src/utils/pricing.ts';

const burger = { id: 'burger', name: 'Burger', category: 'Mains', description: 'Beef', image: 1, price: 95, extras: [] };
const cheddar = { name: 'Extra cheddar', price: 12 };
const plain = { item: burger, removed: [], quantity: 1, extras: [], unitPrice: 95 };
const withCheese = {
  item: burger,
  removed: [],
  quantity: 2,
  extras: [cheddar],
  unitPrice: getUnitPrice(burger, undefined, [cheddar]),
};

test('two cheese burgers and one plain burger cost R309', () => {
  const cart = addMeal(addMeal([], withCheese), plain);
  assert.equal(getCartTotal(cart), 309);
  assert.notEqual(cart[0].id, cart[1].id);
});

test('editing a meal leaves the other entry and original cart alone', () => {
  const cart = addMeal(addMeal([], plain), plain);
  const edited = updateMeal(cart, cart[0].id, withCheese);
  assert.equal(edited.length, 2);
  assert.equal(edited[0].id, cart[0].id);
  assert.deepEqual(edited[0].extras, [cheddar]);
  assert.deepEqual(edited[1].extras, []);
  assert.equal(getCartTotal(cart), 190);
  assert.equal(getCartTotal(edited), 309);
});

test('quantity changes preserve extras and update the total', () => {
  const cart = addMeal([], withCheese);
  const updated = updateMeal(cart, cart[0].id, { quantity: 3 });
  assert.deepEqual(updated[0].extras, [cheddar]);
  assert.equal(getCartTotal(updated), 321);
});

test('remove only the selected entry and return zero for an empty cart', () => {
  const cart = addMeal(addMeal([], plain), withCheese);
  const remaining = removeMeal(cart, cart[0].id);
  assert.equal(remaining.length, 1);
  assert.equal(getCartTotal(remaining), 214);
  assert.equal(getCartTotal(removeMeal(remaining, remaining[0].id)), 0);
});

test('undo keeps the original options, position and later edits without duplicates', () => {
  const cart = addMeal(addMeal([], withCheese), plain);
  const remaining = updateMeal(removeMeal(cart, cart[0].id), cart[1].id, { quantity: 3 });
  const restored = restoreMeal(remaining, cart[0], 0);
  assert.deepEqual(restored[0], cart[0]);
  assert.equal(getCartTotal(restored), 499);
  assert.equal(restoreMeal(restored, cart[0], 0).length, 2);
  assert.deepEqual(restoreMeal([], cart[0], 0), [cart[0]]);
});
