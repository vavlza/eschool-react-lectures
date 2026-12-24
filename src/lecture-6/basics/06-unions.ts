// Объединения и пересечения типов.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// ----- Объединение: одно или другое -----

// Вертикальная черта перечисляет типы, которые может принимать значение: id бывает числом или строкой
type Id = string | number; // => string | number

const byNumber: Id = 42; // => Id
const byName: Id = 'orders'; // => Id

// Литерал — тоже тип: множество из одного значения. Объединение литералов перечисляет допустимые
// значения, и опечатка подчёркивается
type Status = 'new' | 'paid' | 'cancelled';
const status: Status = 'paid';
// @ts-expect-error
const typo: Status = 'payed';
// ↳ Type '"payed"' is not assignable to type 'Status'.

// null и undefined встают в объединение на равных: функция браузера возвращает элемент или ничего.
// Так честные типы появляются сами — из библиотек
const field = document.querySelector('input'); // => HTMLInputElement | null

// ----- Что можно делать с объединением -----

// Доступно только то, что есть у всех членов. У числа нет toUpperCase
// @ts-expect-error
const upperCased = (id: Id) => id.toUpperCase();
// ↳ Property 'toUpperCase' does not exist on type 'Id'.
// ↳ Property 'toUpperCase' does not exist on type 'number'.

// Проверка сужает объединение до одного члена. Об этом — в 09-narrowing.ts
const formatId = (id: Id): string => (typeof id === 'string' ? id.toUpperCase() : String(id));

// ----- Пересечение: и одно, и другое -----

// Амперсанд соединяет требования: значение должно подходить под оба типа сразу
type Named = { name: string };
type Priced = { price: number };
type Product = Named & Priced; // => Named & Priced

const product: Product = { name: 'Мышь', price: 1500 }; // => Product
product.name.toUpperCase();
product.price.toFixed(2);

// Так же к типу добавляют поля. Например, в 10-filter.ts: Omit<FlatOrder, 'paidAt'> & { paidAt: string }

// Пересечение несовместимого пусто: нет значения, которое было бы и строкой, и числом сразу
type Impossible = string & number; // => never

// ----- Что выбрать -----

// «И то, и другое» — объект с полями обоих типов — пересечение, A & B.
// «Или то, или это» — значение одного из типов — объединение, A | B.
// Пересечение расширяет тип, объединение перечисляет варианты — и с вариантами работают проверками
