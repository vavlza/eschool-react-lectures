import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const useCounter = (initial = 0, step = 1) => {
  const [count, setCount] = useState(initial);

  const add = () => setCount((value) => value + step);
  const reset = () => setCount(initial);

  return { count, add, reset };
};

const useLimitedCounter = (initial, max) => {
  const counter = useCounter(initial);

  const add = () => {
    if (counter.count < max) {
      counter.add();
    }
  };

  return { ...counter, add, max, isMax: counter.count >= max };
};

const CounterControls = ({ title, counter }) => (
  <Stack gap="gap-2">
    <Text>
      {title}: <b>{counter.count}</b>
    </Text>
    <Row>
      <Button size="sm" onClick={counter.add}>
        +1
      </Button>
      <Button size="sm" variant="secondary" onClick={counter.reset}>
        Сброс
      </Button>
    </Row>
  </Stack>
);

const TwoHooks = () => {
  const first = useCounter(0);
  const second = useCounter(100);

  return (
    <FlashingCard>
      <Stack>
        <div className="grid grid-cols-2 gap-4">
          <CounterControls title="useCounter(0)" counter={first} />
          <CounterControls title="useCounter(100)" counter={second} />
        </div>
        <Text>
          Счётчики независимы: у каждого вызова useCounter свой useState. При изменении любого из
          них рендерится весь компонент — хук «инлайнится» в его код.
        </Text>
      </Stack>
    </FlashingCard>
  );
};

const Composed = () => {
  const counter = useLimitedCounter(0, 3);

  return (
    <FlashingCard>
      <Stack>
        <Text>
          useLimitedCounter(0, 3): <b>{counter.count}</b> из {counter.max}
        </Text>
        <Row>
          <Button size="sm" onClick={counter.add} disabled={counter.isMax}>
            +1
          </Button>
          <Button size="sm" variant="secondary" onClick={counter.reset}>
            Сброс
          </Button>
        </Row>
        {counter.isMax && <Text className="text-emerald-600">Максимум достигнут</Text>}
        <Text>useLimitedCounter внутри вызывает useCounter и добавляет ограничение.</Text>
      </Stack>
    </FlashingCard>
  );
};

const CustomHooks = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Два вызова одного хука
      </h2>
      <TwoHooks />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Хук вызывает другой хук
      </h2>
      <Composed />
    </section>
  </div>
);

export default CustomHooks;
