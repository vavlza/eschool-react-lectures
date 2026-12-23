import { useState } from 'react';
import type { ChangeEvent, FocusEvent, FormEvent } from 'react';
import Button from '../../ui/Button';
import Card from '../../ui/Card';
import Row from '../../ui/Row';
import CheckboxField from '../support/CheckboxField';
import Field from '../support/Field';
import { EMPTY_VALUES } from '../support/form';
import type { ProfileValues } from '../support/form';
import RenderCount from '../support/RenderCount';
import SelectField from '../support/SelectField';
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
type Touched = Partial<Record<keyof ProfileValues, boolean>>;

const FIELD_NAMES = Object.keys(EMPTY_VALUES) as (keyof ProfileValues)[];

const ALL_TOUCHED: Touched = Object.fromEntries(FIELD_NAMES.map((name) => [name, true]));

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

const validate = (values: ProfileValues): FieldErrors => {
  const errors: FieldErrors = {};
  const age = Number(values.age);

  if (!values.firstName.trim()) {
    errors.firstName = 'Имя обязательно';
  }
  if (!values.lastName.trim()) {
    errors.lastName = 'Фамилия обязательна';
  }
  if (!values.noMiddleName && !values.middleName.trim()) {
    errors.middleName = 'Заполните отчество или отметьте «нет отчества»';
  }
  if (!values.age) {
    errors.age = 'Укажите возраст';
  } else if (!Number.isInteger(age)) {
    errors.age = 'Целое число';
  } else if (age < 18) {
    errors.age = 'Только с 18 лет';
  }
  if (!values.gender) {
    errors.gender = 'Выберите пол';
  }
  if (values.workingPensioner && !values.employer.trim()) {
    errors.employer = 'Укажите работодателя';
  }
  return errors;
};

const errorsOf = (values: ProfileValues, touched: Touched): FieldErrors => {
  const all = validate(values);
  return Object.fromEntries(
    FIELD_NAMES.filter((name) => touched[name]).map((name) => [name, all[name]])
  );
};

const ControlledForm = () => {
  const [values, setValues] = useState<ProfileValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Touched>({});
  const [submitting, setSubmitting] = useState(false);

  console.log('рендер <ControlledForm />');

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    // Имя поля в разметке совпадает с ключом в стейте. Новое значение может скрыть зависимые поля,
    // поэтому clearHidden убирает и их значения — иначе скрытая галочка ушла бы на сервер
    const next = clearHidden({ ...values, [event.target.name]: readInput(event.target) });
    setValues(next);
    // Правило поля может зависеть от другого: сняли «нет отчества» — отчество стало обязательным.
    // Поэтому после правки пересчитываем ошибки у всех тронутых полей, а не только у этого
    setErrors(errorsOf(next, touched));
  };

  // Ошибка показывается после ухода из поля: проверяем это поле ещё раз
  const handleBlur = (event: FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const name = event.target.name as keyof ProfileValues;
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors((current) => ({ ...current, [name]: validate(values)[name] }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); // без этого браузер перезагрузит страницу
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setTouched(ALL_TOUCHED);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setSubmitting(true);
    console.log('отправлено:', values);
    await saveProfile(values);
    setSubmitting(false);
  };

  const handleReset = () => {
    setValues(EMPTY_VALUES);
    setErrors({});
    setTouched({});
  };

  // Пропсы, одинаковые у всех полей. Значение и тип input у каждого свои
  const fieldProps = (name: keyof ProfileValues) => ({
    id: `cf-${name}`,
    name,
    label: LABELS[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: touched[name] ? errors[name] : undefined,
  });

  return (
    <Card title="Анкета" className="max-w-md">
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
        {/* Зависимые поля: появление — производное от значений, оно пересчитывается в каждом рендере */}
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
    </Card>
  );
};

export default ControlledForm;
