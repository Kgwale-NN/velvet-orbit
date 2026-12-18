export type Choice = { name: string; price?: number };
export type PricedChoice = { name: string; price: number };

export type Dish = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  photo?: string;
  sides?: Choice[];
  drinks?: PricedChoice[];
  extras: PricedChoice[];
  removable?: Choice[];
};

// React Native assigns a numeric ID to each bundled photo.
export type MenuItem = Dish & { image: number };

export type Restaurant = {
  name: string;
  address?: string;
  hours?: string;
  phone?: string;
};

export type Choices = {
  side?: Choice;
  drink?: PricedChoice;
  extras: PricedChoice[];
  removed: Choice[];
};

export type Meal = Choices & {
  item: MenuItem;
  quantity: number;
  unitPrice: number;
};

// The cart gives each meal its own ID so two burgers can have different extras.
export type CartEntry = Meal & { id: number };

export type Profile = {
  name: string;
  surname: string;
  phone: string;
  email: string;
  address: string;
  cardId: string;
};

export type AccountForm = Profile & { password: string };
export type User = Profile & { uid: string };
export type Session = { token: string; user: User };
export type PendingOrder = { details: string; requestId: string };

export type Receipt = {
  paymentStatus?: string;
  number: string;
  status: string;
  address: string;
  total: number;
  createdAt: string;
};

export type PastOrder = Receipt & {
  meals: (Choices & { itemId: string; name: string; quantity: number; unitPrice: number })[];
};
