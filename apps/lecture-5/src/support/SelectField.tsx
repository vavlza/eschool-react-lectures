import clsx from 'clsx';
import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'select'>, 'id' | 'className'> & {
  id: string;
  label: string;
  error?: string;
};

// Выбор из списка с подписью и текстом ошибки. В children — варианты <option>.
// Остальные пропсы уходят в select как есть, поэтому компонент подходит и управляемой форме
// (value, onChange), и register() из React Hook Form, и useField() из Formik
const SelectField = ({ id, label, error, children, ...selectProps }: Props) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={id}>{label}</label>
    <select
      id={id}
      className={clsx('input', error && 'border-red-400 focus:border-red-500 focus:ring-red-100')}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      {...selectProps}
    >
      {children}
    </select>
    {error && (
      <p id={`${id}-error`} role="alert" className="text-sm text-red-600">
        {error}
      </p>
    )}
  </div>
);

export default SelectField;
