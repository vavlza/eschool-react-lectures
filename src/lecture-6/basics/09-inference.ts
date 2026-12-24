// Вывод типов: где тип выводится сам, а где нужна аннотация.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// ----- const, let и литералы -----

// let: литерал расширяется до string.
let status = 'new'; // => string
status = 'paid';

// const: тип остаётся литералом.
const role = 'admin'; // => "admin"

// В массиве/объекте литералы расширяются даже с const.
const STATUSES = ['new', 'paid']; // => string[]
const SETTINGS = { theme: 'dark', sound: false }; // => { theme: string; sound: boolean; }

// as const: литералы на всю глубину, менять нельзя.
const STATUSES_READONLY = ['new', 'paid'] as const; // => readonly ["new", "paid"]

// (typeof X)[number] — тип элемента.
type Status = (typeof STATUSES_READONLY)[number]; // => "new" | "paid"

// Аннотация сужает вход.
const acceptStatus = (status: Status) => status; // => (status: Status) => "new" | "paid"

// Вне Status не пропустит.
acceptStatus('active');

// ----- Функция -----

// Тип выводится из параметров и return.
const area = (radius: number) => Math.PI * radius ** 2; // => (radius: number) => number

// Параметры аннотируют, остальное выводится.
const doubleUntyped = (value) => value * 2;
const double = (value: number) => value * 2; // => (value: number) => number

// ----- Что выводят функции браузера -----

// Библиотечные типы включают null где его может не быть.
const profile = document.getElementById('profile'); // => HTMLElement | null
const theme = localStorage.getItem('theme'); // => string | null

// ----- satisfies: проверить, но не менять тип -----

type Gender = 'male' | 'female';
type GenderList = { value: Gender; label: string }[];

// Без аннотации value — string.
const GENDERS = [
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
]; // => { value: string; label: string; }[]

// Аннотация проверяет, но тип расширяет до Gender.
const GENDERS_ANNOTATED: GenderList = [
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
]; // => GenderList

// satisfies проверяет так же, но тип оставляет узким.
const GENDERS_CHECKED = [
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
] satisfies GenderList; // => ({ value: "male"; label: string; } | { value: "female"; label: string; })[]

// Опечатка: satisfies ловит, as — нет.
const GENDERS_WRONG = [{ value: 'other', label: '—' }] satisfies GenderList;
