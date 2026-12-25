import type { ReactNode } from 'react';
import clsx from 'clsx';

export type TextProps = {
  className?: string;
  children?: ReactNode;
};

const Text = ({ className, children }: TextProps) => {
  return <p className={clsx('text-sm text-slate-500', className)}>{children}</p>;
};

export default Text;
