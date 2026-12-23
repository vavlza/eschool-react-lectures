import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '../../ui/Button';
import Row from '../../ui/Row';
import CheckboxField from '../support/CheckboxField';
import Field from '../support/Field';
import { EMPTY_VALUES } from '../support/form';
import type { ProfileValues } from '../support/form';
import RenderCount from '../support/RenderCount';
import SelectField from '../support/SelectField';
import { profileSchema } from '../support/profileSchema';
import type { ProfileData, ProfileInput } from '../support/profileSchema';
import { saveProfile } from '../support/server';
import Card from '../../ui/Card';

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

type Watched = { gender: string; age: string; workingPensioner?: boolean | undefined };

const showArmy = (values: Watched) => values.gender === 'male' && Number(values.age) > 18;

const showPensioner = (values: Watched) =>
  Number(values.age) > (values.gender === 'male' ? 65 : values.gender === 'female' ? 60 : Infinity);

const showEmployer = (values: Watched) => showPensioner(values) && values.workingPensioner === true;

const RhfZod = () => {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput, unknown, ProfileData>({
    resolver: zodResolver(profileSchema),
    defaultValues: EMPTY_VALUES,
    shouldUnregister: true,
  });

  console.log('рендер <RhfZod />');

  const [gender, age, workingPensioner] = useWatch({
    control,
    name: ['gender', 'age', 'workingPensioner'],
  });
  const deps = { gender, age, workingPensioner };

  const onSubmit = async (data: ProfileData) => {
    console.log('отправлено:', data);
    await saveProfile(data);
  };

  const handleReset = () => {
    reset();
  };

  return (
    <Card title="Анкета" className="max-w-md">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3">
        <RenderCount />
        <Field
          id="rz-firstName"
          label={LABELS.firstName}
          error={errors.firstName?.message}
          {...register('firstName')}
        />
        <Field
          id="rz-lastName"
          label={LABELS.lastName}
          error={errors.lastName?.message}
          {...register('lastName')}
        />
        <Field
          id="rz-middleName"
          label={LABELS.middleName}
          error={errors.middleName?.message}
          {...register('middleName')}
        />
        <CheckboxField
          id="rz-noMiddleName"
          label={LABELS.noMiddleName}
          error={errors.noMiddleName?.message}
          {...register('noMiddleName', { deps: ['middleName'] })}
        />
        <Field
          id="rz-age"
          label={LABELS.age}
          type="number"
          error={errors.age?.message}
          {...register('age')}
        />
        <SelectField
          id="rz-gender"
          label={LABELS.gender}
          error={errors.gender?.message}
          {...register('gender')}
        >
          <option value="">— выберите —</option>
          {GENDERS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        {showArmy(deps) && (
          <CheckboxField
            id="rz-armyServed"
            label={LABELS.armyServed}
            error={errors.armyServed?.message}
            {...register('armyServed')}
          />
        )}
        {showPensioner(deps) && (
          <CheckboxField
            id="rz-workingPensioner"
            label={LABELS.workingPensioner}
            error={errors.workingPensioner?.message}
            {...register('workingPensioner', { deps: ['employer'] })}
          />
        )}
        {showEmployer(deps) && (
          <Field
            id="rz-employer"
            label={LABELS.employer}
            error={errors.employer?.message}
            {...register('employer')}
          />
        )}
        <Row className="mt-1 justify-between">
          <Row>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Отправляю…' : 'Отправить'}
            </Button>
            <Button variant="secondary" onClick={handleReset}>
              reset()
            </Button>
          </Row>
        </Row>
      </form>
    </Card>
  );
};

export default RhfZod;
