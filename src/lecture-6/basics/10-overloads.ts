// Перегрузки
// Тип в комментарии справа — то, что показывает наведение на это имя в редакторе: «=> T» у объявления,
// «здесь x: T» у выражения внутри строки. «↳» — сообщение компилятора об ошибке в строке над ним.
// Сама строка подчёркнута, а директива @ts-expect-error убирает ошибку из списка, чтобы файл
// проходил проверку типов.

// Сигнатуры сверху, реализация одна; её параметр — объединение вариантов.
function format(value: number): string;
function format(value: Date): string;
function format(value: number | Date): string {
  return value instanceof Date ? value.toISOString() : value.toFixed(2);
}

const fromNumber = format(12.3456); // => string
format(new Date('2026-12-24'));
format('12.3456');

// В подсказке вызова видны обе сигнатуры.

// В браузерных API: createElement выбирает тип по тегу.
const div = document.createElement('div'); // => HTMLDivElement
const canvas = document.createElement('canvas'); // => HTMLCanvasElement
const custom = document.createElement('my-widget'); // => HTMLElement