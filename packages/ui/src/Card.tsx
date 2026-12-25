import type { ReactNode, Ref } from 'react';
import clsx from 'clsx';

// code — в заголовке код: выводится моноширинным шрифтом, без заглавных букв
export type CardProps = {
  title?: string;
  code?: boolean;
  className?: string;
  ref?: Ref<HTMLElement>;
  children?: ReactNode;
};

const Card = ({ title, code = false, className, ref, children }: CardProps) => {
  return (
    <section
      ref={ref}
      className={clsx('rounded-xl border border-slate-200 bg-white p-4', className)}
    >
      {title && (
        <h3
          className={clsx(
            'mb-2 text-xs font-semibold text-slate-400',
            code ? 'font-mono tracking-normal' : 'tracking-wider uppercase'
          )}
        >
          {title}
        </h3>
      )}
      {children}
    </section>
  );
};

export default Card;
