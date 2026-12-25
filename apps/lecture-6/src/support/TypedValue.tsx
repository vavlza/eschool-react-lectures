import type { ReactNode } from 'react';
import { Row } from '@eschool/ui';
import TypeBadge from './TypeBadge';
import type { Tone } from './TypeBadge';

// Строка «имя: тип → значение».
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
