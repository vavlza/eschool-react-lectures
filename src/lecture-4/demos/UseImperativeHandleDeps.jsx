import { useImperativeHandle, useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

// Слева: deps работают как у useMemo. Пустой массив — хэндл создаётся один раз
// и навсегда запоминает count = 0. Линтер ругается на пропущенный count намеренно:
// так демо показывает, что бывает с устаревшим хэндлом (см. MemoValue из лекции 2).
const FrozenCounter = ({ ref }) => {
  const [count, setCount] = useState(0);

  useImperativeHandle(ref, () => ({ value: count }), []);

  return (
    <Row wrap>
      <Text>
        count внутри: <b>{count}</b>
      </Text>
      <Button size="sm" onClick={() => setCount((value) => value + 1)}>
        count + 1
      </Button>
    </Row>
  );
};

// Справа: deps [count] — при каждом изменении React пересоздаёт хэндл.
const FreshCounter = ({ ref }) => {
  const [count, setCount] = useState(0);

  useImperativeHandle(ref, () => ({ value: count }), [count]);

  return (
    <Row wrap>
      <Text>
        count внутри: <b>{count}</b>
      </Text>
      <Button size="sm" onClick={() => setCount((value) => value + 1)}>
        count + 1
      </Button>
    </Row>
  );
};

// Общая карточка сравнения. Родитель читает хэндл только по кнопке «перечитать» —
// так видно, что лежит в ref.current прямо сейчас.
const DepsCase = ({ title, Counter, children }) => {
  const handleRef = useRef(null);
  const [shown, setShown] = useState(null);

  return (
    <Card title={title}>
      <Stack>
        {children}
        <div className="highlight">
          <Counter ref={handleRef} />
        </div>
        <Row wrap>
          <Button size="sm" variant="secondary" onClick={() => setShown(handleRef.current.value)}>
            перечитать ref.current.value
          </Button>
        </Row>
        <Text className="font-mono text-xs">
          родитель видит: {shown === null ? '—' : String(shown)}
        </Text>
      </Stack>
    </Card>
  );
};

const UseImperativeHandleDeps = () => (
  <div className="grid gap-4 xl:grid-cols-2">
    <DepsCase title="Хэндл с deps []" Counter={FrozenCounter}>
      <Text>
        В хэндл положили count, а deps пустые: хэндл создался один раз и навсегда запомнил count =
        0. Накликайте счётчик и нажмите «перечитать» — родитель увидит 0, хотя внутри компонента
        счётчик растёт.
      </Text>
    </DepsCase>
    <DepsCase title="Хэндл с deps [count]" Counter={FreshCounter}>
      <Text>
        Тот же счётчик, но deps [count]: при каждом изменении React пересоздаёт хэндл, и
        «перечитать» показывает актуальное значение.
      </Text>
    </DepsCase>
  </div>
);

export default UseImperativeHandleDeps;
