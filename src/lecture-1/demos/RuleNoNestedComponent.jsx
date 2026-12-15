import { useState } from 'react';

const StableInput = () => {
  const [value, setValue] = useState('');
  return (
    <input
      className="input"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      placeholder="Печатайте здесь"
    />
  );
};

const RuleNoNestedComponent = () => {
  const [ticks, setTicks] = useState(0);

  const NestedInput = () => {
    const [value, setValue] = useState('');
    return (
      <input
        className="input"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Печатайте здесь"
      />
    );
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="card flex flex-col gap-3">
        <p className="muted">Компонент внутри компонента</p>
        <NestedInput />
      </div>
      <div className="card flex flex-col gap-3">
        <p className="muted">Компонент снаружи</p>
        <StableInput />
      </div>
      <button type="button" className="btn justify-self-start" onClick={() => setTicks(ticks + 1)}>
        Перерисовать родителя: {ticks}
      </button>
    </div>
  );
};

export default RuleNoNestedComponent;
