import { useState } from 'react';
import { useForm, useFormState } from 'react-hook-form';
import type { Control } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import Button from '../../ui/Button';
import FlashingCard from '../../ui/FlashingCard';
import Row from '../../ui/Row';
import Text from '../../ui/Text';
import CheckboxField from '../support/CheckboxField';
import Field from '../support/Field';
import { EMPTY_VALUES, INPUT_TYPE, LABELS, TEXT_FIELDS } from '../support/form';
import JsonView from '../support/JsonView';
import PartLayout from '../support/PartLayout';
import RenderCount from '../support/RenderCount';
import { registrationFields, registrationSchema } from '../support/registrationSchema';
import type { RegistrationData, RegistrationInput } from '../support/registrationSchema';
import { registerUser } from '../support/server';

// Часть 1: та же форма, правила — в схеме
// register(name) подключает input к форме и возвращает пропсы для него: name, onChange, onBlur и ref.
// Значения лежат в DOM, стейта в компоненте нет — печать не вызывает рендер
// resolver говорит useForm, как проверять значения: zodResolver сам прогоняет их через схему и
// раскладывает issues по полям. У хука три типа: что лежит в полях (RegistrationInput), контекст
// и что уходит в onSubmit (RegistrationData). В полях age — строка, в onSubmit — уже число

type Mode = 'onSubmit' | 'onBlur' | 'onChange';

const MODES: { value: Mode; hint: string }[] = [
  { value: 'onSubmit', hint: 'проверять при отправке, дальше — после каждой правки' },
  { value: 'onBlur', hint: 'проверять при уходе из поля и при отправке' },
  { value: 'onChange', hint: 'проверять на каждый символ' },
];

const RhfZodForm = ({ mode }: { mode: Mode }) => {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationInput, unknown, RegistrationData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: EMPTY_VALUES,
    mode,
  });
  const [submitted, setSubmitted] = useState<RegistrationData | null>(null);

  console.log('рендер <RhfZodForm />');

  const onSubmit = async (data: RegistrationData) => {
    const result = await registerUser(data);
    if (!result.ok) {
      // Ошибка сервера — в поле email: появится там же, где ошибки схемы
      setError(result.field, { type: 'server', message: result.message });
      setSubmitted(null);
      return;
    }
    setSubmitted(result.data);
  };

  const handleReset = () => {
    reset();
    setSubmitted(null);
  };

  return (
    <PartLayout
      side={
        <>
          <RenderCount />
          <Text>
            Печатайте: рендера нет. Отправьте пустую форму — ошибки появятся под полями, а фокус
            встанет на первое невалидное поле. Пока идёт запрос, isSubmitting держит кнопку
            отключённой: повторный клик не отправит форму. Введите email на taken.ru: сервер ответит
            ошибкой, и она ляжет в email через setError.
          </Text>
          <JsonView value={submitted} />
        </>
      }
    >
      <FlashingCard title="Форма регистрации">
        {/* noValidate отключает браузерную проверку: иначе она перехватит отправку раньше схемы */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3">
          {TEXT_FIELDS.map((name) => (
            <Field
              key={name}
              id={`rz-${name}`}
              label={LABELS[name]}
              type={INPUT_TYPE[name]}
              error={errors[name]?.message}
              {...register(name)}
            />
          ))}
          <CheckboxField
            id="rz-agree"
            label={LABELS.agree}
            error={errors.agree?.message}
            {...register('agree')}
          />
          <Row className="mt-1">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Отправляю…' : 'Отправить'}
            </Button>
            <Button variant="secondary" onClick={handleReset}>
              reset()
            </Button>
          </Row>
        </form>
      </FlashingCard>
    </PartLayout>
  );
};

// mode передаётся в useForm при создании формы. Смена режима пересоздаёт форму: key меняется,
// и React монтирует её заново — вместе со значениями и ошибками
const ValidatedFormPart = () => {
  const [mode, setMode] = useState<Mode>('onSubmit');

  return (
    <div className="flex flex-col gap-4">
      <Row wrap>
        <Text>mode:</Text>
        {MODES.map((item) => (
          <Button
            key={item.value}
            size="sm"
            variant={mode === item.value ? 'primary' : 'secondary'}
            onClick={() => setMode(item.value)}
          >
            {item.value}
          </Button>
        ))}
        <Text>{MODES.find((item) => item.value === mode)?.hint}</Text>
      </Row>
      <RhfZodForm key={mode} mode={mode} />
    </div>
  );
};

const contactSchema = registrationFields.pick({ name: true, email: true });
type ContactInput = z.input<typeof contactSchema>;

// Часть 2: formState — состояние формы
// formState — это Proxy: RHF подписывает компонент только на прочитанные им поля. Панель
// состояния вынесена в потомка с useFormState: флаги обновляются, а сама форма не рендерится.
// isValid — особый флаг: пока его кто-то читает, RHF проверяет схему на каждое изменение,
// не дожидаясь отправки

const StatePanel = ({ control }: { control: Control<ContactInput> }) => {
  const { isDirty, isValid, isSubmitting, isSubmitSuccessful, dirtyFields, touchedFields } =
    useFormState({ control });

  console.log('рендер <StatePanel />');

  const rows: [string, string][] = [
    ['isDirty', String(isDirty)],
    ['isValid', String(isValid)],
    ['isSubmitting', String(isSubmitting)],
    ['isSubmitSuccessful', String(isSubmitSuccessful)],
    ['dirtyFields', JSON.stringify(Object.keys(dirtyFields))],
    ['touchedFields', JSON.stringify(Object.keys(touchedFields))],
  ];

  return (
    <FlashingCard title="useFormState">
      <ul className="flex flex-col gap-1 font-mono text-xs">
        {rows.map(([flag, value]) => (
          <li key={flag}>
            <span className="text-slate-400">{flag}:</span> {value}
          </li>
        ))}
      </ul>
    </FlashingCard>
  );
};

const StateForm = () => {
  const { register, control, handleSubmit, reset } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '' },
  });
  const [submitted, setSubmitted] = useState<ContactInput | null>(null);

  console.log('рендер <StateForm />');

  return (
    <PartLayout
      side={
        <>
          <RenderCount />
          <StatePanel control={control} />
          <Text>
            Печатайте: флаги меняются, а форма не вспыхивает — перерисовывается только панель.
            isValid станет true до всякой отправки: панель его читает, и RHF проверяет схему на
            каждом изменении. После отправки появится isSubmitSuccessful, а «reset()» вернёт
            начальные значения и флаги.
          </Text>
          <JsonView value={submitted} />
        </>
      }
    >
      <FlashingCard title="Форма обратной связи">
        <form
          onSubmit={handleSubmit((data) => setSubmitted(data))}
          noValidate
          className="flex flex-col gap-3"
        >
          <Field id="rs-name" label={LABELS.name} {...register('name')} />
          <Field id="rs-email" label={LABELS.email} type="email" {...register('email')} />
          <Row className="mt-1">
            <Button type="submit">Отправить</Button>
            <Button
              variant="secondary"
              onClick={() => {
                reset();
                setSubmitted(null);
              }}
            >
              reset()
            </Button>
          </Row>
        </form>
      </FlashingCard>
    </PartLayout>
  );
};

const RhfZod = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Форма со схемой
      </h2>
      <ValidatedFormPart />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        formState: состояние формы
      </h2>
      <StateForm />
    </section>
  </div>
);

export default RhfZod;
