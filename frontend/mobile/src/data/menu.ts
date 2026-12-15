import type { Dish, MenuItem } from '../types/models';
import { menuItems } from './menuItems';

// Photos stay on the phone, even when prices change on the server.
const photos: Record<string, number> = {
  burger: require('../../assets/food/burger.jpg'),
  pizza: require('../../assets/food/pizza.jpg'),
  fries: require('../../assets/food/fries.jpg'),
  salad: require('../../assets/food/salad.jpg'),
  cake: require('../../assets/food/cake.jpg'),
  coffee: require('../../assets/food/coffee.jpg'),
};

export function addPhotos(items: Dish[]): MenuItem[] {
  return items.map(item => ({ ...item, image: photos[item.photo || item.id] }));
}

export const menu = addPhotos(menuItems);
