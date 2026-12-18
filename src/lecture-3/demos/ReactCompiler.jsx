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
      В обоих компонентах одинаковый код: объект config и функция onAction создаются прямо в JSX.
      Слева React Compiler не применяется — новая ссылка на каждом рендере ломает memo, и потомок
      вспыхивает. Справа компонент отмечен директивой 'use memo': React Compiler включён в
      annotation-режиме, компилирует только такие компоненты и сам мемоизирует значения, поэтому
      потомок вспыхивает только при монтировании.
    </Text>
    <Text>
      Директиву 'use no memo' можно раскомментировать в ParentWithCompiler, чтобы временно исключить
      компонент из компиляции. Глобальный режим компилятора для всех компонентов показан
      закомментированным фрагментом в vite.config.js.
    </Text>
  </div>
);

export default ReactCompiler;
