// interface и type: что у них общего, в чём разница и когда что выбирать.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// ----- Типизация структурная -----

// Структурная типизация: сравниваются формы, не имена
type Point = { x: number; y: number };
type Pixel = { x: number; y: number };

const point: Point = { x: 1, y: 2 }; // => Point
const pixel: Pixel = point; // => Pixel

// Класс подходит под interface без implements — достаточно тех же сигнатур.
interface Storage {
  get(key: string): string | null;
}

class MemoryStorage {
  get(key: string) {
    return localStorage.getItem(key);
  }
}

const storage: Storage = new MemoryStorage(); // => Storage
storage.get('theme');

// ----- Номинальная типизация: важно имя -----

// Номинальная типизация (Java/C#): важно имя. В TS — «клеймо» (brand) одним полем.
type OrderId = number & { readonly __brand: 'OrderId' };

// Клейм ставит конструктор — дальше number и OrderId не перепутать.
const toOrderId = (id: number): OrderId => id as OrderId; // => (id: number) => OrderId
const orderId = toOrderId(42); // => OrderId

// OrderId — всё ещё number.
const plain: number = orderId; // => number

// Голое число не проходит: нет клейма.
const another: OrderId = 43;

// ----- interface и type: одно и то же для объекта -----

// Для объекта взаимозаменяемы:
interface User {
  name: string;
  age?: number;
}
type UserType = { name: string; age?: number };

const user: User = { name: 'Анна' }; // => User
const same: UserType = user; // => UserType

// ----- Разница 1: declaration merging -----

// Declaration merging: два interface с одним именем склеиваются.
interface Order {
  id: number;
}
interface Order {
  amount: number;
}

// У Order оба поля.
const order: Order = { id: 1, amount: 3000 }; // => Order

// У type дубли — ошибка.
// @ts-expect-error
type Payment = { id: number };
// ↳ Duplicate identifier 'Payment'.
// @ts-expect-error
type Payment = { amount: number };
// ↳ Duplicate identifier 'Payment'.

// Так расширяют чужие типы (Window из lib.dom).
declare global {
  interface Window {
    analytics?: { track: (event: string) => void };
  }
}

window.analytics?.track('login'); // здесь window.analytics: { track: (event: string) => void; } | undefined

// ----- Разница 2: что можно описать -----

// type — выражение: unions, кортежи, примитивы, keyof User.
type Id = string | number;
type Pair = [string, number];
type Keys = keyof User; // => keyof User

// interface — только форма объекта, union туда не записать:
// interface Id = string | number;

// ----- Разница 3: расширение -----

interface Animal {
  name: string;
}

// interface расширяют через extends, type — пересечением.
interface Dog extends Animal {
  bark: () => void;
}
type DogType = Animal & { bark: () => void };

const dog: Dog = { name: 'Рекс', bark: () => 'Гав' }; // => Dog
const dogType: DogType = dog; // => DogType

// extends проверяет совместимость сразу.
interface Cat extends Animal {
  name: number;
}

// Пересечение молча даёт never — ошибка вылезет на обычном объекте.
type CatType = Animal & { name: number };
// @ts-expect-error
const cat: CatType = { name: 'Барсик' };
// ↳ Type 'string' is not assignable to type 'never'.

// ----- Когда что -----

// interface — объект, который будут расширять (пропсы, API). type — всё остальное.
// Главное — единообразие в проекте.
