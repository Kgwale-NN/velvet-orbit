import { request } from './api';
import { getCartTotal } from '../utils/cart';

// Send names and quantities so the server can check prices using its own menu.
export function buildOrder(cart, address, cardId) {
  return {
    address: address.trim(),
    cardId,
    total: getCartTotal(cart),
    meals: cart.map(meal => ({
      itemId: meal.item.id,
      quantity: meal.quantity,
      side: meal.side?.name,
      drink: meal.drink?.name,
      extras: meal.extras.map(extra => extra.name),
      removed: meal.removed.map(option => option.name),
    })),
  };
}

export function submitOrder(token, order, requestId) {
  return request('/orders', { ...order, requestId }, token);
}
