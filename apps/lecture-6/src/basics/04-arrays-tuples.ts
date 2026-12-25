// Массивы и кортежи.

// ----- Два способа записать тип массива -----

// Тип элемента + [] — так пишут почти всегда.
const tags: string[] = ['новый', 'оплачен']; // => string[]

// Array<T> — то же, другим синтаксисом.
const amounts: Array<number> = [3000, 1500]; // => number[]

// ----- Откуда берётся тип элемента -----

// Тип элемента собирается из значений, литералы расширяются.
const ids = [1, 2, 3]; // => number[]
const mixed = [1, 'два', 3]; // => (string | number)[]
const rows = [{ id: 1, label: 'новый' }]; // => { id: number; label: string; }[]

// Пустой массив: тип неизвестен (any[]) — аннотируют явно.
const empty = []; // => any[]
const labels: string[] = []; // => string[]

// as const: readonly-кортеж литералов. (typeof STATUSES)[number] — тип элемента.
const STATUSES = ['new', 'paid'] as const; // => readonly ["new", "paid"]
type Status = (typeof STATUSES)[number]; // => "new" | "paid"

// ----- Кортежи -----

// Кортеж: фиксированная длина, у позиции свой тип.
const pair: [string, number] = ['total', 4500]; // => [string, number]
const [key, value] = pair;
key.toUpperCase(); // здесь key: string
value.toFixed(2); // здесь value: number

// Без аннотации — обычный массив.
const same = ['total', 4500]; // => (string | number)[]

const swapped: [string, number] = [4500, 'total'];

const short: [string, number] = ['total'];

// ? у элемента: тип — T | undefined.
type Result = [value: string, error?: Error];
const ok: Result = ['готово']; // => Result
const error = ok[1]; // => Error | undefined
const third = pair[2];