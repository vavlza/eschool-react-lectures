import { useState } from 'react';
import Button from '../../ui/Button';
import Card from '../../ui/Card';
import Row from '../../ui/Row';

const Counter = () => {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return <Button onClick={() => setVisible(true)}>Показать счётчик</Button>;
  }

  // 💀 Этот хук должен вызываться при каждом рендере, но после «Скрыть» до него дело не доходит
  let [count, setCount] = useState(0);

  return (
    <Row>
      <Button onClick={() => count + 1}>Count: {count}</Button>
      <Button variant="secondary" onClick={() => setVisible(false)}>
        Скрыть счётчик
      </Button>
    </Row>
  );
};

const HooksRules = () => (
  <Card>
    <Counter />
  </Card>
);

export default HooksRules;
