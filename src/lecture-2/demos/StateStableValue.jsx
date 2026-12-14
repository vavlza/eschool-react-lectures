import { useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';

const calls = { impure: 0, ref: 0, state: 0 };

const nextValue = (kind) => {
  calls[kind] += 1;
  return Math.random().toString(36).slice(2, 8);
};

// 💀 Новый id при каждом рендере
const Impure = () => <p>id: {nextValue('impure')}</p>;

// Значение стабильное, но nextValue всё равно вызывается при каждом рендере.
// Линтер ругается: ref.current читают во время рендера
const WithRef = () => {
  const ref = useRef(nextValue('ref'));
  return <p>id: {ref.current}</p>;
};

// Значение создаётся один раз, при первом рендере
const WithState = () => {
  const [value] = useState(() => nextValue('state'));
  return <p>id: {value}</p>;
};

// Счётчики вызовов nextValue: без useRef и useState / с useRef / с useState
const Calls = () => (
  <p className="text-sm text-slate-500">
    Вызовов nextValue: {calls.impure} / {calls.ref} / {calls.state}
  </p>
);

const StateStableValue = () => {
  // Счётчики лежат в модуле, поэтому обнуляем их при каждом появлении демо на экране
  const [tick, setTick] = useState(() => {
    calls.impure = 0;
    calls.ref = 0;
    calls.state = 0;
    return 0;
  });

  return (
    <Card>
      <Button className="mb-3" onClick={() => setTick(tick + 1)}>
        Перерисовать: {tick}
      </Button>
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-red-500 uppercase">
            В рендере
          </p>
          <Impure />
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-amber-500 uppercase">
            Через useRef
          </p>
          <WithRef />
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-emerald-500 uppercase">
            Через useState
          </p>
          <WithState />
        </div>
      </div>
      <Calls />
    </Card>
  );
};

export default StateStableValue;
