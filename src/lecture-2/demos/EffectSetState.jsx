import { useEffect, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';

// Останавливается на 10: есть условие, при котором стейт перестаёт обновляться
const Safe = () => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (count > 0 && count < 10) {
      setCount(count + 1);
    }
  }, [count]);

  return (
    <Stack>
      {/* Вспышка показывает каждый рендер, вызванный setState внутри эффекта.
          На 10 условие перестаёт срабатывать, и цепочка рендеров гаснет */}
      <FlashingCard>
        <p className="text-3xl font-bold text-emerald-600 tabular-nums">{count}</p>
      </FlashingCard>
      {count === 0 ? (
        <Button className="self-start" onClick={() => setCount(1)}>
          Запустить
        </Button>
      ) : (
        <Button className="self-start" variant="secondary" onClick={() => setCount(0)}>
          Сбросить
        </Button>
      )}
    </Stack>
  );
};

// 💀 Условия нет: каждый рендер запускает эффект, а эффект запускает рендер
const Deadly = () => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(count + 1);
  }, [count]);

  return <p className="text-3xl font-bold text-red-600 tabular-nums">{count}</p>;
};

const EffectSetState = () => {
  const [showDeadly, setShowDeadly] = useState(false);

  return (
    <div className="grid grid-cols-2 gap-4">
      <Card title="С условием остановки">
        <Safe />
      </Card>
      <Card title="Без условия остановки">
        {showDeadly ? (
          <Row>
            <Deadly />
            <Button size="sm" variant="danger" onClick={() => setShowDeadly(false)}>
              Остановить
            </Button>
          </Row>
        ) : (
          <Button variant="danger" onClick={() => setShowDeadly(true)}>
            Запустить
          </Button>
        )}
      </Card>
    </div>
  );
};

export default EffectSetState;
