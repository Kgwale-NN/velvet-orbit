import type { Dish } from '../types/models';
// Prices are in South African rand.
const sides = [{ name: 'Chips' }, { name: 'Garden salad' }, { name: 'Slaw' }];
const drinks = [
  { name: 'No drink', price: 0 },
  { name: 'Still water', price: 15 },
  { name: 'Lemonade', price: 22 },
];

export const menuItems: Dish[] = [
  {
    id: 'burger',
    sides,
    drinks,
    extras: [{ name: 'Extra cheddar', price: 12 }, { name: 'Bacon', price: 18 }],
    removable: [{ name: 'Lettuce' }, { name: 'Tomato' }, { name: 'House sauce' }],
    name: 'Smoky beef burger',
    category: 'Mains',
    price: 95,
    description: 'Grilled beef, cheddar, lettuce, tomato and smoky house sauce.',
  },
  {
    id: 'pizza',
    sides,
    drinks,
    extras: [{ name: 'Mushrooms', price: 10 }, { name: 'Extra mozzarella', price: 15 }],
    removable: [{ name: 'Basil' }],
    name: 'Margherita pizza',
    category: 'Mains',
    price: 110,
    description: 'A thin, crisp base with tomato, mozzarella and fresh basil.',
  },
  {
    id: 'fries',
    extras: [{ name: 'Garlic mayo', price: 6 }, { name: 'Chilli sauce', price: 5 }],
    removable: [{ name: 'Parmesan' }, { name: 'Parsley' }],
    name: 'Parmesan chips',
    category: 'Sides',
    price: 38,
    description: 'Golden chips tossed with grated Parmesan and parsley.',
  },
  {
    id: 'salad',
    extras: [{ name: 'Feta', price: 12 }, { name: 'Grilled chicken', price: 25 }],
    removable: [{ name: 'Avocado' }, { name: 'Chickpeas' }],
    name: 'Rainbow salad',
    category: 'Sides',
    price: 55,
    description: 'Avocado, chickpeas, sweet potato and crunchy greens.',
  },
  {
    id: 'cake',
    extras: [{ name: 'Vanilla ice cream', price: 15 }, { name: 'Cream', price: 8 }],
    name: 'Chocolate cake',
    category: 'Desserts',
    price: 48,
    description: 'A slice of chocolate sponge with rich ganache and cocoa cream.',
  },
  {
    id: 'coffee',
    extras: [{ name: 'Espresso shot', price: 10 }, { name: 'Vanilla syrup', price: 6 }],
    removable: [{ name: 'Ice' }],
    name: 'Iced latte',
    category: 'Drinks',
    price: 35,
    description: 'Espresso poured over cold milk and ice.',
  },
];
