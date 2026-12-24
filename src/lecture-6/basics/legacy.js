// Обычный JS. TS читает файл благодаря allowJs и берёт типы из JSDoc.

// Типы — в JSDoc, код остаётся JS.
/**
 * Считает сумму заказа
 * @param {number[]} amounts — цены позиций
 * @returns {number}
 */
export function total(amounts) {
  return amounts.reduce((sum, amount) => sum + amount, 0);
}

// Без JSDoc параметры — any, ничего не проверяется.
export function format(amount, currency) {
  return `${amount} ${currency}`;
}
