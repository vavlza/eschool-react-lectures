import { useEffect, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';

const factorial = (n) => {
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
};

// Два рендера на каждое изменение state: сначала со старым count, потом с новым
const WithEffect = ({ state }) => {
  const [count, setCount] = useState(1);

  useEffect(() => {
    setCount(factorial(state));
  }, [state]);

  console.log(`рендер <WithEffect />: state = ${state}, count = ${count}`);

  return <p className="text-sm">count: {count}</p>;
};

// Один рендер: count вычисляется из state прямо при рендере
const WithoutEffect = ({ state }) => {
  const count = factorial(state);

  console.log(`рендер <WithoutEffect />: state = ${state}, count = ${count}`);

  return <p className="text-sm">count: {count}</p>;
};

const EffectDerivedValues = () => {
  const [state, setState] = useState(1);

  return (
    <Card>
      <Row className="mb-3">
        <Button size="sm" onClick={() => setState(state + 1)}>
          state + 1
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setState(1)}>
          Сброс
        </Button>
        <p className="text-sm text-slate-500">state = {state}</p>
      </Row>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-red-500 uppercase">
            useEffect + стейт
          </p>
          <WithEffect state={state} />
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-emerald-500 uppercase">
            Вычисление при рендере
          </p>
          <WithoutEffect state={state} />
        </div>
      </div>
    </Card>
  );
};

export default EffectDerivedValues;
