import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const calls = { eager: 0, lazy: 0 };

const createId = (kind) => {
  calls[kind] += 1;
  return Math.random().toString(36).slice(2, 8);
};

const StateInit = () => {
  // Счётчики лежат в модуле, поэтому обнуляем их при каждом появлении демо на экране
  const [tick, setTick] = useState(() => {
    calls.eager = 0;
    calls.lazy = 0;
    return 0;
  });

  // createId вызывается при каждом рендере, хотя результат нужен только первому
  const [eager] = useState(createId('eager'));

  // Функция-инициализатор вызывается один раз, при первом рендере
  const [lazy] = useState(() => createId('lazy'));

  return (
    <Card>
      <Stack>
        <Button className="self-start" onClick={() => setTick(tick + 1)}>
          Перерисовать: {tick}
        </Button>
        <Text>
          useState(createId()): id = {eager}, вызовов createId: {calls.eager}
        </Text>
        <Text>
          useState(() =&gt; createId()): id = {lazy}, вызовов createId: {calls.lazy}
        </Text>
      </Stack>
    </Card>
  );
};

export default StateInit;
