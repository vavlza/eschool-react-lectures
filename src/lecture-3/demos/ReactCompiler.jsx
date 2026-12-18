import { memo, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const Child = memo(({ title, config, onAction }) => (
  <FlashingCard code title={title}>
    <Stack gap="gap-1">
      <Text>config.label: {config.label}</Text>
      <Button size="sm" variant="secondary" onClick={onAction}>
        Действие
      </Button>
    </Stack>
  </FlashingCard>
));

// Компилятор в режиме annotation не трогает этот компонент:
// директивы 'use memo' здесь нет
const ParentWithoutCompiler = () => {
  // 'use memo'; // раскомментируйте, чтобы React Compiler оптимизировал этот компонент

  const [count, setCount] = useState(0);

  return (
    <Card title="Без директивы 'use memo'">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            Count: {count}
          </Button>
        </Row>
        <Child title="memo-потомок" config={{ label: 'новый объект' }} onAction={() => {}} />
      </Stack>
    </Card>
  );
};

// Директива 'use memo' включает для этого компонента настоящий React Compiler:
// он сам мемоизирует config, onAction и результат JSX
const ParentWithCompiler = () => {
  'use memo';
  // 'use no memo'; // можно раскомментировать, чтобы временно отключить компилятор

  const [count, setCount] = useState(0);

  return (
    <Card title="С директивой 'use memo'">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            Count: {count}
          </Button>
        </Row>
        <Child title="memo-потомок" config={{ label: 'новый объект' }} onAction={() => {}} />
      </Stack>
    </Card>
  );
};

const ReactCompiler = () => (
  <div className="flex flex-col gap-4">
    <div className="grid grid-cols-2 gap-4">
      <ParentWithoutCompiler />
      <ParentWithCompiler />
    </div>
    <Text>
      В обеих колонках одинаковый код: config и onAction создаются в JSX. Слева компилятор не
      применяется, поэтому новые ссылки обновляют memo-потомка при каждом рендере. Справа директива
      'use memo' включает React Compiler в annotation-режиме: он сохраняет значения, и потомок
      вспыхивает только при монтировании.
    </Text>
    <Text>
      Директива 'use no memo' исключает ParentWithCompiler из компиляции. Глобальный режим показан в
      vite.config.js.
    </Text>
  </div>
);

export default ReactCompiler;
