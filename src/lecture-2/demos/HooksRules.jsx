import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';

const Counter = () => {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return <Button onClick={() => setVisible(true)}>Показать счётчик</Button>;
  }

  // 💀 Этот хук должен вызываться при каждом рендере, но после «Скрыть» до него дело не доходит
  const [count, setCount] = useState(0);

  return (
    <Row>
      <Button onClick={() => setCount(count + 1)}>Count: {count}</Button>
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
