import { useEffect, useRef } from 'react';
import Card from './Card';
import type { CardProps } from './Card';

// Пропсы те же, что у Card
const FlashingCard = ({ children, ...cardProps }: CardProps) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    el.classList.remove('flash-highlight');
    void el.offsetWidth;
    el.classList.add('flash-highlight');
  });

  return (
    <Card ref={ref} {...cardProps}>
      {children}
    </Card>
  );
};

export default FlashingCard;
