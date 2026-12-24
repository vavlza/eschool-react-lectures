// Зачем нужны типы: где валятся ошибки и что TypeScript проверяет до запуска.

function SaveButton({ onSave }) {
  onSave({ id: 1, amount: 3000 });
}
SaveButton({});

// ----- Когда валятся ошибки -----

// JS: тип у значения, проверка в момент операции
let amount = '3000';
amount.toFixed(2);
// TS: типы известны до запуска, операции проверяются по типам.

// ----- Что такое тип -----

let value = 1; // => number
value = 'два';

// ----- Где типы встречаются со значениями -----
if (typeof value === 'number') {
  value.toFixed(2); // здесь value: number
}
type Amount = typeof value; // => number

// ----- Duck typing -----
type Speaker = { speak: () => string };
const duck = { speak: () => 'Кря' };

const speaker: Speaker = duck;
speaker.speak();