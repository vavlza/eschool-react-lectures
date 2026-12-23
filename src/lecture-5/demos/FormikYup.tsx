import type { ChangeEvent } from 'react';
import { Formik, Form, useField, useFormikContext } from 'formik';
import * as yup from 'yup';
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

const validationSchema = yup.object({
  firstName: yup.string().trim().required('Имя обязательно'),
  lastName: yup.string().trim().required('Фамилия обязательна'),
  middleName: yup.string().when('noMiddleName', {
    is: false,
    then: (schema) => schema.trim().required('Заполните отчество или отметьте «нет отчества»'),
  }),
  noMiddleName: yup.boolean().required(),
  age: yup
    .number()
    .typeError('Укажите возраст')
    .integer('Целое число')
    .min(18, 'Только с 18 лет')
    .required('Укажите возраст'),
  gender: yup
    .string()
    .oneOf(
      GENDERS.map(({ value }) => value),
      'Выберите пол'
    )
    .required('Выберите пол'),
  armyServed: yup.boolean().required(),
  workingPensioner: yup.boolean().required(),
  employer: yup.string().when('workingPensioner', {
    is: true,
    then: (schema) => schema.trim().required('Укажите работодателя'),
  }),
});

type ChangeHandler = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;

const TextField = ({
  name,
  type,
  onChange,
}: {
  name: keyof ProfileValues;
  type?: string;
  onChange?: ChangeHandler;
}) => {
  const [field, meta] = useField<string>(name);

  return (
    <Field
      id={`fk-${name}`}
      label={LABELS[name]}
      type={type}
      error={meta.touched ? meta.error : undefined}
      {...field}
      onChange={onChange ?? field.onChange}
    />
  );
};

const GenderField = ({ onChange }: { onChange?: ChangeHandler }) => {
  const [field, meta] = useField<ProfileValues['gender']>('gender');

  return (
    <SelectField
      id="fk-gender"
      label={LABELS.gender}
      error={meta.touched ? meta.error : undefined}
      {...field}
      onChange={onChange ?? field.onChange}
    >
      <option value="">— выберите —</option>
      {GENDERS.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </SelectField>
  );
};

type CheckboxName = 'noMiddleName' | 'armyServed' | 'workingPensioner';

const Checkbox = ({ name, onChange }: { name: CheckboxName; onChange?: ChangeHandler }) => {
  const [field, meta] = useField<boolean>(name);

  return (
    <CheckboxField
      id={`fk-${name}`}
      label={LABELS[name]}
      checked={field.value}
      error={meta.touched ? meta.error : undefined}
      name={field.name}
      onBlur={field.onBlur}
      onChange={onChange ?? field.onChange}
    />
  );
};

const ProfileForm = () => {
  const { values, setValues, isSubmitting, resetForm } = useFormikContext<ProfileValues>();

  console.log('рендер <ProfileForm />');

  const handleDependentChange: ChangeHandler = (event) => {
    setValues(clearHidden({ ...values, [event.target.name]: readInput(event.target) }));
  };

  return (
    <Card title="Анкета" className="max-w-md">
      <Form noValidate className="flex flex-col gap-3">
        <RenderCount />
        <TextField name="firstName" />
        <TextField name="lastName" />
        <TextField name="middleName" />
        <Checkbox name="noMiddleName" />
        <TextField name="age" type="number" onChange={handleDependentChange} />
        <GenderField onChange={handleDependentChange} />
        {showArmy(values) && <Checkbox name="armyServed" />}
        {showPensioner(values) && (
          <Checkbox name="workingPensioner" onChange={handleDependentChange} />
        )}
        {showEmployer(values) && <TextField name="employer" />}
        <Row className="mt-1 justify-between">
          <Row>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Отправляю…' : 'Отправить'}
            </Button>
            <Button variant="secondary" onClick={() => resetForm()}>
              resetForm()
            </Button>
          </Row>
        </Row>
      </Form>
    </Card>
  );
};

const handleSubmit = async (values: ProfileValues) => {
  console.log('отправлено:', values);
  await saveProfile(values);
};

const FormikYup = () => (
  <Formik initialValues={EMPTY_VALUES} validationSchema={validationSchema} onSubmit={handleSubmit}>
    {() => <ProfileForm />}
  </Formik>
);

export default FormikYup;
