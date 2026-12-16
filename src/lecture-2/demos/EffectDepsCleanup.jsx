import { useEffect, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';

const EffectDeps = () => {
  const [count, setCount] = useState(0);
  const [tick, setTick] = useState(0);

  // Выполняется при каждом рендере компонента
  useEffect(() => {
    console.log('без зависимостей');
  });

  // Выполняется при первом рендере компонента
  useEffect(() => {
    console.log('пустой массив: один раз');
  }, []);

  // Выполняется всякий раз, когда count изменяется
  useEffect(() => {
    console.log(`зависимость [count]: ${count}`);
  }, [count]);

  return (
    <Card>
      <Row wrap>
        <Button onClick={() => setCount(count + 1)}>Count: {count}</Button>
        <Button variant="secondary" onClick={() => setTick(tick + 1)}>
          Перерисовать без изменения count: {tick}
        </Button>
      </Row>
    </Card>
  );
};

// Перед новым запуском эффекта React вызывает cleanup, возвращённый прошлым запуском
const EffectsWithCleanup = ({ val }) => {
  // Выполняется при каждом рендере компонента
  useEffect(() => {
    console.log('эффект без зависимостей');
    return () => {
      console.log('cleanup без зависимостей');
    };
  });

  // Выполняется при первом рендере компонента
  useEffect(() => {
    console.log('эффект с []');
    return () => {
      console.log('cleanup с []');
    };
  }, []);

  // Выполняется всякий раз, когда val изменяется
  useEffect(() => {
    console.log(`эффект с [val]: ${val}`);
    return () => {
      console.log(`cleanup с [val]: ${val}`);
    };
  }, [val]);

  return <p className="text-sm text-slate-600">val: {val}</p>;
};

const EffectCleanup = () => {
  const [visible, setVisible] = useState(true);
  const [val, setVal] = useState(0);
  const [tick, setTick] = useState(0);

  return (
    <Card>
      <Row className="mb-3" wrap>
        <Button size="sm" onClick={() => setVal(val + 1)}>
          val + 1
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setTick(tick + 1)}>
          Перерисовать без изменения val
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setVisible(!visible)}>
          {visible ? 'Размонтировать' : 'Смонтировать'}
        </Button>
      </Row>
      {visible && <EffectsWithCleanup val={val} />}
    </Card>
  );
};

const DELAYS = [1000, 500, 250];

// 💀 При смене delay эффект запускается снова, а прежний интервал никто не остановил
const LeakyTimer = ({ delay }) => {
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    setInterval(() => setTicks((value) => value + 1), delay);
  }, [delay]);

  return <p className="text-3xl font-bold text-red-600 tabular-nums">{ticks}</p>;
};

// Cleanup останавливает прежний интервал перед запуском нового
const Timer = ({ delay }) => {
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTicks((value) => value + 1), delay);
    return () => clearInterval(id);
  }, [delay]);

  return <p className="text-3xl font-bold text-emerald-600 tabular-nums">{ticks}</p>;
};

const Unsubscribe = () => {
  const [delay, setDelay] = useState(DELAYS[0]);
  const [attempt, setAttempt] = useState(0);

  return (
    <Card>
      <Row className="mb-3" wrap>
        {DELAYS.map((value) => (
          <Button
            key={value}
            size="sm"
            variant={delay === value ? 'primary' : 'secondary'}
            onClick={() => setDelay(value)}
          >
            каждые {value} мс
          </Button>
        ))}
        <Button size="sm" variant="secondary" onClick={() => setAttempt(attempt + 1)}>
          Сбросить таймеры
        </Button>
      </Row>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Без cleanup
          </p>
          <LeakyTimer key={attempt} delay={delay} />
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            С cleanup
          </p>
          <Timer key={attempt} delay={delay} />
        </div>
      </div>
    </Card>
  );
};

const EffectDepsCleanup = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Зависимости эффекта
      </h2>
      <EffectDeps />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Cleanup</h2>
      <EffectCleanup />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Важность отписки
      </h2>
      <Unsubscribe />
    </section>
  </div>
);

export default EffectDepsCleanup;
