// Объединения и пересечения типов.

// ----- Объединение: одно или другое -----

// | перечисляет варианты значения.
type Id = string | number; // => string | number

const byNumber: Id = 42; // => Id
const byName: Id = 'orders'; // => Id

// Литералы — тоже типы: опечатка не скомпилируется.
type Status = 'new' | 'paid' | 'cancelled';
const status: Status = 'paid';
const typo: Status = 'payed';

// null/undefined — обычные члены union (так устроены типы из библиотек).
const field = document.querySelector('input'); // => HTMLInputElement | null

// ----- Что можно делать с объединением -----

// Доступно только общее у всех членов.
const upperCased = (id: Id) => id.toUpperCase();
// Сужает проверка, см. 06-narrowing.ts.
const formatId = (id: Id): string => (typeof id === 'string' ? id.toUpperCase() : String(id));

// ----- Пересечение: и одно, и другое -----

// & требует оба типа сразу.
type Named = { name: string };
type Priced = { price: number };
type Product = Named & Priced; // => Named & Priced

const product: Product = { name: 'Мышь', price: 1500 }; // => Product
product.name.toUpperCase();
product.price.toFixed(2);

// Несовместимое пересечение — never: такого значения нет.
type Impossible = string & number; // => never
