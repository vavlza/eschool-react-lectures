import { useState } from 'react';

// Ребёнок только показывает то, что получил
const Child = ({ value, multiplier = 1 }) => <p>{value * multiplier}</p>;

// Ребёнок не может менять стейт родителя напрямую, но может вызвать функцию, которую родитель передал
const Child2 = ({ value, pow = 1, onClick }) => {
  const currValue = value ** pow;

  return (
    <div className="flex items-center gap-3">
      <p>{currValue}</p>
      <button type="button" className="btn-secondary" onClick={() => onClick(currValue)}>
        clear
      </button>
    </div>
  );
};

const Parent = () => {
  const [state, setState] = useState(0);
  // Нечётное число оставляем как есть, чётное обнуляем
  const clear = (val) => setState(val % 2 ? val : 0);

  return (
    <div className="card flex max-w-xs flex-col gap-3">
      <button type="button" className="btn self-start" onClick={() => setState(state + 1)}>
        click
      </button>
      <Child value={state} />
      <Child multiplier={2} value={state} />
      <Child2 pow={4} value={state} onClick={clear} />
    </div>
  );
};

export default Parent;
