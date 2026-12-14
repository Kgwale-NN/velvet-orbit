// Two burgers can have different extras, so each cart entry has its own ID.
export function addMeal(cart, meal) {
  const lastEntry = cart[cart.length - 1];
  const id = lastEntry ? lastEntry.id + 1 : 1;
  return [...cart, { ...meal, id }];
}

export function updateMeal(cart, id, changes) {
  return cart.map(meal => {
    if (meal.id === id) {
      return { ...meal, ...changes };
    }
    return meal;
  });
}

export function removeMeal(cart, id) {
  return cart.filter(meal => meal.id !== id);
}

export function getCartTotal(cart) {
  let total = 0;
  for (const meal of cart) {
    total += meal.unitPrice * meal.quantity;
  }
  return total;
}
