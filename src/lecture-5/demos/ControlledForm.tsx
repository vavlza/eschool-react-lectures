import { useState } from 'react';
import type { ChangeEvent, FocusEvent, FormEvent } from 'react';
import Button from '../../ui/Button';
import FlashingCard from '../../ui/FlashingCard';
import Row from '../../ui/Row';
import Stack from '../../ui/Stack';
import Text from '../../ui/Text';
import JsonView from '../support/JsonView';
import RenderCount from '../support/RenderCount';
import { EMAIL_PATTERN, EMPTY_VALUES } from '../support/form';
import { registerUser } from '../support/server';
import type { Registration } from '../support/server';

// Часть 1: минимальная управляемая форма
// Значение поля лежит в стейте, а input получает его обратно через value. Источник правды один — стейт:
// символ в поле → onChange → setState → рендер → новый value в DOM. Кнопка «Заполнить» меняет только стейт,
// и текст в поле меняется вместе с ним

const SingleField = () => {
  const [name, setName] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); // без этого браузер перезагрузит страницу
    console.log('отправлено:', { name });
  };

  return (
    <FlashingCard title="Одно поле">
      <form onSubmit={handleSubmit}>
        <Row>
          <input
            className="input min-w-0 flex-1"
            placeholder="Имя"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <Button type="submit">Отправить</Button>
          <Button variant="secondary" onClick={() => setName('Привет, React!')}>
            Заполнить
          </Button>
        </Row>
      </form>
      <Text className="mt-3">Стейт: {name || 'пустая строка'}</Text>
    </FlashingCard>
  );
};

// Потомок без memo: рендерится вместе с родителем на каждый символ
const Preview = ({ values }: { values: Registration }) => (
  <FlashingCard title="Предпросмотр">
    <Stack gap="gap-1">
      <Text>name: {values.name || '—'}</Text>
      <Text>email: {values.email || '—'}</Text>
      <Text>age: {values.age || '—'}</Text>
      <Text>password: {'*'.repeat(values.password.length) || '—'}</Text>
      <Text>agree: {String(values.agree)}</Text>
    </Stack>
  </FlashingCard>
);

// Часть 2: полей больше — все значения в одном объекте стейта
// Печатая в любом поле, мы меняем объект values и перерисовываем весь компонент: вспыхивают обе карточки
// и растёт счётчик рендеров. Зато производные значения считаются сразу: кнопка «Отправить» включается,
// как только заполнены все поля

const WholeForm = () => {
  const [values, setValues] = useState<Registration>(EMPTY_VALUES);
  const [submitted, setSubmitted] = useState<Registration | null>(null);

  console.log('рендер <WholeForm />');

  // Один обработчик на все поля: имя поля в разметке совпадает с ключом в стейте
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = event.target;
    const field = event.target.name as keyof Registration;
    const next = event.target.type === 'checkbox' ? checked : value;
    setValues((current) => ({ ...current, [field]: next }));
    setSubmitted(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(values);
  };

  const filled = Object.values(values).every(Boolean);

  return (
    <div className="grid grid-cols-[minmax(0,22rem)_minmax(0,1fr)_auto] items-start gap-4">
      <FlashingCard title="Форма регистрации">
        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1 text-sm">
            Имя
            <input className="input" name="name" value={values.name} onChange={handleChange} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Email
            <input
              className="input"
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Возраст
            <input
              className="input"
              name="age"
              type="number"
              value={values.age}
              onChange={handleChange}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Пароль
            <input
              className="input"
              name="password"
              type="password"
              value={values.password}
              onChange={handleChange}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Пароль ещё раз
            <input
              className="input"
              name="confirm"
              type="password"
              value={values.confirm}
              onChange={handleChange}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="agree" checked={values.agree} onChange={handleChange} />
            Соглашаюсь с условиями
          </label>
          <Row className="mt-1">
            <Button type="submit" disabled={!filled}>
              Отправить
            </Button>
            <Button variant="secondary" onClick={() => setValues(EMPTY_VALUES)}>
              Сбросить
            </Button>
          </Row>
        </form>
      </FlashingCard>
      <div className="flex flex-col gap-4">
        <Row className="justify-between">
          <RenderCount />
          <Text>
            заполнено: {Object.values(values).filter(Boolean).length} из{' '}
            {Object.keys(values).length}
          </Text>
        </Row>
        <Preview values={values} />
        <JsonView value={submitted} />
      </div>
    </div>
  );
};

// Часть 3: появляется валидация — и код растёт
// Кроме значений пришлось завести ошибки, «тронутые» поля и флаг отправки. Правила — цепочки if,
// очистка ошибки при вводе и серверная ошибка — отдельные ветки. Форма та же, что в части 2

type Errors = Partial<Record<keyof Registration, string>>;
type Touched = Partial<Record<keyof Registration, boolean>>;

const ALL_TOUCHED: Touched = {
  name: true,
  email: true,
  age: true,
  password: true,
  confirm: true,
  agree: true,
};

const validate = (values: Registration): Errors => {
  const errors: Errors = {};
  const name = values.name.trim();

  if (!name) {
    errors.name = 'Имя обязательно';
  } else if (name.length < 2) {
    errors.name = 'Минимум 2 символа';
  }
  if (!values.email) {
    errors.email = 'Email обязателен';
  } else if (!EMAIL_PATTERN.test(values.email)) {
    errors.email = 'Некорректный email';
  }
  const age = Number(values.age);
  if (!values.age) {
    errors.age = 'Укажите возраст';
  } else if (!Number.isInteger(age) || age < 18) {
    errors.age = 'Регистрация с 18 лет';
  }
  if (values.password.length < 8) {
    errors.password = 'Минимум 8 символов';
  } else if (!/[A-ZА-Я]/.test(values.password)) {
    errors.password = 'Нужна заглавная буква';
  }
  if (!values.confirm) {
    errors.confirm = 'Повторите пароль';
  } else if (values.confirm !== values.password) {
    // Кросс-поле: правило связано с другим полем, а ошибку нужно показать в этом
    errors.confirm = 'Пароли не совпадают';
  }
  if (!values.agree) {
    errors.agree = 'Без согласия нельзя';
  }
  return errors;
};

