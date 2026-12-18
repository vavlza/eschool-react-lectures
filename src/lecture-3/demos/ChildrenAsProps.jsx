import { memo, useCallback, useMemo, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const Child = ({ title, text }) => (
  <FlashingCard code title={title}>
    <Text>{text}</Text>
  </FlashingCard>
);

// Часть 1: children как обычный проп

const Wrapper = ({ children }) => (
  <div className="rounded-lg border border-dashed border-slate-300 p-3">{children}</div>
);

const ChildrenIsProp = () => (
  <div className="grid grid-cols-2 gap-4">
    <Card title="JSX между тегами">
      <Wrapper>
        <Child title="children" text="То, что записано между тегами, приходит в props.children" />
      </Wrapper>
    </Card>
    <Card title="Явно через проп children">
      <Wrapper children={<Child title="children" text="То же самое, но явно через проп" />} />
    </Card>
  </div>
);

const ElementObject = () => {
  const [show, setShow] = useState(false);
  const element = <Child title="React-элемент" text="Описание, а не отрендеренный компонент" />;

  console.log('React-элемент:', element);

  return (
    <Card title="Элемент: объект, а не рендер">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setShow(!show)}>
            {show ? 'Убрать элемент из дерева' : 'Вернуть элемент в дерево'}
          </Button>
        </Row>
        {show ? (
          element
        ) : (
          <Text>
            Элемент создан в переменной, но не возвращён из рендера, поэтому Child не рендерится.
          </Text>
        )}
        <Text>В консоли element показан как объект с полями type, key и props.</Text>
      </Stack>
    </Card>
  );
};

// Часть 2: children как пропс спасает от лишнего рендера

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

const BasicChildrenPattern = () => (
  <div className="grid grid-cols-2 gap-4">
    <InlineOwner />
    <ChildrenOwner>
      <Child
        title="Потомок без memo через children"
        text="Ссылка на элемент стабильна, поэтому рендер пропущен"
      />
    </ChildrenOwner>
  </div>
);

// Часть 3: вложенные компоненты и элементы

