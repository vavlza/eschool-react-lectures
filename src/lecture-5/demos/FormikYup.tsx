import { useState } from 'react';
import { Formik, Form, useField } from 'formik';
import type { FormikHelpers, FormikProps } from 'formik';
import * as yup from 'yup';
import type { z } from 'zod';
import Button from '../../ui/Button';
import FlashingCard from '../../ui/FlashingCard';
import Row from '../../ui/Row';
import Text from '../../ui/Text';
import CheckboxField from '../support/CheckboxField';
import Field from '../support/Field';
import { EMPTY_VALUES, INPUT_TYPE, LABELS, TEXT_FIELDS } from '../support/form';
import type { TextField } from '../support/form';
import JsonView from '../support/JsonView';
import PartLayout from '../support/PartLayout';
import RenderCount from '../support/RenderCount';
import { registrationFields } from '../support/registrationSchema';
import { registerUser } from '../support/server';
import type { Registration } from '../support/server';

// Схема на Yup — те же правила, что в zod-схеме из демки про Zod. Formik работает с Yup без
// адаптеров: схему достаточно передать в validationSchema. Кросс-поле в Yup — это oneOf с ref.
// Число из input приходит строкой: Yup сам приводит его к number
const validationSchema = yup.object({
  name: yup.string().trim().min(2, 'Минимум 2 символа').required('Имя обязательно'),
  email: yup.string().email('Некорректный email').required('Email обязателен'),
  age: yup
    .number()
    .typeError('Укажите возраст')
    .integer('Целое число')
    .min(18, 'Регистрация с 18 лет')
    .required('Укажите возраст'),
  password: yup.string().min(8, 'Минимум 8 символов').required('Введите пароль'),
  confirm: yup
    .string()
    .oneOf([yup.ref('password')], 'Пароли не совпадают')
    .required('Повторите пароль'),
  agree: yup.boolean().oneOf([true], 'Нужно согласие').required('Нужно согласие'),
});

const CONTACT_FIELDS: TextField[] = ['name', 'email'];

// Список «флаг: значение»
const Flags = ({ rows }: { rows: [string, string][] }) => (
  <ul className="flex flex-col gap-1 font-mono text-xs">
    {rows.map(([flag, value]) => (
      <li key={flag}>
        <span className="text-slate-400">{flag}:</span> {value}
      </li>
    ))}
  </ul>
);

// Поле для Formik: useField даёт value, onChange и onBlur для input, а также touched и error поля.
// Ошибка показывается, только если поле трогали или была отправка: при отправке Formik помечает
// все поля тронутыми
const FormikField = ({ idPrefix, name }: { idPrefix: string; name: TextField }) => {
  const [field, meta] = useField<string>(name);

  return (
    <Field
      id={`${idPrefix}-${name}`}
      label={LABELS[name]}
      type={INPUT_TYPE[name]}
      error={meta.touched ? meta.error : undefined}
      {...field}
    />
  );
};

const AgreeField = ({ id }: { id: string }) => {
  const [field, meta] = useField<boolean>('agree');

  return (
    <CheckboxField
      id={id}
      label={LABELS.agree}
      checked={field.value}
      onChange={field.onChange}
      onBlur={field.onBlur}
      name={field.name}
      error={meta.touched ? meta.error : undefined}
    />
  );
};

// Часть 1: та же форма на Formik + Yup
// Formik — управляемый подход: значения всех полей лежат в его стейте, и форма рендерится на каждый
// символ. Правила — Yup-схема в validationSchema. Функция формы приходит в render prop и в onSubmit:
// через неё ошибку сервера кладут в поле, а после успеха сбрасывают форму

const RegistrationFormBody = ({
  form,
  submitted,
  onReset,
}: {
  form: FormikProps<Registration>;
  submitted: Registration | null;
  onReset: () => void;
}) => {
  console.log('рендер <RegistrationFormBody />');

  const rows: [string, string][] = [
    ['dirty', String(form.dirty)],
    ['isValid', String(form.isValid)],
    ['isSubmitting', String(form.isSubmitting)],
    ['isValidating', String(form.isValidating)],
    ['submitCount', String(form.submitCount)],
    ['errors', JSON.stringify(Object.keys(form.errors))],
  ];

  return (
    <PartLayout
      side={
        <>
          <RenderCount />
          <FlashingCard title="FormikProps">
            <Flags rows={rows} />
          </FlashingCard>
          <Text>
            Печатайте: карточки вспыхивают и счётчик растёт — Formik хранит значения в стейте, как
            рукописная controlled-форма. Отправьте пустую форму: все поля пометятся тронутыми, и под
            ними появятся ошибки. Введите email на taken.ru — сервер ответит ошибкой, и она ляжет в
            email через setErrors. «resetForm()» возвращает initialValues и снимает ошибки.
          </Text>
          <JsonView value={submitted} />
        </>
      }
    >
      <FlashingCard title="Форма регистрации">
        {/* Form — это form с готовым onSubmit; noValidate отключает браузерную проверку */}
        <Form noValidate className="flex flex-col gap-3">
          {TEXT_FIELDS.map((name) => (
            <FormikField key={name} idPrefix="fk" name={name} />
          ))}
          <AgreeField id="fk-agree" />
          <Row className="mt-1">
            <Button type="submit" disabled={form.isSubmitting}>
              {form.isSubmitting ? 'Отправляю…' : 'Отправить'}
            </Button>
            <Button variant="secondary" onClick={onReset}>
              resetForm()
            </Button>
          </Row>
        </Form>
      </FlashingCard>
    </PartLayout>
  );
};

