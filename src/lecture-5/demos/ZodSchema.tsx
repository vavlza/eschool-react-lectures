import { useEffect, useState } from 'react';
import { z } from 'zod';
import Button from '../../ui/Button';
import Card from '../../ui/Card';
import Row from '../../ui/Row';
import Text from '../../ui/Text';
import Field from '../support/Field';
import RegistrationFields from '../support/RegistrationFields';
import { EMPTY_VALUES } from '../support/form';
import type { FieldErrors } from '../support/form';
import JsonView from '../support/JsonView';
import { registrationFields, registrationSchema } from '../support/registrationSchema';
import type { RegistrationData, RegistrationInput } from '../support/registrationSchema';
import type { Registration } from '../support/server';
import { useRegistrationInput } from '../support/useRegistrationInput';

const VALID_VALUES: Registration = {
  name: 'Иван Петров',
  email: 'IVAN@Example.com',
  age: '30',
  password: 'Qwerty123',
  confirm: 'Qwerty123',
  agree: true,
};

const CODE_CLASS =
  'overflow-auto rounded-lg bg-slate-900 p-3 font-mono text-xs leading-5 text-white';

// Результат safeParse: success с данными или список ошибок
const ParseResult = ({ result }: { result: z.ZodSafeParseResult<unknown> }) => {
  if (result.success) {
    return (
      <div>
        <p className="mb-2 font-mono text-xs text-emerald-600">success: true</p>
        <JsonView value={result.data} />
      </div>
    );
  }
  return (
    <div className={`${CODE_CLASS} leading-6`}>
      <p className="text-red-400">success: false</p>
      {result.error.issues.map((issue) => (
        <p key={`${issue.path.join('.')}:${issue.code}:${issue.message}`} className="flex gap-2">
          <span className="shrink-0 text-sky-300">{issue.path.join('.') || '(форма)'}</span>
          <span className="flex-1 text-white">{issue.message}</span>
          <span className="shrink-0 text-slate-500">{issue.code}</span>
        </p>
      ))}
    </div>
  );
};

// Ошибки по полям: path в issue — путь до поля. У поля может быть несколько issue,
// под поле показываем последнее
const toFieldErrors = (result: z.ZodSafeParseResult<RegistrationData>): FieldErrors => {
  if (result.success) {
    return {};
  }
  return Object.fromEntries(
    result.error.issues.map((issue) => [String(issue.path[0]), issue.message])
  );
};

// Часть 1: safeParse — проверить значение и не упасть
// safeParse не бросает исключение: он возвращает либо success с обработанными данными, либо список
// issues с путём до поля. Печатайте и следите за результатом. Нажмите «Заполнить правильно»: в data
// окажутся не те значения, что в полях — age стал числом, email — строчными буквами, имя — без пробелов

const SafeParsePart = () => {
  const { values, handleChange, setValues } = useRegistrationInput();
  const result = registrationSchema.safeParse(values);

  return (
    <div className="grid grid-cols-[minmax(0,22rem)_minmax(0,1fr)] items-start gap-4">
      <Card title="Что пришло из формы">
        <form className="flex flex-col gap-3" onSubmit={(event) => event.preventDefault()}>
          <RegistrationFields
            idPrefix="z"
            values={values}
            onChange={handleChange}
            errors={toFieldErrors(result)}
          />
          <Row>
            <Button onClick={() => setValues(VALID_VALUES)}>Заполнить правильно</Button>
            <Button variant="secondary" onClick={() => setValues(EMPTY_VALUES)}>
              Очистить
            </Button>
          </Row>
        </form>
      </Card>
      <div className="flex flex-col gap-4">
        <ParseResult result={result} />
        <Text>
          Схема лежит в support/registrationSchema.ts. Правила поля выполняются слева направо, и
          часть из них останавливает проверку: у age с дробным значением вы увидите одну ошибку, а
          не две. Кросс-поле «пароли не совпадают» проверяет refine на объекте — ошибка уходит в
          confirm.
        </Text>
      </div>
    </div>
  );
};

// Часть 2: типы выводятся из схемы
// z.input — тип до проверки, z.output (он же z.infer) — после. Они расходятся там, где схема
// преобразует значение: у age на входе unknown. Строку из input coerce превратит в number, но до
// проверки Zod не знает, получится ли число. Типы уже описаны в registrationSchema.ts,
// а проверяет их компилятор

const TYPE_ROWS: [keyof RegistrationInput, string, string][] = [
  ['name', 'string', 'string'],
  ['email', 'string', 'string'],
  ['age', 'unknown', 'number'],
  ['password', 'string', 'string'],
  ['confirm', 'string', 'string'],
  ['agree', 'boolean', 'boolean'],
];

