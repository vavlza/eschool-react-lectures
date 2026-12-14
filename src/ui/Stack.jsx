import clsx from 'clsx';

const Stack = ({ gap = 'gap-3', className, children }) => {
  return <div className={clsx('flex flex-col', gap, className)}>{children}</div>;
};

export default Stack;
