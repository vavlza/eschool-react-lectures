// Массивы и кортежи.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// ----- Два способа записать тип массива -----

// Тип элемента и [] — так пишут почти всегда
const tags: string[] = ['новый', 'оплачен']; // => string[]

// Array<T> — то же самое другим синтаксисом: Array — тип-дженерик, тип элемента передают в угловых
// скобках, как аргумент функции. Оба типа взаимозаменяемы, и наведение показывает их одинаково
const amounts: Array<number> = [3000, 1500]; // => number[]

// ----- Откуда берётся тип элемента -----

// TypeScript собирает типы всех элементов и расширяет литералы, как у let
const ids = [1, 2, 3]; // => number[]
const mixed = [1, 'два', 3]; // => (string | number)[]
const rows = [{ id: 1, label: 'новый' }]; // => { id: number; label: string; }[]

// У пустого массива тип элементов неизвестен: получается any[], и проверка на нём выключена.
// Поэтому тип пустого массива задают явно
const empty = []; // => any[]
const labels: string[] = []; // => string[]

// as const превращает массив в readonly-кортеж из литералов: изменить ничего нельзя, зато у каждого
// элемента точный тип. [number] — «любой элемент», так из значений получают тип
const STATUSES = ['new', 'paid'] as const; // => readonly ["new", "paid"]
type Status = (typeof STATUSES)[number]; // => "new" | "paid"

// ----- Кортежи -----

// Кортеж — массив фиксированной длины, где у каждой позиции свой тип: [string, number]
const pair: [string, number] = ['total', 4500]; // => [string, number]
const [key, value] = pair;
key.toUpperCase(); // здесь key: string
value.toFixed(2); // здесь value: number

// Без аннотации получился бы обычный массив: TypeScript не знает, что позиций ровно две и они разные
const same = ['total', 4500]; // => (string | number)[]

// Элемент не на своём месте подчёркивается
// @ts-expect-error
const swapped: [string, number] = [4500, 'total'];
// ↳ Type 'number' is not assignable to type 'string'.
// ↳ Type 'string' is not assignable to type 'number'.

// Не хватает элемента — тоже
// @ts-expect-error
const short: [string, number] = ['total'];
// ↳ Type '[string]' is not assignable to type '[string, number]'.
//   Source has 1 element(s) but target requires 2.

// Элемент может быть необязательным — с ?, как параметр функции. Тогда его тип объединяется
// с undefined
type Result = [value: string, error?: Error];
const ok: Result = ['готово']; // => Result
const error = ok[1]; // => Error | undefined

// Доступ за пределами длины — ошибка: TypeScript знает, что третьего элемента в pair нет
// @ts-expect-error
const third = pair[2];
// ↳ Tuple type '[string, number]' of length '2' has no element at index '2'.

// Кортежи в деле — в 11-map.ts: парами для new Map() становятся только они, а литерал [a, b] — это
// обычный массив