const TypesPart = () => (
  <div className="flex max-w-3xl flex-col gap-4">
    <pre className={CODE_CLASS}>
      {`// registrationSchema.ts
type RegistrationInput = z.input<typeof registrationSchema>;
type RegistrationData = z.output<typeof registrationSchema>;

// onSubmit получает уже проверенные данные: age — число
const onSubmit = (data: RegistrationData) => registerUser(data);`}
    </pre>
    <table className="w-fit text-left text-sm">
      <thead>
        <tr className="text-xs tracking-wider text-slate-400 uppercase">
          <th className="py-1 pr-4 font-semibold">Поле</th>
          <th className="py-1 pr-4 font-semibold">z.input</th>
          <th className="py-1 font-semibold">z.output</th>
        </tr>
      </thead>
      <tbody>
        {TYPE_ROWS.map(([field, input, output]) => (
          <tr key={field} className="border-t border-slate-200">
            <td className="py-1 pr-4 font-mono">{field}</td>
            <td className={`py-1 pr-4 font-mono ${input === 'unknown' ? 'text-amber-600' : ''}`}>
              {input}
            </td>
            <td className={`py-1 font-mono ${input !== output ? 'text-emerald-600' : ''}`}>
              {output}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// Часть 3: refine и superRefine — свои правила
// refine принимает предикат: вернул false — появится одна ошибка. Так в схеме оформлено согласие:
// z.boolean().refine((value) => value, 'Нужно согласие'). superRefine получает ctx.addIssue и может
// добавить несколько ошибок сразу. Печатайте пароль: сообщения копятся, а не заменяют друг друга

const passwordSchema = z
  .string()
  .min(8, 'Минимум 8 символов')
  .superRefine((value, ctx) => {
    if (!/[A-ZА-Я]/.test(value)) {
      ctx.addIssue({ code: 'custom', message: 'Нужна заглавная буква' });
    }
    if (!/\d/.test(value)) {
      ctx.addIssue({ code: 'custom', message: 'Нужна цифра' });
    }
  });

const RefinePart = () => {
  const [password, setPassword] = useState('qwerty');
  const result = passwordSchema.safeParse(password);

  return (
    <div className="grid grid-cols-[minmax(0,22rem)_minmax(0,1fr)] items-start gap-4">
      <Field
        id="z-password"
        label="Пароль"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <ParseResult result={result} />
    </div>
  );
};

// Часть 4: сообщения по умолчанию
// Своё сообщение можно задать каждому правилу, а без него Zod пишет по-английски. Язык меняется
// глобально: z.config(z.locales.ru()). Кнопка переключает язык — сообщения меняются и у схемы без
// параметров, созданной до переключения

const bareSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  age: z.coerce.number().int().min(18),
});

const BARE_VALUES = { name: 'A', email: 'nope', age: '12' };

const LocalePart = () => {
  const [language, setLanguage] = useState<'en' | 'ru'>('en');

  // Настройка глобальная и переживает демо: при размонтировании возвращаем английский
  useEffect(() => {
    return () => {
      z.config(z.locales.en());
    };
  }, []);

  const toggle = () => {
    const next = language === 'en' ? 'ru' : 'en';
    z.config(z.locales[next]());
    setLanguage(next);
  };

  return (
    <div className="grid grid-cols-[minmax(0,22rem)_minmax(0,1fr)] items-start gap-4">
      <div className="flex flex-col gap-3">
        <pre className={CODE_CLASS}>
          {`const bareSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  age: z.coerce.number().int().min(18),
});

z.config(z.locales.ru());`}
        </pre>
        <Row>
          <Button onClick={toggle}>Переключить язык: {language}</Button>
        </Row>
      </div>
      <ParseResult result={bareSchema.safeParse(BARE_VALUES)} />
    </div>
  );
};

// Часть 5: композиция
// Схемы собираются из схем: pick берёт из объекта только нужные поля, extend и merge добавляют
// новые. Схема входа получилась из схемы регистрации — правила email и пароля не пришлось копировать

const loginSchema = registrationFields.pick({ email: true, password: true });
type LoginInput = z.input<typeof loginSchema>;

const CompositionPart = () => {
  const { values, handleChange } = useRegistrationInput();
  const loginValues: LoginInput = { email: values.email, password: values.password };
  const result = loginSchema.safeParse(loginValues);

  return (
    <div className="grid grid-cols-[minmax(0,22rem)_minmax(0,1fr)] items-start gap-4">
      <Card title="Форма входа">
        <form className="flex flex-col gap-3" onSubmit={(event) => event.preventDefault()}>
          <Field
            id="l-email"
            label="Email"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
          />
          <Field
            id="l-password"
            label="Пароль"
            name="password"
            type="password"
            value={values.password}
            onChange={handleChange}
          />
        </form>
      </Card>
      <div className="flex flex-col gap-4">
        <ParseResult result={result} />
        <Text className="font-mono text-xs">
          {`const loginSchema = registrationFields.pick({ email: true, password: true });`}
        </Text>
      </div>
    </div>
  );
};

const ZodSchema = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Схема и safeParse
      </h2>
      <SafeParsePart />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Типы выводятся из схемы
      </h2>
      <TypesPart />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        refine и superRefine
      </h2>
      <RefinePart />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Сообщения по умолчанию
      </h2>
      <LocalePart />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">Композиция</h2>
      <CompositionPart />
    </section>
  </div>
);

export default ZodSchema;
