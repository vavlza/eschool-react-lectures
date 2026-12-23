import { z } from 'zod';

// Схема формы регистрации: одно описание правил и для проверки в рантайме, и для типов
export const registrationFields = z.object({
  name: z.string().trim().min(2, 'Минимум 2 символа'),
  email: z.email('Некорректный email').toLowerCase(),
  // В input число лежит строкой: coerce превращает его в number до остальных проверок
  age: z.coerce
    .number({ error: 'Введите возраст' })
    .int('Целое число')
    .min(18, 'Регистрация с 18 лет'),
  password: z.string().min(8, 'Минимум 8 символов'),
  confirm: z.string().min(1, 'Повторите пароль'),
  // Поле должно быть именно true: обычный z.boolean() пропустил бы и false
  agree: z.boolean().refine((value) => value, 'Нужно согласие'),
});

// Кросс-поле: правило на объекте видит все значения, а path указывает, к какому полю отнести ошибку.
// pick и extend нельзя вызвать у объекта с refine, поэтому поля и кросс-правило разделены
export const registrationSchema = registrationFields.refine(
  (data) => data.confirm === data.password,
  { error: 'Пароли не совпадают', path: ['confirm'] }
);

// Типы выводятся из схемы. input — то, что уходит в safeParse: из формы age приходит строкой,
// и до проверки Zod не знает, что из неё получится. output — то, что safeParse вернёт при успехе
export type RegistrationInput = z.input<typeof registrationSchema>;
export type RegistrationData = z.output<typeof registrationSchema>;
