import type { PricedChoice, Dish } from '../types/models';
// Included sides and removed ingredients do not change the price.
export function getUnitPrice(item: Dish, drink: PricedChoice | undefined, extras: PricedChoice[]) {
  let price = item.price;

  if (drink) {
    price += drink.price;
  }

  for (const extra of extras) {
    price += extra.price;
  }

  return price;
}