const ValidatedForm = () => {
  const [values, setValues] = useState<Registration>(EMPTY_VALUES);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Touched>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<Registration | null>(null);

  console.log('рендер <ValidatedForm />');

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = event.target;
    const field = event.target.name as keyof Registration;
    const next = event.target.type === 'checkbox' ? checked : value;
    setValues((current) => ({ ...current, [field]: next }));
    setSubmitted(null);
    // Пользователь поправил поле — показанная в нём ошибка больше не актуальна
    if (touched[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  // Ошибка показывается после ухода из поля: проверяем это поле ещё раз
  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    const field = event.target.name as keyof Registration;
    setTouched((current) => ({ ...current, [field]: true }));
    const message = validate(values)[field];
    setErrors((current) => ({ ...current, [field]: message }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setTouched(ALL_TOUCHED); // после отправки показываем ошибки во всех полях
    if (Object.keys(nextErrors).length > 0) {
      setSubmitted(null);
      return;
    }
    setSubmitting(true);
    const result = await registerUser(values);
    setSubmitting(false);
    if (result.ok) {
      setSubmitted(result.data);
    } else {
      // Серверная ошибка относится к полю: кладём её в errors.email
      setErrors((current) => ({ ...current, [result.field]: result.message }));
    }
  };

  // Ошибку показываем, только если поле трогали или была попытка отправки
  const errorOf = (field: keyof Registration) => (touched[field] ? errors[field] : undefined);

  const handleReset = () => {
    setValues(EMPTY_VALUES);
    setErrors({});
    setTouched({});
    setSubmitted(null);
  };

  return (
    <div className="grid grid-cols-[minmax(0,22rem)_minmax(0,1fr)_auto] items-start gap-4">
      <FlashingCard title="Форма регистрации">
        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1 text-sm">
            Имя
            <input
              className="input"
              name="name"
              value={values.name}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!errorOf('name')}
              aria-describedby={errorOf('name') ? 'cv-name-error' : undefined}
            />
            {errorOf('name') && (
              <p id="cv-name-error" className="text-sm text-red-600">
                {errorOf('name')}
              </p>
            )}
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Email
            <input
              className="input"
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!errorOf('email')}
              aria-describedby={errorOf('email') ? 'cv-email-error' : undefined}
            />
            {errorOf('email') && (
              <p id="cv-email-error" className="text-sm text-red-600">
                {errorOf('email')}
              </p>
            )}
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Возраст
            <input
              className="input"
              name="age"
              type="number"
              value={values.age}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!errorOf('age')}
              aria-describedby={errorOf('age') ? 'cv-age-error' : undefined}
            />
            {errorOf('age') && (
              <p id="cv-age-error" className="text-sm text-red-600">
                {errorOf('age')}
              </p>
            )}
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Пароль
            <input
              className="input"
              name="password"
              type="password"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!errorOf('password')}
              aria-describedby={errorOf('password') ? 'cv-password-error' : undefined}
            />
            {errorOf('password') && (
              <p id="cv-password-error" className="text-sm text-red-600">
                {errorOf('password')}
              </p>
            )}
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Пароль ещё раз
            <input
              className="input"
              name="confirm"
              type="password"
              value={values.confirm}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!errorOf('confirm')}
              aria-describedby={errorOf('confirm') ? 'cv-confirm-error' : undefined}
            />
            {errorOf('confirm') && (
              <p id="cv-confirm-error" className="text-sm text-red-600">
                {errorOf('confirm')}
              </p>
            )}
          </label>
          <div className="flex flex-col gap-1">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="agree"
                checked={values.agree}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={!!errorOf('agree')}
                aria-describedby={errorOf('agree') ? 'cv-agree-error' : undefined}
              />
              Соглашаюсь с условиями
            </label>
            {errorOf('agree') && (
              <p id="cv-agree-error" className="text-sm text-red-600">
                {errorOf('agree')}
              </p>
            )}
          </div>
          <Row className="mt-1">
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Отправляю…' : 'Отправить'}
            </Button>
            <Button variant="secondary" onClick={handleReset}>
              Сбросить
            </Button>
          </Row>
        </form>
      </FlashingCard>
      <div className="flex flex-col gap-4">
        <Row className="justify-between">
          <RenderCount />
          <Text>useState в компоненте: 5</Text>
        </Row>
        <Stack gap="gap-1">
          <Text>
            values · errors · touched · submitting · submitted — и это одна форма без полей-списков
            и зависимых полей.
          </Text>
          <Text>
            Отправьте пустую форму: ошибки появятся во всех полях. Введите email на домене taken.ru
            — сервер ответит ошибкой, и она ляжет в поле email.
          </Text>
        </Stack>
        <JsonView value={submitted} />
      </div>
    </div>
  );
};

const ControlledForm = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Одно поле: value + onChange
      </h2>
      <SingleField />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Вся форма в одном стейте
      </h2>
      <WholeForm />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Ручная валидация
      </h2>
      <ValidatedForm />
    </section>
  </div>
);

export default ControlledForm;
