import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const StateSnapshot = () => {
  const [count, setCount] = useState(0);
  const [note, setNote] = useState(
    'Значение count внутри обработчика не меняется, пока не произойдёт новый рендер'
  );

  const threeValues = () => {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    setNote(`Три вызова setCount(${count} + 1): каждый увидел одно и то же значение`);
  };

  const threeUpdaters = () => {
    setCount((value) => value + 1);
    setCount((value) => value + 1);
    setCount((value) => value + 1);
    setNote('Каждый updater получает результат предыдущего');
  };

  const delayed = () => {
    setCount(count + 1);
    // Через полторы секунды count здесь всё ещё равен значению на момент клика
    setTimeout(() => {
      setCount(count + 1);
      setNote(
        `Отложенный вызов сработал: setCount(${count} + 1). За полторы секунды count в обработчике не изменился`
      );
    }, 1500);
    setNote(`Сейчас: setCount(${count} + 1). Через 1,5 с сработает ещё раз с тем же count`);
  };

  return (
    <Card>
      <Stack>
        <p className="text-4xl font-bold text-slate-900 tabular-nums">{count}</p>
        <Row wrap>
          <Button onClick={threeValues}>setCount(count + 1) три раза</Button>
          <Button onClick={threeUpdaters}>setCount(v =&gt; v + 1) три раза</Button>
          <Button variant="secondary" onClick={delayed}>
            +1 сейчас и +1 через 1,5 с
          </Button>
          <Button variant="secondary" onClick={() => setCount(0)}>
            Сброс
          </Button>
        </Row>
        <Text>{note}</Text>
      </Stack>
    </Card>
  );
};

export default StateSnapshot;
