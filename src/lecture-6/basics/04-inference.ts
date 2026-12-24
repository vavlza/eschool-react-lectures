// Вывод типов: где тип выводится сам, а где нужна аннотация.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// ----- const, let и литералы -----

// let можно перезаписать другим значением, поэтому литерал расширяется до string: во вторую строку
// можно записать любую строку
let status = 'new'; // => string
status = 'paid';

// const перезаписать нельзя: тип остаётся литералом
const role = 'admin'; // => "admin"

// Внутри массива и объекта литералы расширяются даже с const: сам массив и поля объекта менять можно
const STATUSES = ['new', 'paid']; // => string[]
const SETTINGS = { theme: 'dark', sound: false }; // => { theme: string; sound: boolean; }

// as const раскидывает const на всю глубину: литералы остаются, менять ничего нельзя
const STATUSES_READONLY = ['new', 'paid'] as const; // => readonly ["new", "paid"]

// typeof берёт тип у значения, [number] — любой элемент массива. Список изменили — тип обновился сам
type Status = (typeof STATUSES_READONLY)[number]; // => "new" | "paid"

// Аннотация параметра сужает то, что можно передать
const acceptStatus = (status: Status) => status; // => (status: Status) => "new" | "paid"

// Строку вне Status компилятор не пропустит
// @ts-expect-error
acceptStatus('active');
// ↳ Argument of type '"active"' is not assignable to parameter of type '"new" | "paid"'.

// ----- Функция -----

// Тип выводится из параметров и из того, что функция возвращает: результат — число
const area = (radius: number) => Math.PI * radius ** 2; // => (radius: number) => number

// Параметры не выводятся. Поэтому их аннотируют, а всё остальное TypeScript выводит сам
// @ts-expect-error
const doubleUntyped = (value) => value * 2;
// ↳ Parameter 'value' implicitly has an 'any' type.
const double = (value: number) => value * 2; // => (value: number) => number

// ----- Что выводят функции браузера -----

// Честный тип: элемента на странице может не быть, значения в хранилище — тоже
const profile = document.getElementById('profile'); // => HTMLElement | null
const theme = localStorage.getItem('theme'); // => string | null

// ----- satisfies: проверить, но не менять тип -----

type Gender = 'male' | 'female';
type GenderList = { value: Gender; label: string }[];

// Без аннотации value — string: TypeScript не знает, что список полный
const GENDERS = [
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
]; // => { value: string; label: string; }[]

// Аннотация проверяет значения, но заменяет тип: value становится всем Gender сразу.
// В подсказке редактора тип показан именем алиаса
const GENDERS_ANNOTATED: GenderList = [
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
]; // => GenderList

// satisfies проверяет так же, а тип оставляет узким: value — по-прежнему 'male' или 'female'
const GENDERS_CHECKED = [
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
] satisfies GenderList; // => ({ value: "male"; label: string; } | { value: "female"; label: string; })[]

// satisfies не пропустит опечатку в значении, а as — пропустит: 'other' as Gender компилируется
// @ts-expect-error
const GENDERS_WRONG = [{ value: 'other', label: '—' }] satisfies GenderList;
// ↳ Type '"other"' is not assignable to type 'Gender'.
