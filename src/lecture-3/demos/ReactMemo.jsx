import { memo, useCallback, useMemo, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const Child = ({ title, text, badge, onClick }) => (
  <FlashingCard code title={title}>
    <Stack gap="gap-1">
      <Text>{text}</Text>
      {badge && <Text className="text-xs">badge: {badge.text}</Text>}
      {onClick && (
        <Button size="sm" variant="secondary" onClick={onClick}>
          Действие
        </Button>
      )}
    </Stack>
  </FlashingCard>
);

const MemoChild = memo(Child);

const MemoProps = () => {
  const [count, setCount] = useState(0);
  const stableObject = useMemo(() => ({ text: 'объект из useMemo' }), []);
  const stableCallback = useCallback(() => {}, []);
  const unstableObject = { text: 'новый объект при каждом рендере' };
  const unstableCallback = () => {};

  return (
    <FlashingCard title="Родитель">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            Перерисовать родителя: {count}
          </Button>
        </Row>
        <div className="grid grid-cols-2 gap-3">
          <Child title="Без memo" text="Перерисовывается всегда" />
          <MemoChild title="memo, без пропсов" text="Пропсы не менялись — рендер пропущен" />
          <MemoChild title="memo, примитив" text={`count = ${count}`} />
          <MemoChild
            title="memo, нестабильный объект"
            text="Объект создан в рендере"
            badge={unstableObject}
          />
          <MemoChild
            title="memo, стабильный объект"
            text="Объект из useMemo"
            badge={stableObject}
          />
          <MemoChild
            title="memo, нестабильная функция"
            text="Колбэк создан в рендере"
            onClick={unstableCallback}
          />
          <MemoChild title="memo, useCallback" text="Стабильный колбэк" onClick={stableCallback} />
        </div>
        <Text>
          memo сравнивает пропсы поверхностно через Object.is. Примитив count меняется — потомок
          рендерится. Новый объект или функция из рендера — тоже «изменилось», хотя содержимое то
          же. useMemo и useCallback возвращают стабильные ссылки, и потомок перерисовку пропускает.
        </Text>
      </Stack>
    </FlashingCard>
  );
};

const AlwaysSameChild = memo(Child, () => true);

const BadComparator = () => {
  const [count, setCount] = useState(0);

  return (
    <FlashingCard title="Компаратор всегда возвращает true">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            Count: {count}
          </Button>
        </Row>
        <AlwaysSameChild title="memo(Child, () => true)" text={`count = ${count}`} />
        <Text>
          Счётчик в родителе растёт, а потомок показывает начальное значение: компаратор всегда
          считает пропсы равными. Так делать не стоит.
        </Text>
      </Stack>
    </FlashingCard>
  );
};

const InlineOwner = () => {
  const [count, setCount] = useState(0);

  return (
    <FlashingCard title="Потомок внутри рендера родителя">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            Count: {count}
          </Button>
        </Row>
        <Child title="Потомок без memo" text="Перерисовывается вместе с родителем" />
      </Stack>
    </FlashingCard>
  );
};

// Элемент children создан выше. Когда меняется стейт внутри ChildrenOwner,
// ссылка на children остаётся прежней, и React пропускает рендер потомка
const ChildrenOwner = ({ children }) => {
  const [count, setCount] = useState(0);

  return (
    <FlashingCard title="children пришли сверху">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            Count: {count}
          </Button>
        </Row>
        {children}
      </Stack>
    </FlashingCard>
  );
};

const ChildrenAsProps = () => (
  <div className="grid grid-cols-2 gap-4">
    <InlineOwner />
    <ChildrenOwner>
      <Child
        title="Потомок без memo через children"
        text="Ссылка на элемент не меняется — рендер пропущен"
      />
    </ChildrenOwner>
  </div>
);

const ReactMemo = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        React.memo и поверхностное сравнение
      </h2>
      <MemoProps />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">Компаратор</h2>
      <BadComparator />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Альтернатива memo: children как пропс
      </h2>
      <ChildrenAsProps />
    </section>
  </div>
);

export default ReactMemo;
