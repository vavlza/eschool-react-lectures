// reduce: тип аккумулятора задаёт начальное значение.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// Новый и оплаченный заказ — два типа: у оплаченного есть дата оплаты, у нового её нет.
// Такие union различают по полю-признаку status
type NewOrder = { status: 'new'; id: number; product: string; amount: number; paidAt: null };
type PaidOrder = { status: 'paid'; id: number; product: string; amount: number; paidAt: string };
type Order = NewOrder | PaidOrder;

const ORDERS: Order[] = [
  { status: 'new', id: 1, product: 'Клавиатура', amount: 3000, paidAt: null },
  { status: 'paid', id: 2, product: 'Мышь', amount: 1500, paidAt: '2026-12-18' },
  { status: 'paid', id: 3, product: 'Монитор', amount: 42000, paidAt: '2026-12-19' },
  { status: 'new', id: 4, product: 'Коврик', amount: 900, paidAt: null },
]; // => Order[]

type Status = Order['status']; // => "new" | "paid"

// ----- Аккумулятор — начальное значение -----

// Начальное значение 0: аккумулятор — число, и sum + order.amount — тоже число
const total = ORDERS.reduce((sum, order) => sum + order.amount, 0); // => number

// Без начального значения аккумулятором становится первый элемент массива. В подсказке редактора
// тип результата показан именем алиаса Order
const largest = ORDERS.reduce((max, order) => (order.amount > max.amount ? order : max)); // => Order

// Аккумулятор другого типа, чем элементы: Map. Тип аккумулятора задаёт начальное значение
const byId = ORDERS.reduce((map, order) => map.set(order.id, order), new Map<number, Order>()); // => Map<number, Order>

// Без начального значения TypeScript ждёт аккумулятор того же типа, что элементы
// @ts-expect-error
ORDERS.reduce((map: Map<number, Order>, order) => map.set(order.id, order));
// ↳ Argument of type '(map: Map<number, Order>, order: Order) => Map<number, Order>' is not assignable to parameter of type '(previousValue: Order, currentValue: Order, currentIndex: number, array: Order[]) => Order'.
//   Types of parameters 'map' and 'previousValue' are incompatible.
//   Type 'Order' is not assignable to type 'Map<number, Order>'.
//   …

// ----- Группировка -----

type Groups = Record<Status, Order[]>;

// Каждый шаг возвращает новый объект, как и в стейте React
const addOrder = (groups: Groups, order: Order): Groups => ({
  ...groups,
  [order.status]: [...groups[order.status], order],
});

// Пустой объект не проходит проверку: индексировать {} статусом нельзя. Поэтому в reduce
// с начальным значением {} и появляется as
// @ts-expect-error
const addToEmpty = (groups: {}, order: Order) => groups[order.status];
// ↳ Element implicitly has an 'any' type because expression of type '"new" | "paid"' can't be used to index type '{}'.
//   Property 'new' does not exist on type '{}'.

// as уверяет компилятор, что ключи уже есть, хотя на первом шаге их нет: без ?? [] этот код падает
// в рантайме — TypeError: groups[order.status] is not iterable. И переименование статуса компилятор
// не заметит
const groupsAsCast = ORDERS.reduce(
  (groups, order) => ({ ...groups, [order.status]: [...(groups[order.status] ?? []), order] }),
  {} as Groups
); // => Groups

// Тип задаётся начальным значением: все ключи на месте, и это проверено
const EMPTY_GROUPS: Groups = { new: [], paid: [] }; // => Groups
const groups = ORDERS.reduce(addOrder, EMPTY_GROUPS); // => Groups

// Или параметром reduce: тогда начальное значение проверяется на соответствие типу аккумулятора
const counts = ORDERS.reduce<Record<Status, number>>(
  (counts, order) => ({ ...counts, [order.status]: counts[order.status] + 1 }),
  { new: 0, paid: 0 }
); // => Record<"new" | "paid", number>

// А здесь аннотация не нужна: у начального значения уже есть оба ключа, и тип выводится из него
const tally = ORDERS.reduce(
  (tally, order) => ({ ...tally, [order.status]: tally[order.status] + 1 }),
  { new: 0, paid: 0 }
); // => { new: number; paid: number; }