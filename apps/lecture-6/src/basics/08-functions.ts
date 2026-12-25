// Опциональность и обещания компилятору. Перегрузки — в 10-overloads.ts.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// ----- Необязательное свойство: ? -----

// ? в типе: тип поля — T | undefined.
type User = {
  name: string;
  age?: number;
};

const user: User = { name: 'Анна' }; // => User

// Без проверки age использовать нельзя.
const nextAge = (u: User) => u.age + 1;

// ----- Необязательный параметр: ? -----

const greet = (name: string, greeting?: string) => `${greeting ?? 'Привет'}, ${name}!`; // => (name: string, greeting?: string) => string

greet('Анна');
greet('Анна', 'Здравствуйте');
greet();

// Параметр по умолчанию тоже необязателен при вызове, но внутри это уже string.
const greetWithDefault = (name: string, greeting = 'Привет') => `${greeting}, ${name}!`; // здесь greeting: string

// Необязательный параметр нельзя ставить перед обязательным.
const broken = (greeting?: string, name: string) => `${greeting}, ${name}!`;

// ----- Значения может не быть: ?. и ! -----

// getElementById может вернуть null.
const input = document.getElementById('name'); // => HTMLElement | null

// Без проверки — ошибка.
input.focus();

// ?. прерывает цепочку, если значения нет; результат undefined.
const focused = input?.focus(); // => void | undefined
const length = input?.textContent?.length; // => number | undefined

// ?? подставляет значение по умолчанию
const content = input?.textContent ?? ''; // => string

// ! — «точно не null» на веру. Ошибка вылезет в рантайме, как с as.
const email = document.getElementById('email')!; // => HTMLElement
email.focus();