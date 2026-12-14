import clsx from 'clsx';

const Text = ({ className, children }) => {
  return <p className={clsx('text-sm text-slate-500', className)}>{children}</p>;
};

export default Text;
