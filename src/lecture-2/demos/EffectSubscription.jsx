import { useEffect, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';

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

const EffectSubscription = () => {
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

export default EffectSubscription;
