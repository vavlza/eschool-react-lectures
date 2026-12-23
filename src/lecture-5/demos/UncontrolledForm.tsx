import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Button from '../../ui/Button';
import FlashingCard from '../../ui/FlashingCard';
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

type Deps = Pick<ProfileValues, 'age' | 'gender' | 'noMiddleName' | 'workingPensioner'>;

const EMPTY_DEPS: Deps = { ...EMPTY_VALUES };

const readInput = (target: HTMLInputElement | HTMLSelectElement) =>
  target instanceof HTMLInputElement && target.type === 'checkbox' ? target.checked : target.value;

const showArmy = (deps: Deps) => deps.gender === 'male' && Number(deps.age) > 18;

const showPensioner = (deps: Deps) =>
  Number(deps.age) > (deps.gender === 'male' ? 65 : deps.gender === 'female' ? 60 : Infinity);

const showEmployer = (deps: Deps) => showPensioner(deps) && deps.workingPensioner;

const readForm = (form: HTMLFormElement): ProfileValues => {
  const data = new FormData(form);
  const text = (name: keyof ProfileValues) => String(data.get(name) ?? '');
  return {
    firstName: text('firstName'),
    lastName: text('lastName'),
    middleName: text('middleName'),
    noMiddleName: data.has('noMiddleName'),
    age: text('age'),
    gender: text('gender') as ProfileValues['gender'],
    armyServed: data.has('armyServed'),
    workingPensioner: data.has('workingPensioner'),
    employer: text('employer'),
  };
};

const UncontrolledForm = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const [deps, setDeps] = useState<Deps>(EMPTY_DEPS);
  const [submitting, setSubmitting] = useState(false);

  console.log('рендер <UncontrolledForm />');

  const handleDepChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setDeps((current) => ({ ...current, [event.target.name]: readInput(event.target) }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = readForm(event.currentTarget);
    console.log('отправлено:', values);
    setSubmitting(true);
    await saveProfile(values);
    setSubmitting(false);
  };

  const handleReset = () => {
    formRef.current!.reset();
    setDeps(EMPTY_DEPS);
  };

  return (
    <FlashingCard title="Анкета" className="max-w-md">
      <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-3">
        <RenderCount />
        <Field id="uf-firstName" label={LABELS.firstName} name="firstName" required />
        <Field id="uf-lastName" label={LABELS.lastName} name="lastName" required />
        <Field
          id="uf-middleName"
          label={LABELS.middleName}
          name="middleName"
          required={!deps.noMiddleName}
        />
        <CheckboxField
          id="uf-noMiddleName"
          label={LABELS.noMiddleName}
          name="noMiddleName"
          onChange={handleDepChange}
        />
        <Field
          id="uf-age"
          label={LABELS.age}
          name="age"
          type="number"
          min={18}
          required
          onChange={handleDepChange}
        />
        <SelectField
          id="uf-gender"
          label={LABELS.gender}
          name="gender"
          required
          onChange={handleDepChange}
        >
          <option value="">— выберите —</option>
          {GENDERS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        {/* Скрытое поле пропадает из DOM вместе со значением — чистить его не нужно */}
        {showArmy(deps) && (
          <CheckboxField id="uf-armyServed" label={LABELS.armyServed} name="armyServed" />
        )}
        {showPensioner(deps) && (
          <CheckboxField
            id="uf-workingPensioner"
            label={LABELS.workingPensioner}
            name="workingPensioner"
            onChange={handleDepChange}
          />
        )}
        {showEmployer(deps) && (
          <Field id="uf-employer" label={LABELS.employer} name="employer" required />
        )}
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

export default UncontrolledForm;
