// interface и type: что у них общего, в чём разница и когда что выбирать.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// ----- Типизация структурная -----

// TypeScript сравнивает формы, а не имена: типы с одинаковыми полями взаимозаменяемы. Это называют
// структурной типизацией — duck typing, перенесённый на этап компиляции (файл 01-why-types.ts)
type Point = { x: number; y: number };
type Pixel = { x: number; y: number };

const point: Point = { x: 1, y: 2 }; // => Point
const pixel: Pixel = point; // => Pixel

// Класс — тоже описание формы. Классу не нужно наследоваться от интерфейса или реализовывать его:
// достаточно методов с теми же сигнатурами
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

// В Java и C# классы не взаимозаменяемы, даже если устроены одинаково: важно имя. Это номинальная
// типизация. В TypeScript её можно включить для одного типа «клеймом» (brand) — невидимым полем,
// которое отличает тип от такого же по форме
type OrderId = number & { readonly __brand: 'OrderId' };

// Клейм ставят в одном месте — функции-конструкторе. Дальше число и OrderId не перепутать
const toOrderId = (id: number): OrderId => id as OrderId; // => (id: number) => OrderId
const orderId = toOrderId(42); // => OrderId

// OrderId остаётся числом: туда, где ждут number, он подходит
const plain: number = orderId; // => number

// А просто число вместо OrderId не проходит: у него нет клейма
// @ts-expect-error
const another: OrderId = 43;
// ↳ Type 'number' is not assignable to type 'OrderId'.
// ↳ Type 'number' is not assignable to type '{ readonly __brand: "OrderId"; }'.

// ----- interface и type: одно и то же для объекта -----

// Оба описывают форму объекта и взаимозаменяемы: тип ниже описан и так, и так
interface User {
  name: string;
  age?: number;
}
type UserType = { name: string; age?: number };

const user: User = { name: 'Анна' }; // => User
const same: UserType = user; // => UserType

// ----- Разница 1: declaration merging -----

// Два интерфейса с одним именем склеиваются в один. Это и есть declaration merging
interface Order {
  id: number;
}
interface Order {
  amount: number;
}

// У Order теперь есть оба поля
const order: Order = { id: 1, amount: 3000 }; // => Order

// Для type то же самое — ошибка: алиас может быть объявлен только один раз
// @ts-expect-error
type Payment = { id: number };
// ↳ Duplicate identifier 'Payment'.
// @ts-expect-error
type Payment = { amount: number };
// ↳ Duplicate identifier 'Payment'.

// Зачем это нужно: так расширяют чужие типы. Интерфейс Window объявлен в lib.dom.d.ts, а здесь к нему
// добавлено поле — например, для скрипта, который подключили в index.html
declare global {
  interface Window {
    analytics?: { track: (event: string) => void };
  }
}

window.analytics?.track('login'); // здесь window.analytics: { track: (event: string) => void; } | undefined

// ----- Разница 2: что можно описать -----

// type — выражение: в него встают объединения, кортежи, примитивы и вычисленные типы. keyof User —
// «имена полей User», то есть "name" | "age"
type Id = string | number;
type Pair = [string, number];
type Keys = keyof User; // => keyof User

// interface — только форма объекта. Записать так union или кортеж нельзя — это ошибка синтаксиса:
// interface Id = string | number;

// ----- Разница 3: расширение -----

interface Animal {
  name: string;
}

// interface расширяют через extends. Для type похожий результат даёт пересечение
interface Dog extends Animal {
  bark: () => void;
}
type DogType = Animal & { bark: () => void };

const dog: Dog = { name: 'Рекс', bark: () => 'Гав' }; // => Dog
const dogType: DogType = dog; // => DogType

// Разница видна на ошибке. extends проверяет совместимость сразу — и подчёркивает неверное поле
// @ts-expect-error
interface Cat extends Animal {
  // ↳ Interface 'Cat' incorrectly extends interface 'Animal'.
  //   Types of property 'name' are incompatible.
  //     Type 'number' is not assignable to type 'string'.
  name: number;
}

// А пересечение молча склеивает несовместимое: name становится never. Ошибка вылезет не там, где
// ошиблись, а на первом объекте с обычной строкой
type CatType = Animal & { name: number };
// @ts-expect-error
const cat: CatType = { name: 'Барсик' };
// ↳ Type 'string' is not assignable to type 'never'.

// ----- Когда что -----

// interface — форма объекта, которую, возможно, будут расширять другие: пропсы, состояние, ответ API.
// Ещё — расширение чужих типов через declaration merging.
// type — всё остальное: объединения, кортежи, типы-выражения (keyof, typeof, условные), функции.
// В проекте важнее единообразие, чем сам выбор
