import { useEffect, useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';

const trend = (count, prev) =>
  prev === null || prev === count ? null : count > prev ? 'растёт' : 'снижается';

const Counter = ({ count, prev, onChange }) => (
  <div>
    <p className="mb-2 text-sm">
      {count}{' '}
      {trend(count, prev) && <span className="text-sky-600">значение {trend(count, prev)}</span>}
    </p>
    <Row>
      <Button size="sm" onClick={() => onChange(1)}>
        +1
      </Button>
      <Button size="sm" variant="secondary" onClick={() => onChange(-1)}>
        −1
      </Button>
    </Row>
  </div>
);

// Через ref: во время рендера в ref лежит прошлое значение, актуальное появляется в эффекте.
// Линтер ругается: ref.current читают во время рендера
const ThroughRef = () => {
  const [count, setCount] = useState(0);
  const prev = useRef(0);

  useEffect(() => {
    prev.current = count;
  }, [count]);

  return (
    <Counter count={count} prev={prev.current} onChange={(delta) => setCount(count + delta)} />
  );
};

// Через стейт: текущее и прошлое значение лежат в одном объекте
const ThroughState = () => {
  const [pair, setPair] = useState({ current: 0, prev: null });

  const change = (delta) => setPair(({ current }) => ({ current: current + delta, prev: current }));

  return <Counter count={pair.current} prev={pair.prev} onChange={change} />;
};

const RefPrevValue = () => (
  <Card>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <p className="mb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
          Через useRef
        </p>
        <ThroughRef />
      </div>
      <div>
        <p className="mb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
          Через useState
        </p>
        <ThroughState />
      </div>
    </div>
  </Card>
);

export default RefPrevValue;
