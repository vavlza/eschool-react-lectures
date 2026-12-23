import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type { z } from 'zod';
import Button from '../../ui/Button';
import FlashingCard from '../../ui/FlashingCard';
import Row from '../../ui/Row';
import CheckboxField from '../support/CheckboxField';
import Field from '../support/Field';
import { EMPTY_VALUES } from '../support/form';
import type { ProfileValues } from '../support/form';
import RenderCount from '../support/RenderCount';
import SelectField from '../support/SelectField';
import { profileSchema } from '../support/profileSchema';
import type { ProfileData } from '../support/profileSchema';
import { saveProfile } from '../support/server';

const LABELS: Record<keyof ProfileValues, string> = {
  firstName: 'Имя',
  lastName: 'Фамилия',
  middleName: 'Отчество',
  noMiddleName: 'Нет отчества',
  age: 'Возраст',
  gender: 'Пол',
  armyServed: 'Пройдена служба в армии',
  workingPensioner: 'Работающий пенсионер',
  employer: 'Работодатель',
};

const GENDERS = [
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
] as const;

type FieldErrors = Partial<Record<keyof ProfileValues, string>>;

const readInput = (target: HTMLInputElement | HTMLSelectElement) =>
  target instanceof HTMLInputElement && target.type === 'checkbox' ? target.checked : target.value;

const showArmy = (values: ProfileValues) => values.gender === 'male' && Number(values.age) > 18;

const showPensioner = (values: ProfileValues) =>
  Number(values.age) > (values.gender === 'male' ? 65 : values.gender === 'female' ? 60 : Infinity);

const showEmployer = (values: ProfileValues) => showPensioner(values) && values.workingPensioner;

const clearHidden = (values: ProfileValues): ProfileValues => ({
  ...values,
  armyServed: showArmy(values) ? values.armyServed : false,
  workingPensioner: showPensioner(values) ? values.workingPensioner : false,
  employer: showEmployer(values) ? values.employer : '',
});

// Ошибки по полям: path в issue — путь до поля. У поля может быть несколько issue,
// под поле показываем последнее
const toFieldErrors = (result: z.ZodSafeParseResult<ProfileData>): FieldErrors => {
  if (result.success) {
    return {};
  }
  return Object.fromEntries(
    result.error.issues.map((issue) => [String(issue.path[0]), issue.message])
  );
};

const ZodSchema = () => {
  const [values, setValues] = useState<ProfileValues>(EMPTY_VALUES);
  const [submitting, setSubmitting] = useState(false);

  console.log('рендер <ZodSchema />');

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setValues(clearHidden({ ...values, [event.target.name]: readInput(event.target) }));
  };

  const result = profileSchema.safeParse(values);
  const errors = toFieldErrors(result);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!result.success) {
      return;
    }
    console.log('отправлено:', result.data);
    setSubmitting(true);
    await saveProfile(result.data);
    setSubmitting(false);
  };

  const handleReset = () => {
    setValues(EMPTY_VALUES);
  };

  const fieldProps = (name: keyof ProfileValues) => ({
    id: `zs-${name}`,
    name,
    label: LABELS[name],
    onChange: handleChange,
    error: errors[name],
  });

  return (
    <FlashingCard title="Анкета" className="max-w-md">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <RenderCount />
        <Field {...fieldProps('firstName')} value={values.firstName} />
        <Field {...fieldProps('lastName')} value={values.lastName} />
        <Field {...fieldProps('middleName')} value={values.middleName} />
        <CheckboxField {...fieldProps('noMiddleName')} checked={values.noMiddleName} />
        <Field {...fieldProps('age')} type="number" value={values.age} />
        <SelectField {...fieldProps('gender')} value={values.gender}>
          <option value="">— выберите —</option>
          {GENDERS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        {showArmy(values) && (
          <CheckboxField {...fieldProps('armyServed')} checked={values.armyServed} />
        )}
        {showPensioner(values) && (
          <CheckboxField {...fieldProps('workingPensioner')} checked={values.workingPensioner} />
        )}
        {showEmployer(values) && <Field {...fieldProps('employer')} value={values.employer} />}
        <Row className="mt-1 justify-between">
          <Row>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Отправляю…' : 'Отправить'}
            </Button>
            <Button variant="secondary" onClick={handleReset}>
              Сбросить
            </Button>
          </Row>
        </Row>
      </form>
    </FlashingCard>
  );
};

export default ZodSchema;
