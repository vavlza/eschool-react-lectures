// Заказы для демки про дженерик-компонент. Новый и оплаченный заказ — два типа: у оплаченного есть дата
// оплаты, у нового её нет. Такие union различают по полю-признаку status
export type NewOrder = {
  status: 'new';
  id: number;
  product: string;
  amount: number;
  paidAt: null;
};

export type PaidOrder = {
  status: 'paid';
  id: number;
  product: string;
  amount: number;
  paidAt: string;
};

export type Order = NewOrder | PaidOrder;

export const ORDERS: Order[] = [
  { status: 'new', id: 1, product: 'Клавиатура', amount: 3000, paidAt: null },
  { status: 'paid', id: 2, product: 'Мышь', amount: 1500, paidAt: '2026-12-18' },
  { status: 'paid', id: 3, product: 'Монитор', amount: 42000, paidAt: '2026-12-19' },
  { status: 'new', id: 4, product: 'Коврик', amount: 900, paidAt: null },
];
