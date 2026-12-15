// Included sides and removed ingredients do not change the price.
export function getUnitPrice(item, drink, extras) {
  let price = item.price;

  if (drink) {
    price += drink.price;
  }

  for (const extra of extras) {
    price += extra.price;
  }

  return price;
}
