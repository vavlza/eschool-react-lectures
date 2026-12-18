import { memo, useEffect, useMemo, useState } from 'react';
import Button from '../../ui/Button.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

// Кастомный хук — обычная функция, которая использует хуки React и начинается с use
const useCounter = (initial = 0, step = 1) => {
  const [count, setCount] = useState(initial);

  const add = () => setCount((value) => value + step);
  const reset = () => setCount(initial);

  return { count, add, reset };
};

// Кастомный хук может вызывать другие кастомные хуки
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
  // Два вызова одного хука в одном компоненте создают два независимых стейта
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

// Хук не создаёт отдельный компонент: его рендер и эффекты принадлежат компоненту,
// который этот хук вызвал
const useInlineCounter = () => {
  const [count, setCount] = useState(0);

  console.log(`useInlineCounter: тело хука в рендере компонента, count = ${count}`);

  useEffect(() => {
    console.log(`useInlineCounter: useEffect после рендера, count = ${count}`);
    return () => {
      console.log(`useInlineCounter: cleanup, count = ${count}`);
    };
  }, [count]);

  return {
    count,
    add: () => setCount((value) => value + 1),
  };
};

const InlineCounter = () => {
  const counter = useInlineCounter();

  console.log('InlineCounter: тело компонента');

  return (
    <FlashingCard title="Компонент с хуком">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={counter.add}>
            count: {counter.count}
          </Button>
        </Row>
        <Text>
          Хук не создаёт отдельный компонент: его тело выполняется здесь же, в рендере
          InlineCounter, а его useEffect живёт в жизненном цикле InlineCounter.
        </Text>
      </Stack>
    </FlashingCard>
  );
};

const InlineHook = () => {
  const [visible, setVisible] = useState(true);

  return (
    <Stack>
      <Row wrap>
        <Button size="sm" variant="secondary" onClick={() => setVisible(!visible)}>
          {visible ? 'Размонтировать' : 'Смонтировать'}
        </Button>
      </Row>
      {visible && <InlineCounter />}
    </Stack>
  );
};

// useMemo в хуке не отменяет рендер компонента. Он только сохраняет ссылку на значение,
// которая может пригодиться для memo-потомка, useMemo, useCallback или зависимостей эффекта
const useCounterAndSettings = ({ memoize }) => {
  const [count, setCount] = useState(0);

  const memoizedSettings = useMemo(() => ({ label: 'настройки' }), []);
  const plainSettings = { label: 'настройки' };

  return {
    count,
    add: () => setCount((value) => value + 1),
    settings: memoize ? memoizedSettings : plainSettings,
  };
};

const MemoizedChild = memo(({ settings }) => (
  <FlashingCard code title="memo-потомок">
    <Text>{settings.label}</Text>
  </FlashingCard>
));

const HookMemoCard = ({ title, memoize }) => {
  const { count, add, settings } = useCounterAndSettings({ memoize });

  console.log(`render ${title}: count = ${count}`);

  return (
    <FlashingCard title={title}>
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={add}>
            count: {count}
          </Button>
        </Row>
        <MemoizedChild settings={settings} />
      </Stack>
    </FlashingCard>
  );
};

const HookMemo = () => (
  <div className="flex flex-col gap-4">
    <div className="grid grid-cols-2 gap-4">
      <HookMemoCard title="Хук возвращает новый объект" memoize={false} />
      <HookMemoCard title="Хук возвращает useMemo-объект" memoize />
    </div>
    <Text>
      В обеих колонках клик по count рендерит компонент: useMemo в хуке не предотвращает рендер. Он
      лишь сохраняет ссылку на settings: слева объект новый каждый рендер, поэтому memo-потомок тоже
      перерисовывается, справа ссылка стабильна — и потомок пропускает рендер.
    </Text>
  </div>
);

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
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Код хука инлайнится в компонент
      </h2>
      <InlineHook />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        useMemo в хуке не отменяет рендер
      </h2>
      <HookMemo />
    </section>
  </div>
);

export default CustomHooks;
