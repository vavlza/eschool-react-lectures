import { useState } from 'react';
import FlashingCard from '../../ui/FlashingCard';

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

const StableInputCard = () => {
  const [ticks, setTicks] = useState(0);

  return (
    <FlashingCard className="card flex flex-col gap-3">
      <p className="muted">Компонент снаружи</p>
      <StableInput />
      <button type="button" className="btn justify-self-start" onClick={() => setTicks(ticks + 1)}>
        Перерисовать родителя: {ticks}
      </button>
    </FlashingCard>
  )
};

const NestedInputCard = () => {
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
    <FlashingCard className="card flex flex-col gap-3">
      <p className="muted">Компонент внутри компонента</p>
      <NestedInput />
      <button type="button" className="btn justify-self-start" onClick={() => setTicks(ticks + 1)}>
        Перерисовать родителя: {ticks}
      </button>
    </FlashingCard>
  )
}

const RuleNoNestedComponent = () => {
 

  return (
    <div className="grid grid-cols-2 gap-4">
      <NestedInputCard />
      <StableInputCard />
    </div>
  );
};

export default RuleNoNestedComponent;
