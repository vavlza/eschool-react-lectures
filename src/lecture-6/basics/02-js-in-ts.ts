import { format, total } from './legacy';

// ----- Типы из JSDoc -----
const sum = total([3000, 1500]); // => number
total(['3000']);

// ----- Без типов: any -----
const text = format(3000, '₽'); // => string
format();
format(1, 2);

// ----- Как это включено -----
// allowJs: TS читает .js ради типов импортов, но не проверяет сам файл (для этого нужен checkJs).
// Файлы переводят на TS по одному.
