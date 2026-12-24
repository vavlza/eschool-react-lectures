// map: тип результата — тип того, что вернул колбэк.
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

// ----- Тип результата — тип того, что вернул колбэк -----

// Вернули число — получился number[]
const amounts = ORDERS.map((order) => order.amount); // => number[]

// Тип объекта выводится из его полей. Отдельный тип для этого не нужен
const options = ORDERS.map((order) => ({ id: order.id, label: order.product })); // => { id: number; label: string; }[]

// TypeScript сравнивает типы по форме: options подходит туда, где ждут Option[], без as
type Option = { id: number; label: string };
const fitOptions: Option[] = options; // => Option[]

// ----- Ветки возвращают разное -----

// TypeScript складывает обе формы: во второй paid нет, и он становится необязательным
const rows = ORDERS.map((order) =>
  order.status === 'paid' ? { id: order.id, paid: true } : { id: order.id }
); // => ({ id: number; paid: boolean; } | { id: number; paid?: undefined; })[]

// Такой массив не пройдёт там, где ждут Row: у части элементов paid нет
type Row = { id: number; paid: boolean };
// @ts-expect-error
const row: Row = rows[0];
// ↳ Type '{ id: number; paid: boolean; } | { id: number; paid?: undefined; }' is not assignable to type 'Row'.
//   Type '{ id: number; paid?: undefined; }' is not assignable to type 'Row'.
//   Types of property 'paid' are incompatible.
//   Type 'undefined' is not assignable to type 'boolean'.

// Аннотация return у колбэка задаёт тип результата, а TypeScript проверяет каждую ветку
const rowsTyped = ORDERS.map((order): Row =>
  order.status === 'paid' ? { id: order.id, paid: true } : { id: order.id, paid: false }
); // => Row[]

// ----- Пары для Map -----

// Литерал [a, b] — это массив, а не пара: TypeScript не знает, где в нём ключ, а где значение
const entries = ORDERS.map((order) => [order.id, order]); // => (number | Order)[][]

// Map ожидает пары — отсюда и появляется as [number, Order][]
// @ts-expect-error
const byIdWrong = new Map(entries);
// ↳ No overload matches this call.
//   …
//   …
//   Argument of type '(number | Order)[][]' is not assignable to parameter of type 'Iterable<readonly [unknown, unknown]>'.
//   …

// Аннотация return — кортеж: ровно два элемента, каждый на своём месте
const pairs = ORDERS.map((order): [number, Order] => [order.id, order]); // => [number, Order][]
const byId = new Map(pairs); // => Map<number, Order>

// Если map вызывается прямо в new Map, кортеж подсказывает сам Map — он ожидает пары
const byIdInline = new Map(ORDERS.map((order) => [order.id, order])); // => Map<number, Order>

// ----- Пропустить элемент -----

// map не умеет пропускать: вместо пустого места возвращается null
const paidAtWithNull = ORDERS.map((order) => (order.status === 'paid' ? order.paidAt : null)); // => (string | null)[]

// flatMap схлопывает то, что вернул колбэк: пустой массив ничего не добавляет, и null в типе нет
const paidAt = ORDERS.flatMap((order) => (order.status === 'paid' ? [order.paidAt] : [])); // => string[]

// ----- Пустой массив -----

// Так собирают результат вместо map. Пустой массив без типа достраивается по мере push,
// но только при прямом push: в начале это any[], у return уже string[]
const collectLabels = () => {
  const labels = []; // => any[]
  for (const order of ORDERS) {
    labels.push(order.product);
  }
  return labels; // здесь labels: string[]
};

// А push внутри колбэка TypeScript предсказать не может: тип пустого массива так и остался
// неизвестен — уже на следующей строке. Отсюда и появляется as string[]
const collectWrong = () => {
  // @ts-expect-error
  const labels = [];
  // ↳ Variable 'labels' implicitly has type 'any[]' in some locations where its type cannot be determined.
  ORDERS.forEach((order) => labels.push(order.product));
  // @ts-expect-error
  return labels;
  // ↳ Variable 'labels' implicitly has an 'any[]' type.
};

// Тип у пустого массива указывают, если без него не обойтись
const typedLabels: string[] = []; // => string[]
