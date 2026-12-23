import { useEffect, useRef } from 'react';

// Счётчик рендеров родителя. Число пишется прямо в DOM из эффекта: стейт вызвал бы
// ещё один рендер, а чтение ref во время рендера запрещено правилом react-hooks/refs
const RenderCount = () => {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el) {
      el.textContent = String(Number(el.textContent) + 1);
    }
  });

  return (
    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs whitespace-nowrap text-slate-500">
      рендеров: <span ref={ref}>0</span>
    </span>
  );
};

export default RenderCount;
