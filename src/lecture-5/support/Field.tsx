import clsx from 'clsx';
import type { ComponentProps } from 'react';

type FieldProps = Omit<ComponentProps<'input'>, 'id' | 'className'> & {
  id: string;
  label: string;
  error?: string;
};

// Поле с подписью и текстом ошибки. htmlFor связывает label с input, а aria-invalid
// и aria-describedby сообщают скринридеру, что поле заполнено с ошибкой и где её текст.
// В React 19 ref приходит обычным пропсом, поэтому {...inputProps} доносит до input
// и ref от register()
const Field = ({ id, label, error, ...inputProps }: FieldProps) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={id}>{label}</label>
    <input
      id={id}
      className={clsx('input', error && 'border-red-400 focus:border-red-500 focus:ring-red-100')}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      {...inputProps}
    />
    {error && (
      <p id={`${id}-error`} role="alert" className="text-sm text-red-600">
        {error}
      </p>
    )}
  </div>
);

export default Field;
