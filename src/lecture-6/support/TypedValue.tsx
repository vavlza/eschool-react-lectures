import type { ReactNode } from 'react';
import Row from '../../ui/Row';
import TypeBadge from './TypeBadge';
import type { Tone } from './TypeBadge';

// Строка «имя: тип → значение». Тип — тот, что показывает наведение на имя в редакторе
const TypedValue = ({
  name,
  typed,
  tone,
  children,
}: {
  name: string;
  typed: string;
  tone?: Tone;
  children: ReactNode;
}) => (
  <Row wrap gap="gap-2" className="font-mono text-xs">
    <span className="text-slate-500">{name}:</span>
    <TypeBadge tone={tone}>{typed}</TypeBadge>
    <span>→ {children}</span>
  </Row>
);

export default TypedValue;
