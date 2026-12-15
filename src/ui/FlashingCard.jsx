import { useEffect, useRef } from 'react';
import Card from './Card.jsx';

const FlashingCard = ({ children, ...cardProps }) => {
  const ref = useRef(null);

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
