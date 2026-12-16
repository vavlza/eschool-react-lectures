import { useMemo, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Text from '../../ui/Text.jsx';

const calls = { plain: 0, all: 0, part: 0 };

const compute = (a, b, kind) => {
  calls[kind] += 1;
  console.log(`compute(${a}, ${b}) для ${kind}, вызов №${calls[kind]}`);
  return a * 10 + b;
};

const MemoValue = () => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [tick, setTick] = useState(0);

  const plain = compute(a, b, 'plain');
  const memoAll = useMemo(() => compute(a, b, 'all'), [a, b]);
  const memoPart = useMemo(() => compute(a, b, 'part'), [a]);

  return (
    <Card>
      <Row wrap className="mb-3">
        <Button size="sm" onClick={() => setA(a + 1)}>
          a + 1
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setB(b + 1)}>
          b + 1
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setTick(tick + 1)}>
          Перерисовать: {tick}
        </Button>
        <Text>
          a = {a}, b = {b}
        </Text>
      </Row>
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-red-500 uppercase">
            Без useMemo
          </p>
          <p>a * 10 + b = {plain}</p>
          <p className="text-xs text-slate-400">вычислений: {calls.plain}</p>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-emerald-500 uppercase">
            useMemo([a, b])
          </p>
          <p>a * 10 + b = {memoAll}</p>
          <p className="text-xs text-slate-400">вычислений: {calls.all}</p>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-amber-500 uppercase">
            useMemo([a])
          </p>
          <p>a * 10 + b = {memoPart}</p>
          <p className="text-xs text-slate-400">вычислений: {calls.part}</p>
        </div>
      </div>
      <Text>
        После b + 1 правое значение отстаёт от верхнего: b в зависимостях нет, и useMemo держит
        результат со старым b. Так управляют обновлением значения, но команда React так делать не
        рекомендует. И учтите: React может сбросить кэш и пересчитать useMemo в любой момент.
      </Text>
    </Card>
  );
};

export default MemoValue;
