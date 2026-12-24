import type { ReactNode } from 'react';
import clsx from 'clsx';

// ok — тип точный; warn — широкий, но честный: string вместо union, null среди элементов;
// bad — типу нельзя верить или компилятор вообще не пропускает код
export type Tone = 'ok' | 'warn' | 'bad';

const TONES: Record<Tone, string> = {
  ok: 'bg-emerald-100 text-emerald-700',
  warn: 'bg-amber-100 text-amber-800',
  bad: 'bg-red-100 text-red-700',
};

// Тип в виде плашки. В рантайме типов нет, текст передаётся руками: это то, что покажет наведение
// на выражение в редакторе
const TypeBadge = ({ tone = 'ok', children }: { tone?: Tone; children: ReactNode }) => (
  <code className={clsx('rounded px-1.5 py-0.5 font-mono text-xs leading-5', TONES[tone])}>
    {children}
  </code>
);

export default TypeBadge;
