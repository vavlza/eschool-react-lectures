import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'input'>, 'id' | 'type' | 'className'> & {
  id: string;
  label: string;
  error?: string;
};

// Чекбокс с подписью и текстом ошибки; aria-атрибуты те же, что у Field
const CheckboxField = ({ id, label, error, ...inputProps }: Props) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={id} className="flex items-center gap-2 text-sm">
      <input
        id={id}
        type="checkbox"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...inputProps}
      />
      {label}
    </label>
    {error && (
      <p id={`${id}-error`} role="alert" className="text-sm text-red-600">
        {error}
      </p>
    )}
  </div>
);

export default CheckboxField;
