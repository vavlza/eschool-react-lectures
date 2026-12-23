import type { ReactNode } from 'react';
import clsx from 'clsx';

// gap и align — классы Tailwind: 'gap-3', 'items-center'
export type RowProps = {
  gap?: string;
  align?: string;
  wrap?: boolean;
  className?: string;
  children?: ReactNode;
};

const Row = ({
  gap = 'gap-3',
  align = 'items-center',
  wrap = false,
  className,
  children,
}: RowProps) => {
  return <div className={clsx('flex', gap, align, wrap && 'flex-wrap', className)}>{children}</div>;
};

export default Row;
