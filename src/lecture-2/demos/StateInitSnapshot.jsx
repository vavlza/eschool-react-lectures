import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';

const callsMap = {};

const createState = (kind) => {
  callsMap[kind] = (callsMap[kind] || 0) + 1;
  const value = Math.floor(Math.random() * 1000);
  console.log(`called: ${callsMap[kind]}; times called ${kind}; current call value: ${value}`);
  return value;
};

const StateInit = () => {
  const [tick, setTick] = useState(0);
  const [eager] = useState(createState('eager'));
  const [lazy] = useState(() => createState('lazy'));

  return (
    <Card>
      <FlashingCard>
        <Stack>
          <Button className="self-start" onClick={() => setTick(tick + 1)}>
            Перерисовать: {tick}
          </Button>
          <Text>useState(createId()): id = {eager}</Text>
          <Text>useState(() =&gt; createId()): id = {lazy}</Text>
        </Stack>
      </FlashingCard>
    </Card>
  );
};

const StateSnapshot = () => {
  const [count, setCount] = useState(0);
  const [note, setNote] = useState(
    'Значение count внутри обработчика не меняется, пока не произойдёт новый рендер'
  );

  const threeValues = () => {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    setNote(`Три вызова setCount(${count} + 1): каждый увидел одно и то же значение`);
  };

  const threeUpdaters = () => {
    setCount((value) => value + 1);
    setCount((value) => value + 1);
    setCount((value) => value + 1);
    setNote('Каждый updater получает результат предыдущего');
  };

  const delayed = () => {
    setCount(count + 1);
    setTimeout(() => {
      setCount(count + 1);
      setNote(
        `Отложенный вызов сработал: setCount(${count} + 1). За 3 с count в обработчике не изменился`
      );
    }, 3000);
    setNote(`Сейчас: setCount(${count} + 1). Через 3 с сработает ещё раз с тем же count`);
  };

  return (
    <Card>
      <Stack>
        <p className="text-4xl font-bold text-slate-900 tabular-nums">{count}</p>
        <Row wrap>
          <Button onClick={threeValues}>setCount(count + 1) три раза</Button>
          <Button onClick={threeUpdaters}>setCount(v =&gt; v + 1) три раза</Button>
          <Button variant="secondary" onClick={delayed}>
            +1 сейчас и +1 через 1,5 с
          </Button>
          <Button variant="secondary" onClick={() => setCount(0)}>
            Сброс
          </Button>
        </Row>
        <Text>{note}</Text>
      </Stack>
    </Card>
  );
};

const StateInitSnapshot = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Инициализация стейта
      </h2>
      <StateInit />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Стейт — снимок
      </h2>
      <StateSnapshot />
    </section>
  </div>
);

export default StateInitSnapshot;
