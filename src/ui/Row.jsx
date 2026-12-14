import clsx from 'clsx';

const Row = ({ gap = 'gap-3', align = 'items-center', wrap = false, className, children }) => {
  return <div className={clsx('flex', gap, align, wrap && 'flex-wrap', className)}>{children}</div>;
};

export default Row;
