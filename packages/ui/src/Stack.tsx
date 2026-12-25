import type { ReactNode } from 'react';
import clsx from 'clsx';

// gap — класс Tailwind: 'gap-3'
export type StackProps = {
  gap?: string;
  className?: string;
  children?: ReactNode;
};

const Stack = ({ gap = 'gap-3', className, children }: StackProps) => {
  return <div className={clsx('flex flex-col', gap, className)}>{children}</div>;
};

export default Stack;
