type AdminDish = {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  photo: string;
  preset: string;
  available: boolean;
};

type Catalog = {
  restaurant: { name: string; address: string; phone: string; hours: string };
  items: AdminDish[];
};

type ChartRow = [string, number];

type Summary = {
  sales: number;
  count: number;
  pending: number;
  daily: ChartRow[];
  popular: { name: string; quantity: number }[];
};

type OrderedMeal = {
  name: string;
  quantity: number;
  unitPrice: number;
  side?: { name: string };
  drink?: { name: string };
  extras: { name: string; price: number }[];
  removed: { name: string }[];
};

type StaffOrder = {
  id: number;
  number: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  paymentReference: string;
  nextSteps: string[];
  total: number;
  customer: { name: string; surname: string; email: string; phone: string };
  address: string;
  meals: OrderedMeal[];
};
