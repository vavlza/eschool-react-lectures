import { z } from 'zod';

// Схема анкеты: одно описание правил и для проверки в рантайме, и для типов
export const profileSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Имя обязательно'),
    lastName: z.string().trim().min(1, 'Фамилия обязательна'),
    // Обязательность отчества зависит от галочки: это кросс-поле, оно проверяется ниже, в superRefine
    middleName: z.string(),
    noMiddleName: z.boolean(),
    // В input число лежит строкой: сначала проверяем, что поле заполнено, и только потом
    // превращаем строку в number и проверяем его
    age: z
      .string()
      .trim()
      .min(1, 'Укажите возраст')
      .pipe(
        z.coerce
          .number<string>({ error: 'Введите число' })
          .int('Целое число')
          .min(18, 'Только с 18 лет')
      ),
    // В select всегда лежит строка: пока ничего не выбрано — пустая. Проверяет её enum внутри pipe
    gender: z.string().pipe(z.enum(['male', 'female'], { error: 'Выберите пол' })),
    // Зависимые поля бывают скрыты, и тогда их нет среди значений формы. default подставляет
    // значение вместо отсутствующего поля: на выходе в данных есть все поля
    armyServed: z.boolean().default(false),
    workingPensioner: z.boolean().default(false),
    employer: z.string().default(''),
  })
  .superRefine(
    (data, ctx) => {
      if (!data.noMiddleName && !data.middleName.trim()) {
        ctx.addIssue({
          code: 'custom',
          message: 'Заполните отчество или отметьте «нет отчества»',
          path: ['middleName'],
        });
      }
      if (data.workingPensioner && !data.employer.trim()) {
        ctx.addIssue({ code: 'custom', message: 'Укажите работодателя', path: ['employer'] });
      }
    },
    // Без when Zod пропускает refine, пока в полях есть ошибки: на пустой форме ошибки отчества
    // не было бы, пока не исправлены имя, возраст и пол
    { when: () => true }
  );

// Типы выводятся из схемы. input — то, что уходит в safeParse: из формы возраст приходит строкой,
// а скрытых полей может не быть. output — то, что safeParse вернёт при успехе
export type ProfileInput = z.input<typeof profileSchema>;
export type ProfileData = z.output<typeof profileSchema>;
