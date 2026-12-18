export const orderTabs = ['Upcoming orders', 'Past orders'] as const;
export type OrderTab = typeof orderTabs[number];

export function orderTab(status: string): OrderTab {
  return status === 'Delivered' || status === 'Cancelled' ? 'Past orders' : 'Upcoming orders';
}

export function itemCountLabel(meals: { quantity: number }[]) {
  const count = meals.reduce((sum, meal) => sum + meal.quantity, 0);
  return count === 1 ? '1 item' : count + ' items';
}
