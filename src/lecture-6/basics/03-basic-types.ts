// Базовые типы: примитивы, any и unknown.

// ----- Примитивы -----
// Тип выводится из первого значения.
let firstName = 'Анна'; // => string
let age = 30; // => number
let isPaid = true; // => boolean

// Одно число на все случаи, включая NaN.
let price = 3000.5; // => number

// null/undefined — отдельные типы. Но `let paidAt = null` даёт any — тип пишут явно.
let paidAt = null; // => any
let deletedAt: string | null = null; // => string | null

// Явная аннотация — когда вывода нет или он не подходит.
const city: string = 'Новосибирск';

// ----- any: «всё что угодно» -----

// JSON.parse возвращает any.
const parsed = JSON.parse('{"id": 1}'); // => any

// Проверка выключена: эти ошибки компилятор не видит.
parsed.toFixed(2);
parsed.id.toUpperCase();

// Результат из any тоже any.
const id = parsed.id; // => any

// Аннотация врёт компилятору: данные выглядят как Profile, но это не проверено.
type Profile = { id: number; name: string };
const parseAsAny = (text: string): Profile => JSON.parse(text); // => (text: string) => Profile

// Сервер переименовал поле — в рантайме name окажется undefined.
const profile = parseAsAny('{"id": 1, "fullName": "Анна Смирнова"}'); // => Profile
const greeting = `Привет, ${profile.name.toUpperCase()}!`;

// Линтер (@typescript-eslint/no-explicit-any) ругается на явный any.

// ----- unknown: «тип неизвестен» -----

// unknown: ничего нельзя, пока не проверил.
const parseUnknown = (text: string): unknown => JSON.parse(text); // => (text: string) => unknown

const nameOf = (raw: unknown) => raw.name;

// Предикат проверяет форму в рантайме (typeof + in), без as.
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
};

const showProfile = (raw: unknown) => {
  if (isProfile(raw)) {
    return `Привет, ${raw.name.toUpperCase()}`; // здесь raw: Profile
  }
  return 'это не Profile';
};