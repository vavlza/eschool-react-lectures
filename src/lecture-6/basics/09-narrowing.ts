// Сужение типов: проверка отсекает варианты union, и в ветке остаётся точный тип.
//
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// ----- Значение одного из нескольких типов -----

// Согласие на рассылку: адрес, true, false или «не спрашивали». Пока значение не проверено,
// с ним ничего нельзя сделать: не у всех вариантов есть toUpperCase
type Consent = string | boolean | null;

// @ts-expect-error
const toUpper = (value: Consent) => value.toUpperCase();
// ↳ 'value' is possibly 'null'.
// ↳ Property 'toUpperCase' does not exist on type 'string | boolean'.
//   Property 'toUpperCase' does not exist on type 'false'.

// Каждая проверка отсекает варианты, которые в неё не попали. Наведите на value в каждой ветке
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

// После case 'circle' остаются только круги, поэтому shape.radius доступно без проверок
const describeShape = (shape: Shape): string => {
  switch (shape.kind) {
    case 'circle':
      return `круг радиусом ${shape.radius}`; // здесь shape: Circle
    case 'rect':
      return `прямоугольник ${shape.width}×${shape.height}`; // здесь shape: Rect
  }
};

// В describeShape нет ветки default: TypeScript знает, что все виды обработаны. Добавьте в union
// третий вид фигуры — и функция подчеркнётся: для новой фигуры ветки нет

// Вместо kind можно проверить наличие поля: radius есть только у круга
const area = (shape: Shape): number => {
  if ('radius' in shape) {
    return Math.PI * shape.radius ** 2; // здесь shape: Circle
  }
  return shape.width * shape.height; // здесь shape: Rect
};

// ----- Что компилятор говорит без сужения -----

// Проверки не было — TypeScript не знает, круг это или прямоугольник, и не пропускает доступ к полю
// @ts-expect-error
const radiusOf = (shape: Shape) => shape.radius;
// ↳ Property 'radius' does not exist on type 'Shape'.
//   Property 'radius' does not exist on type 'Rect'.

// Опечатка в литерале. С типом kind: string сравнение скомпилировалось бы и всегда было бы false
// @ts-expect-error
const isCircle = (shape: Shape) => shape.kind === 'Circle';
// ↳ This comparison appears to be unintentional because the types '"circle" | "rect"' and '"Circle"' have no overlap.

// Круг без радиуса не собирается. По kind TypeScript понял, что имелся в виду круг, и проверил его поля
// @ts-expect-error
area({ kind: 'circle' });
// ↳ Argument of type '{ kind: "circle"; }' is not assignable to parameter of type 'Shape'.
//   Property 'radius' is missing in type '{ kind: "circle"; }' but required in type 'Circle'.
