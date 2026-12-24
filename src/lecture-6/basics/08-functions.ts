// Опциональность: ?, ! и ?., необязательные параметры и перегрузки функций.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// ----- Необязательное свойство: ? -----

// Знак вопроса в типе: свойства может не быть. Поэтому его тип — T | undefined
type User = {
  name: string;
  age?: number;
};

const user: User = { name: 'Анна' }; // => User

// Без проверки с age ничего нельзя сделать: возможно, его нет
// @ts-expect-error
const nextAge = (u: User) => u.age + 1;
// ↳ 'u.age' is possibly 'undefined'.

// Значение по умолчанию: ?? возвращает правую часть, если слева null или undefined
const age = user.age ?? 0; // => number

// Или явная проверка — она сужает тип, как в 09-narrowing.ts
const hasAge = user.age !== undefined; // => boolean

// ----- Необязательный параметр: ? -----

// Параметр со знаком вопроса можно не передавать. Внутри функции его тип — string | undefined
const greet = (name: string, greeting?: string) => `${greeting ?? 'Привет'}, ${name}!`; // => (name: string, greeting?: string) => string

greet('Анна');
greet('Анна', 'Здравствуйте');
// @ts-expect-error
greet();
// ↳ Expected 1-2 arguments, but got 0.

// Параметр по умолчанию при вызове тоже необязателен, но внутри функции это уже string
const greetWithDefault = (name: string, greeting = 'Привет') => `${greeting}, ${name}!`; // здесь greeting: string

// Необязательный параметр не может стоять перед обязательным: иначе обязательный пришлось бы
// пропускать
// @ts-expect-error
const broken = (greeting?: string, name: string) => `${greeting}, ${name}!`;
// ↳ A required parameter cannot follow an optional parameter.

// ----- Значения может не быть: ?. и ! -----

// Функции браузера честно возвращают null: элемента на странице может не быть
const input = document.getElementById('name'); // => HTMLElement | null

// Без проверки компилятор не пропустит
// @ts-expect-error
input.focus();
// ↳ 'input' is possibly 'null'.

// ?. вызывает метод, только если значение есть. Если значения нет, вся цепочка останавливается
// и результат — undefined
const focused = input?.focus(); // => void | undefined
const length = input?.textContent?.length; // => number | undefined

// ?? подставляет значение по умолчанию
const content = input?.textContent ?? ''; // => string

// ! — обещание компилятору «здесь точно не null». Проверки за программистом не остаётся: если элемента
// нет, в рантайме будет TypeError. ! — крайняя мера, как as
const email = document.getElementById('email')!; // => HTMLElement
email.focus();

// ----- Перегрузки -----

// У функции бывает несколько вариантов вызова, и у каждого — свои типы. Их описывают строками-сигнатурами
// над реализацией. Реализация одна, и в ней параметр — объединение всех вариантов
function format(value: number): string;
function format(value: Date): string;
function format(value: number | Date): string {
  return value instanceof Date ? value.toISOString() : value.toFixed(2);
}

const fromNumber = format(12.3456); // => string
format(new Date('2026-12-24'));
// @ts-expect-error
format('12.3456');
// ↳ No overload matches this call.
//   Overload 1 of 2, '(value: number): string', gave the following error.
//   …
//   Overload 2 of 2, '(value: Date): string', gave the following error.
//   …

// Наведите на format в вызове: в подсказке перечислены обе сигнатуры — построчно

// Перегрузки встречаются в браузерных API: document.createElement выбирает тип элемента по тегу
const div = document.createElement('div'); // => HTMLDivElement
const canvas = document.createElement('canvas'); // => HTMLCanvasElement
const custom = document.createElement('my-widget'); // => HTMLElement

// И в React: у useState два варианта — значение и функция, которая его вернёт. Пример — в демке «Хуки»

// Перегрузка или объединение? Если функция просто принимает «число или дату», хватает одного параметра
// с union. Перегрузки нужны, когда тип результата или число аргументов зависят от аргументов — как
// у createElement
