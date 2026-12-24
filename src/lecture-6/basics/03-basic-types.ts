// Базовые типы: примитивы, any и unknown.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// ----- Примитивы -----

// Тип переменной выводится из первого значения. Для строк, чисел и boolean этого хватает
let firstName = 'Анна'; // => string
let age = 30; // => number
let isPaid = true; // => boolean

// Число в JavaScript одно на все случаи: и 3000, и 3000.5, и 1_000_000, и NaN
let price = 3000.5; // => number

// null и undefined — отдельные типы, а не «пустая строка» или «ноль»: значения «нет» и «не задано».
// Но одна null в переменной типа не задаёт: в подсказке any, ведь дальше туда можно записать что
// угодно. Поэтому пишут явно — объединением с null
let paidAt = null; // => any
let deletedAt: string | null = null; // => string | null

// Тип записывают явно, когда вывод не подходит: у параметра значения нет, у пустого массива — тоже
const city: string = 'Новосибирск';

// ----- any: «всё что угодно» -----

// JSON.parse не знает, что внутри строки, и возвращает any
const parsed = JSON.parse('{"id": 1}'); // => any

// any выключает проверку целиком: ошибки в двух строках ниже есть, но компилятор молчит
parsed.toFixed(2);
parsed.id.toUpperCase();

// any прилипает: тип всего, что из него получилось, — тоже any
const id = parsed.id; // => any

// Почему any — красный флаг: код с ним выглядит типизированным, а проверку не проходит. Аннотация
// сообщает компилятору, что данным можно верить, даже если это не так
type Profile = { id: number; name: string };
const parseAsAny = (text: string): Profile => JSON.parse(text); // => (text: string) => Profile

// Сервер переименовал поле, а тип по-прежнему обещает Profile. Компилятор спокоен, об ошибке узнает
// только браузер: в рантайме name окажется undefined, и toUpperCase упадёт с TypeError
const profile = parseAsAny('{"id": 1, "fullName": "Анна Смирнова"}'); // => Profile
const greeting = `Привет, ${profile.name.toUpperCase()}!`;

// За этим следит линтер: правило @typescript-eslint/no-explicit-any подчёркивает явный any в коде.
// Явный any — повод остановиться и подумать, какой тип здесь на самом деле

// ----- unknown: «тип неизвестен» -----

// unknown — честная замена any: тип неизвестен, и ничего делать нельзя, пока не проверил
const parseUnknown = (text: string): unknown => JSON.parse(text); // => (text: string) => unknown

// @ts-expect-error
const nameOf = (raw: unknown) => raw.name;
// ↳ 'raw' is of type 'unknown'.

// Предикат проверяет форму данных в рантайме. typeof и in сужают unknown шаг за шагом, без as
const isProfile = (value: unknown): value is Profile => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  return (
    'id' in value &&
    'name' in value &&
    typeof value.id === 'number' && // здесь value.id: unknown
    typeof value.name === 'string'
  );
}; // => (value: unknown) => value is Profile

// После проверки тип сужается, и свойствами можно пользоваться
const showProfile = (raw: unknown) => {
  if (isProfile(raw)) {
    return `Привет, ${raw.name.toUpperCase()}`; // здесь raw: Profile
  }
  return 'это не Profile';
};

// В реальном проекте такую проверку описывают схемой: Zod из лекции 5 делает то же самое.
// Как работают проверки и сужение — в 09-narrowing.ts
