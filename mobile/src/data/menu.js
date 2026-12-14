import { menuItems } from './menuItems';

// Only the phone needs to load photos. The server uses the same menu for prices.
const photos = {
  burger: require('../../assets/food/burger.jpg'),
  pizza: require('../../assets/food/pizza.jpg'),
  fries: require('../../assets/food/fries.jpg'),
  salad: require('../../assets/food/salad.jpg'),
  cake: require('../../assets/food/cake.jpg'),
  coffee: require('../../assets/food/coffee.jpg'),
};

export const menu = menuItems.map(item => ({ ...item, image: photos[item.id] }));
