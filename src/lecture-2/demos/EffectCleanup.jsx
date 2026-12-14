import { useEffect, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';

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

export default EffectCleanup;
