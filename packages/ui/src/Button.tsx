import type { ComponentProps } from 'react';
import clsx from 'clsx';

const VARIANTS = {
  primary: 'bg-sky-600 text-white hover:bg-sky-700',
  secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
  danger: 'bg-red-600 text-white hover:bg-red-700',
} as const;

const SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
} as const;

// variant и size — свои; остальные пропсы (type, disabled, onClick, ref…) уходят в button как есть
export type ButtonProps = Omit<ComponentProps<'button'>, 'variant' | 'size'> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
};

const Button = ({ variant = 'primary', size = 'md', className, ...props }: ButtonProps) => {
  return (
    <button
      type="button"
      className={clsx(
        'rounded-lg font-medium transition disabled:cursor-not-allowed disabled:opacity-40',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    />
  );
};

export default Button;
