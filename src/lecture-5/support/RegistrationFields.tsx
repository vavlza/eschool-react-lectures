import type { ChangeEvent, FocusEvent } from 'react';
import CheckboxField from './CheckboxField';
import Field from './Field';
import { INPUT_TYPE, LABELS, TEXT_FIELDS } from './form';
import type { FieldErrors } from './form';
import type { Registration } from './server';

type Props = {
  idPrefix: string;
  values: Registration;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  errors?: FieldErrors;
};

// Все поля формы регистрации как управляемые компоненты: значения и обработчики приходят пропсами.
// idPrefix делает id уникальным в пределах демо: label указывает на свой input
const RegistrationFields = ({ idPrefix, values, onChange, onBlur, errors = {} }: Props) => (
  <div className="flex flex-col gap-3">
    {TEXT_FIELDS.map((name) => (
      <Field
        key={name}
        id={`${idPrefix}-${name}`}
        label={LABELS[name]}
        name={name}
        type={INPUT_TYPE[name]}
        value={values[name]}
        onChange={onChange}
        onBlur={onBlur}
        error={errors[name]}
      />
    ))}
    <CheckboxField
      id={`${idPrefix}-agree`}
      name="agree"
      label={LABELS.agree}
      checked={values.agree}
      onChange={onChange}
      onBlur={onBlur}
      error={errors.agree}
    />
  </div>
);

export default RegistrationFields;
