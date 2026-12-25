// Сужение типов: проверка отсекает варианты union, и в ветке остаётся точный тип.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// ----- Значение одного из нескольких типов -----

// Consent: адрес, true/false или null («не спрашивали»).
type Consent = string | boolean | null;

const toUpper = (value: Consent) => value.toUpperCase();

// Каждая проверка отсекает лишние варианты.
const describeConsent = (value: Consent): string => {
  if (value === null) {
    return 'не спрашивали';
  }
  if (typeof value === 'boolean') {
    return value ? 'согласен' : 'отказался'; // здесь value: boolean
  }
  return `рассылка на ${value.toUpperCase()}`; // здесь value: string
};

// ----- Discriminated union: члены различаются полем-признаком -----

type Circle = { kind: 'circle'; radius: number };
type Rect = { kind: 'rect'; width: number; height: number };
type Shape = Circle | Rect;

// После case 'circle' остаются только круги.
const describeShape = (shape: Shape): string => {
  switch (shape.kind) {
    case 'circle':
      return `круг радиусом ${shape.radius}`; // здесь shape: Circle
    case 'rect':
      return `прямоугольник ${shape.width}×${shape.height}`; // здесь shape: Rect
  }
};

// default нет: TS видит, что все варианты обработаны (новый член union подсветится).

// То же через in: radius есть только у круга.
const area = (shape: Shape): number => {
  if ('radius' in shape) {
    return Math.PI * shape.radius ** 2; // здесь shape: Circle
  }
  return shape.width * shape.height; // здесь shape: Rect
};

// ----- Что компилятор говорит без сужения -----

// Без проверки TS не знает, круг это или прямоугольник.
const radiusOf = (shape: Shape) => shape.radius;

// Опечатка в литерале: с kind: string сравнение молча было бы всегда false.
const isCircle = (shape: Shape) => shape.kind === 'Circle';

// Круг без radius не собирается: kind подсказал TS, какой тип нужен.
area({ kind: 'circle' });
