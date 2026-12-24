// filter: тип результата зависит от предиката. Значения во всех вариантах одинаковые, различия — только в типах.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// ----- Простые значения -----

const SCORES = [5, null, 8, null, 3]; // => (number | null)[]

// Проверка — одно выражение, и TypeScript сам выводит у колбэка предикат
const withoutNull = SCORES.filter((score) => score !== null); // => number[]

// То же условие отдельной функцией: «score is number» в типе функции TypeScript дописал сам
const isScore = (score: number | null) => score !== null; // => (score: number | null) => score is number
const withoutNullNamed = SCORES.filter(isScore); // => number[]

// С несколькими return TypeScript не сводит логику к одному условию, и предикат не выводится
const withNull = SCORES.filter((score) => {
  if (score === null) {
    return false;
  }
  return true;
}); // => (number | null)[]

// Предикат пишут руками, когда проверка не сводится к одному выражению. Возвращаемый тип
// «score is number» — обещание: функция вернула true, значит параметр — число
const isScoreExplicit = (score: number | null): score is number => {
  if (score === null) {
    return false;
  }
  return true;
}; // => (score: number | null) => score is number
const withoutNullExplicit = SCORES.filter(isScoreExplicit); // => number[]

// Boolean — обычная функция, о типах она не знает
const viaBoolean = SCORES.filter(Boolean); // => (number | null)[]

// ----- Поле внутри объекта -----

// Так данные описывают чаще всего: дата оплаты есть не у всех, поэтому string | null
type FlatOrder = { id: number; product: string; paidAt: string | null };

const FLAT: FlatOrder[] = [
  { id: 1, product: 'Клавиатура', paidAt: null },
  { id: 2, product: 'Мышь', paidAt: '2026-12-18' },
  { id: 3, product: 'Монитор', paidAt: '2026-12-19' },
  { id: 4, product: 'Коврик', paidAt: null },
]; // => FlatOrder[]

// Элементы отобраны верно, но тип элемента прежний: filter сужает тип элемента, а не поля внутри него.
// paidAt так и остался string | null
const flatPaid = FLAT.filter((order) => order.paidAt !== null); // => FlatOrder[]
// @ts-expect-error
flatPaid[0].paidAt.slice(0, 10);
// ↳ Object is possibly 'null'.

// Оплаченный заказ — производный тип: всё то же, но paidAt — строка
type PaidFlatOrder = Omit<FlatOrder, 'paidAt'> & { paidAt: string };

// as уверяет компилятор, что в массиве уже другой тип, и не проверяет этого: уберите из проверки
// paidAt !== null — TypeScript не заметит
const flatPaidAsCast = FLAT.filter((order) => order.paidAt !== null) as PaidFlatOrder[]; // => PaidFlatOrder[]

// Предикат связывает тип с проверкой, и проверка остаётся на виду
const isPaidFlat = (order: FlatOrder): order is PaidFlatOrder => order.paidAt !== null; // => (order: FlatOrder) => order is PaidFlatOrder
const flatPaidGuarded = FLAT.filter(isPaidFlat); // => PaidFlatOrder[]

// ----- Дискриминированный union -----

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

// Статус и дата связаны. Члены union различаются полем status, поэтому после проверки
// order.status === 'paid' остаётся только PaidOrder, и предикат выводится сам
const paid = ORDERS.filter((order) => order.status === 'paid'); // => PaidOrder[]
const newOrders = ORDERS.filter((order) => order.status !== 'paid'); // => NewOrder[]

// У find правило то же, а undefined добавляется потому, что поиск может ничего не найти
const firstPaid = ORDERS.find((order) => order.paidAt !== null); // => PaidOrder | undefined
