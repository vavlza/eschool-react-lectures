import { useEffect, useLayoutEffect, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const LifecycleLog = () => {
  const [count, setCount] = useState(0);

  console.log('1. render');

  useLayoutEffect(() => {
    console.log('2. useLayoutEffect: DOM обновлён, браузер ещё не отрисовал');
    return () => {
      console.log('cleanup useLayoutEffect');
    };
  }, [count]);

  useEffect(() => {
    console.log('3. useEffect: после отрисовки браузера');
    return () => {
      console.log('cleanup useEffect');
    };
  }, [count]);

  return (
    <Stack>
      <Row wrap>
        <Button size="sm" onClick={() => setCount(count + 1)}>
          count + 1: {count}
        </Button>
      </Row>
      <Text>Нажимайте кнопку и смотрите порядок сообщений в консоли.</Text>
    </Stack>
  );
};

const LifecycleMount = () => {
  const [visible, setVisible] = useState(true);

  return (
    <Card title="Render → Commit → Effects">
      <Stack>
        <Row wrap>
          <Button size="sm" variant="secondary" onClick={() => setVisible(!visible)}>
            {visible ? 'Размонтировать' : 'Смонтировать'}
          </Button>
        </Row>
        {visible && <LifecycleLog />}
        <pre className="overflow-auto rounded-lg bg-slate-900 p-3 font-[monospace] text-xs leading-5 text-white">
          {`Монтирование:
render → useLayoutEffect → useEffect

Обновление count:
render → cleanup useLayoutEffect → useLayoutEffect
       → cleanup useEffect → useEffect

Размонтирование:
cleanup useLayoutEffect → cleanup useEffect`}
        </pre>
      </Stack>
    </Card>
  );
};

const Lifecycle = () => (
  <div className="flex flex-col gap-4">
    <LifecycleMount />
    <Text>
      useEffect и useLayoutEffect выполняют один и тот же код в разные моменты. useLayoutEffect
      синхронно работает после мутации DOM, но до отрисовки браузером. useEffect выполняется уже
      после отрисовки.
    </Text>
  </div>
);

export default Lifecycle;
