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

export default EffectDeps;
