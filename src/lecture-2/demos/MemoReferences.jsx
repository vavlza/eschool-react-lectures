import { useEffect, useMemo, useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Text from '../../ui/Text.jsx';

// Часть 1: useMemo создаёт стабильную ссылку для зависимостей эффекта

const multiples = (a) => Array.from({ length: a }, (_, i) => (i + 1) * a);

const MemoEffectDeps = () => {
  const [a, setA] = useState(1);
  const [tick, setTick] = useState(1);

  const plain = multiples(a);

  const memoized = useMemo(() => multiples(a), [a]);

  useEffect(() => {
    console.log(`эффект на массиве из тела компонента: [${plain}]`);
  }, [plain]);

  useEffect(() => {
    console.log(`эффект на useMemo-массиве: [${memoized}]`);
  }, [memoized]);

  return (
    <Card>
      <Row wrap className="mb-3">
        <Button size="sm" onClick={() => setA(a + 1)}>
          a + 1
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setTick((c) => c + 1)}>
          Перерендерить
        </Button>
      </Row>
      <Text>массив из тела компонента: [{plain.join(', ')}]</Text>
      <Text>useMemo-массив: [{memoized.join(', ')}]</Text>
    </Card>
  );
};

// Часть 2: нестабильная ссылка в зависимостях лишает useMemo смысла

const memoCalls = { object: 0, fn: 0, stable: 0 };

const compute = (a, kind) => {
  memoCalls[kind] += 1;
  console.log(`compute(${a}) для ${kind}, вызов №${memoCalls[kind]}`);
  return a * 10;
};

const MemoReference = () => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);

  // Реактивные значения ссылочного типа: ссылки нестабильны, новая при каждом рендере
  const object = { a };
  const fn = () => a;
  // Ссылку можно стабилизировать самим useMemo
  const stableObject = useMemo(() => ({ a }), [a]);

  // Object.is сравнивает по ссылке: новый объект или функция = «значение изменилось»
  const byObject = useMemo(() => compute(object.a, 'object'), [object]);
  const byFn = useMemo(() => compute(fn(), 'fn'), [fn]);
  const byStable = useMemo(() => compute(stableObject.a, 'stable'), [stableObject]);

  return (
    <Card>
      <Row wrap className="mb-3">
        <Button size="sm" onClick={() => setA(a + 1)}>
          a + 1
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setB(b + 1)}>
          b + 1: лишний рендер
        </Button>
        <Text>
          a = {a}, b = {b}
        </Text>
      </Row>
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-red-500 uppercase">
            useMemo([объект])
          </p>
          <p>a * 10 = {byObject}</p>
          <p className="text-xs text-slate-400">вычислений: {memoCalls.object}</p>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-orange-500 uppercase">
            useMemo([функция])
          </p>
          <p>a * 10 = {byFn}</p>
          <p className="text-xs text-slate-400">вычислений: {memoCalls.fn}</p>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-emerald-500 uppercase">
            useMemo([useMemo-объект])
          </p>
          <p>a * 10 = {byStable}</p>
          <p className="text-xs text-slate-400">вычислений: {memoCalls.stable}</p>
        </div>
      </div>
      <Text>
        Зависимости сравниваются через Object.is: у {'{ a }'} и () =&gt; a ссылка новая при каждом
        рендере, поэтому мемоизация не работает и коллбэк выполняется на каждом рендере. Стабильная
        ссылка из useMemo возвращает это поведение в норму.
      </Text>
    </Card>
  );
};

// Часть 3: полностью стабильное значение — useRef или useState

const stableCalls = { impure: 0, ref: 0, state: 0 };

const nextValue = (kind) => {
  stableCalls[kind] += 1;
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
    Вызовов nextValue: {stableCalls.impure} / {stableCalls.ref} / {stableCalls.state}
  </p>
);

const StableValue = () => {
  // Счётчики лежат в модуле, поэтому обнуляем их при каждом появлении демо на экране
  const [tick, setTick] = useState(() => {
    stableCalls.impure = 0;
    stableCalls.ref = 0;
    stableCalls.state = 0;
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

const MemoReferences = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        useMemo для зависимостей эффекта
      </h2>
      <MemoEffectDeps />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        useMemo и нестабильные ссылки
      </h2>
      <MemoReference />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Полностью стабильное значение
      </h2>
      <StableValue />
    </section>
  </div>
);

export default MemoReferences;
