// Значение для строки демки: записано как в коде — [5, 8, 3], "paid", null
export const show = (value: unknown): string =>
  value === undefined ? 'undefined' : JSON.stringify(value).replaceAll(',', ', ');
