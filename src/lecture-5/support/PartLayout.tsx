import type { ReactNode } from 'react';

// Часть демо: слева форма, справа счётчик рендеров, пояснение и результат отправки
const PartLayout = ({ side, children }: { side: ReactNode; children: ReactNode }) => (
  <div className="grid grid-cols-[minmax(0,22rem)_minmax(0,1fr)] items-start gap-4">
    {children}
    <div className="flex flex-col gap-4">{side}</div>
  </div>
);

export default PartLayout;
