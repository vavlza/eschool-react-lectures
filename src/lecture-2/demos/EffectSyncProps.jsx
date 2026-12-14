import { useEffect, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';

const Counter = ({ count, onChange }) => (
  <Button size="sm" onClick={() => onChange(count + 1)}>
    Счётчик: {count}
  </Button>
);

// 1. Эффект сбрасывает счётчик после смены userId: компонент успевает отрендериться со старым значением
const ResetByEffect = ({ userId }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
  }, [userId]);

  console.log(`рендер <ResetByEffect />: userId = ${userId}, count = ${count}`);

  return <Counter count={count} onChange={setCount} />;
};

// 2. userId и счётчик лежат в одном стейте. Если userId в стейте устарел, правим стейт прямо при рендере
const ResetByState = ({ userId }) => {
  const [state, setState] = useState({ userId, count: 0 });

  if (state.userId !== userId) {
    setState({ userId, count: 0 });
  }

  console.log(`рендер <ResetByState />: userId = ${state.userId}, count = ${state.count}`);

  return <Counter count={state.count} onChange={(count) => setState({ userId, count })} />;
};

// 3. Другой key: для React это другой компонент, стейт заводится заново, эффект не нужен
const OwnCounter = () => {
  const [count, setCount] = useState(0);
  return <Counter count={count} onChange={setCount} />;
};

const ResetByKey = ({ userId }) => {
  console.log(`рендер <ResetByKey />: userId = ${userId}`);
  return <OwnCounter key={userId} />;
};

const EffectSyncProps = () => {
  const [userId, setUserId] = useState(1);

  return (
    <Card>
      <Row className="mb-3">
        <Button size="sm" onClick={() => setUserId(userId + 1)}>
          Следующий пользователь
        </Button>
        <p className="text-sm text-slate-500">userId = {userId}</p>
      </Row>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Через эффект
          </p>
          <ResetByEffect userId={userId} />
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Через один стейт
          </p>
          <ResetByState userId={userId} />
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Через key
          </p>
          <ResetByKey userId={userId} />
        </div>
      </div>
    </Card>
  );
};

export default EffectSyncProps;
