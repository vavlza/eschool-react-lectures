import { memo, useCallback, useMemo, useState } from 'react';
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

const WithoutStableProps = () => {
  const [count, setCount] = useState(0);

  return (
    <Card title="Обычный код: объект и колбэк из рендера">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            Count: {count}
          </Button>
        </Row>
        <Child
          title="memo-потомок"
          config={{ label: 'новый объект при каждом рендере' }}
          onAction={() => {}}
        />
      </Stack>
    </Card>
  );
};

const WithStableProps = () => {
  const [count, setCount] = useState(0);

  // То же самое React Compiler сделал бы сам: стабильные ссылки между рендерами
  const config = useMemo(() => ({ label: 'стабильный объект' }), []);
  const onAction = useCallback(() => {}, []);

  return (
    <Card title="Эмуляция React Compiler: ссылки стабильны">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            Count: {count}
          </Button>
        </Row>
        <Child title="memo-потомок" config={config} onAction={onAction} />
      </Stack>
    </Card>
  );
};

const ReactCompiler = () => (
  <div className="flex flex-col gap-4">
    <div className="grid grid-cols-2 gap-4">
      <WithoutStableProps />
      <WithStableProps />
    </div>
    <Text>
      React Compiler в этой сборке не подключён. Справа показано, как поведут себя значения, если
      компилятор сам мемоизирует их между рендерами: нажимайте Count — потомок слева вспыхивает,
      справа нет.
    </Text>
    <Text>
      Даже с компилятором useMemo и useCallback остаются полезны, когда нужна стабильная ссылка в
      массиве зависимостей useEffect или useLayoutEffect.
    </Text>
  </div>
);

export default ReactCompiler;