const RegistrationForm = () => {
  const [submitted, setSubmitted] = useState<Registration | null>(null);

  const handleSubmit = async (values: Registration, helpers: FormikHelpers<Registration>) => {
    const result = await registerUser(values);
    if (!result.ok) {
      // Серверная ошибка — в поле email. helpers — методы формы: setErrors, setStatus, resetForm
      helpers.setErrors({ [result.field]: result.message });
      setSubmitted(null);
      return;
    }
    setSubmitted(result.data);
  };

  return (
    <Formik
      initialValues={EMPTY_VALUES}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {(form) => (
        <RegistrationFormBody
          form={form}
          submitted={submitted}
          onReset={() => {
            form.resetForm();
            setSubmitted(null);
          }}
        />
      )}
    </Formik>
  );
};

// Часть 2: когда проверять
// validateOnChange и validateOnBlur включены по умолчанию: errors обновляется на каждый символ и при
// уходе из поля. Показывать ли ошибку под полем, решает разметка: FormikField делает это только для
// тронутых полей. Снимите галочку validateOnChange — errors изменится лишь при уходе из поля
// и при отправке

const contactYupSchema = yup.object({
  name: yup.string().min(2, 'Минимум 2 символа').required('Имя обязательно'),
  email: yup.string().email('Некорректный email').required('Email обязателен'),
});

type Contact = Pick<Registration, 'name' | 'email'>;

const ModesPart = () => {
  const [validateOnChange, setValidateOnChange] = useState(true);
  const [validateOnBlur, setValidateOnBlur] = useState(true);

  return (
    <Formik
      initialValues={{ name: '', email: '' }}
      validationSchema={contactYupSchema}
      validateOnChange={validateOnChange}
      validateOnBlur={validateOnBlur}
      onSubmit={() => {}}
    >
      {(form: FormikProps<Contact>) => (
        <PartLayout
          side={
            <>
              <FlashingCard title="errors и touched">
                <Flags
                  rows={[
                    ['errors', JSON.stringify(form.errors)],
                    ['touched', JSON.stringify(form.touched)],
                  ]}
                />
              </FlashingCard>
              <Row wrap>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={validateOnChange}
                    onChange={(event) => setValidateOnChange(event.target.checked)}
                  />
                  validateOnChange
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={validateOnBlur}
                    onChange={(event) => setValidateOnBlur(event.target.checked)}
                  />
                  validateOnBlur
                </label>
              </Row>
              <Text>
                Печатайте в пустое имя: errors обновляется на каждый символ, а под полем ошибка
                появится только после ухода из него. Снимите обе галочки — форма проверится только
                при отправке.
              </Text>
            </>
          }
        >
          <FlashingCard title="Форма обратной связи">
            <Form noValidate className="flex flex-col gap-3">
              {CONTACT_FIELDS.map((name) => (
                <FormikField key={name} idPrefix="fm" name={name} />
              ))}
              <Row className="mt-1">
                <Button type="submit">Отправить</Button>
              </Row>
            </Form>
          </FlashingCard>
        </PartLayout>
      )}
    </Formik>
  );
};

// Часть 3: Zod вместо Yup
// validationSchema понимает только Yup. Любая другая схема подключается через функцию validate:
// она получает значения и возвращает объект ошибок по полям, пустой — если ошибок нет.
// Здесь та же zod-схема, что в демке про RHF + Zod

const contactZodSchema = registrationFields.pick({ name: true, email: true });
type ContactZodInput = z.input<typeof contactZodSchema>;

const validateWithZod = (
  values: ContactZodInput
): Partial<Record<keyof ContactZodInput, string>> => {
  const result = contactZodSchema.safeParse(values);
  if (result.success) {
    return {};
  }
  return Object.fromEntries(
    result.error.issues.map((issue) => [String(issue.path[0]), issue.message])
  );
};

const ZodValidatePart = () => (
  <Formik initialValues={{ name: '', email: '' }} validate={validateWithZod} onSubmit={() => {}}>
    {(form: FormikProps<ContactZodInput>) => (
      <PartLayout
        side={
          <>
            <FlashingCard title="errors">
              <Flags rows={[['errors', JSON.stringify(form.errors)]]} />
            </FlashingCard>
            <Text className="font-mono text-xs">{`validate={validateWithZod}`}</Text>
            <Text>
              Ведёт себя так же, как часть 2: Formik не знает, какая библиотека вернула ошибки, —
              ему нужен только объект «поле: сообщение».
            </Text>
          </>
        }
      >
        <FlashingCard title="Форма обратной связи">
          <Form noValidate className="flex flex-col gap-3">
            {CONTACT_FIELDS.map((name) => (
              <FormikField key={name} idPrefix="fz" name={name} />
            ))}
            <Row className="mt-1">
              <Button type="submit">Отправить</Button>
            </Row>
          </Form>
        </FlashingCard>
      </PartLayout>
    )}
  </Formik>
);

const FormikYup = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Форма на Formik + Yup
      </h2>
      <RegistrationForm />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Когда проверять
      </h2>
      <ModesPart />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Zod вместо Yup
      </h2>
      <ZodValidatePart />
    </section>
  </div>
);

export default FormikYup;
