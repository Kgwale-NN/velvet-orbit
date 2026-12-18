import type { Meal, CartEntry } from '../types/models';
// Two burgers can have different extras, so each cart entry has its own ID.
export function addMeal(cart: CartEntry[], meal: Meal) {
  const lastEntry = cart[cart.length - 1];
  const id = lastEntry ? lastEntry.id + 1 : 1;
  return [...cart, { ...meal, id }];
}

export function updateMeal(cart: CartEntry[], id: number, changes: Partial<Meal>) {
  return cart.map(meal => {
    if (meal.id === id) {
      return { ...meal, ...changes };
    }
    return meal;
  });
}

export function removeMeal(cart: CartEntry[], id: number) {
  return cart.filter(meal => meal.id !== id);
}

// Restore only this meal so quantity changes to other meals are kept.
export function restoreMeal(cart: CartEntry[], meal: CartEntry, index: number) {
  if (cart.some(entry => entry.id === meal.id)) return cart;
  return [...cart.slice(0, index), meal, ...cart.slice(index)];
}

export function getCartTotal(cart: Pick<Meal, "unitPrice" | "quantity">[]) {
  let total = 0;
  for (const meal of cart) {
    total += meal.unitPrice * meal.quantity;
  }
  return total;
}