const CounterCard = ({ title, children }) => {
  const [count, setCount] = useState(0);

  return (
    <FlashingCard title={title}>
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

const NestedJsx = () => (
  <CounterCard title="Nesting: уровень 0">
    <CounterCard title="Nesting: уровень 1">
      <CounterCard title="Nesting: уровень 2" />
    </CounterCard>
  </CounterCard>
);

const NestedElements = () => {
  const deepElement = <CounterCard title="Переменные: уровень 2" />;
  const childElement = <CounterCard title="Переменные: уровень 1">{deepElement}</CounterCard>;

  console.log('childElement:', childElement);
  console.log('deepElement:', deepElement);

  return <CounterCard title="Переменные: уровень 0">{childElement}</CounterCard>;
};

const DeepNesting = () => (
  <Stack>
    <div className="grid grid-cols-2 gap-4">
      <NestedJsx />
      <NestedElements />
    </div>
    <Text>
      Уровни вложены друг в друга. Клик по счётчику уровня 0 рендерит только его: элементы уровней 1
      и 2 созданы выше и сохраняют те же ссылки.
    </Text>
  </Stack>
);

// Часть 4: стейт выше дерева пересоздаёт children

const StateAbove = () => {
  const [count, setCount] = useState(0);

  return (
    <Card title="Стейт выше дерева пересоздаёт children">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            Перерисовать всё: {count}
          </Button>
        </Row>
        <CounterCard title="Уровень 0">
          <CounterCard title="Уровень 1">
            <CounterCard title="Уровень 2" />
          </CounterCard>
        </CounterCard>
        <Text>
          Здесь состояние хранится в компоненте, который сам создаёт дерево. При каждом обновлении
          он пересоздаёт все элементы, поэтому вспыхивают три карточки. Паттерн children помогает,
          когда состояние остаётся у компонента, получающего children сверху.
        </Text>
      </Stack>
    </Card>
  );
};

// Часть 5: render-функция и элемент из useMemo

const RenderFnCard = ({ title, renderContent }) => {
  const [count, setCount] = useState(0);

  return (
    <FlashingCard title={title}>
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            Count: {count}
          </Button>
        </Row>
        {renderContent()}
      </Stack>
    </FlashingCard>
  );
};

const RenderFunctionDemo = () => {
  const renderChild = useCallback(
    () => (
      <Child
        title="Потомок из render-функции"
        text="Функция стабильна, но каждый её вызов создаёт новый элемент"
      />
    ),
    []
  );

  return <RenderFnCard title="render-функция (useCallback)" renderContent={renderChild} />;
};

const MemoElementDemo = () => {
  const [count, setCount] = useState(0);
  const child = useMemo(
    () => (
      <Child title="Элемент из useMemo" text="Ссылка на элемент стабильна, потомок не рендерится" />
    ),
    []
  );

  return (
    <FlashingCard title="useMemo для элемента">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            Count: {count}
          </Button>
        </Row>
        {child}
      </Stack>
    </FlashingCard>
  );
};

const RenderFunctionVsMemoElement = () => (
  <Stack>
    <div className="grid grid-cols-2 gap-4">
      <RenderFunctionDemo />
      <MemoElementDemo />
    </div>
    <Text>
      Слева useCallback сохраняет render-функцию, но каждый её вызов создаёт новый элемент, поэтому
      потомок вспыхивает. Справа useMemo сохраняет сам элемент, и потомок пропускает рендер.
    </Text>
  </Stack>
);

// Часть 6: memo на обёртке и memo на потомке

const MovingMemo = memo(({ children }) => (
  <FlashingCard title="memo-обёртка с children">{children}</FlashingCard>
));

const MemoOnWrapper = () => {
  const [count, setCount] = useState(0);

  return (
    <Stack>
      <Row wrap>
        <Button size="sm" onClick={() => setCount(count + 1)}>
          Count: {count}
        </Button>
      </Row>
      <MovingMemo>
        <Child
          title="Потомок внутри memo-обёртки"
          text="memo-обёртка не спасает: при каждом рендере создаётся новый children"
        />
      </MovingMemo>
    </Stack>
  );
};

const MovingPlain = ({ children }) => (
  <FlashingCard title="Обычная обёртка с children">{children}</FlashingCard>
);

const MemoChild = memo(Child);

const MemoOnChild = () => {
  const [count, setCount] = useState(0);

  return (
    <Stack>
      <Row wrap>
        <Button size="sm" onClick={() => setCount(count + 1)}>
          Count: {count}
        </Button>
      </Row>
      <MovingPlain>
        <MemoChild
          title="memo-потомок внутри обычной обёртки"
          text="memo на потомке работает: пропсы не менялись"
        />
      </MovingPlain>
    </Stack>
  );
};

const MemoAndChildren = () => (
  <Stack>
    <div className="grid grid-cols-2 gap-4">
      <Card title="memo на обёртке">
        <MemoOnWrapper />
      </Card>
      <Card title="memo на потомке">
        <MemoOnChild />
      </Card>
    </div>
    <Text>
      Слева новый children не даёт memo пропустить рендер обёртки и потомка. Справа обёртка
      рендерится, но memo-потомок получает прежние пропсы и пропускает рендер. Мемоизируйте
      компонент с неизменными пропсами.
    </Text>
  </Stack>
);

const ChildrenAsProps = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        children: это обычный проп
      </h2>
      <ChildrenIsProp />
      <ElementObject />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        children как пропс: стейт родителя не трогает потомка
      </h2>
      <BasicChildrenPattern />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Вложенные компоненты и элементы
      </h2>
      <DeepNesting />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Стейт выше дерева пересоздаёт children
      </h2>
      <StateAbove />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Render-функция и элемент из useMemo
      </h2>
      <RenderFunctionVsMemoElement />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        memo на обёртке и memo на потомке
      </h2>
      <MemoAndChildren />
    </section>
  </div>
);

export default ChildrenAsProps;
