// Обычный JavaScript: типы в нём не записывают. TypeScript всё равно читает этот файл — благодаря
// allowJs в tsconfig.json — и берёт типы из комментариев JSDoc

// Типы для TypeScript — в комментарии JSDoc над функцией. Сам код остаётся чистым JavaScript
/**
 * Считает сумму заказа
 * @param {number[]} amounts — цены позиций
 * @returns {number}
 */
export function total(amounts) {
  return amounts.reduce((sum, amount) => sum + amount, 0);
}

// А здесь JSDoc нет: у параметров TypeScript видит any и ничего не проверяет
export function format(amount, currency) {
  return `${amount} ${currency}`;
}
