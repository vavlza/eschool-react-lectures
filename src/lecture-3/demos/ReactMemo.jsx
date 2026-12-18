import { createContext, memo, useCallback, useContext, useMemo, useState } from 'react';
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

// Часть 3: memo и useContext

const ThemeContext = createContext('light');

const ThemePropLeaf = ({ theme }) => (
  <FlashingCard code title="Leaf (проп theme)">
    <Text>тема: {theme}</Text>
  </FlashingCard>
);

const ThemePropLevel2 = memo(({ theme }) => (
  <FlashingCard code title="memo Level 2">
    <ThemePropLeaf theme={theme} />
  </FlashingCard>
));

const ThemePropLevel1 = memo(({ theme }) => (
  <FlashingCard code title="memo Level 1">
    <ThemePropLevel2 theme={theme} />
  </FlashingCard>
));

const ThemeContextLeaf = memo(() => {
  const theme = useContext(ThemeContext);

  return (
    <FlashingCard code title="memo Leaf (useContext)">
      <Text>тема: {theme}</Text>
    </FlashingCard>
  );
});

const ThemeContextLevel2 = memo(() => (
  <FlashingCard code title="memo Level 2">
    <ThemeContextLeaf />
  </FlashingCard>
));

const ThemeContextLevel1 = memo(() => (
  <FlashingCard code title="memo Level 1">
    <ThemeContextLevel2 />
  </FlashingCard>
));

const PropDrillingBreaksMemo = () => {
  const [theme, setTheme] = useState('light');

  return (
    <div className="flex flex-col gap-4">
      <Row wrap>
        <Button size="sm" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          Тема: {theme} → {theme === 'light' ? 'dark' : 'light'}
        </Button>
      </Row>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Prop drilling ломает memo
          </p>
          <ThemePropLevel1 theme={theme} />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            useContext не ломает memo промежуточных уровней
          </p>
          <ThemeContext value={theme}>
            <ThemeContextLevel1 />
          </ThemeContext>
        </div>
      </div>
      <Text>
        Слева theme идёт через пропсы: у memo-уровней меняется пропс, поэтому они перерисовываются
        вместе с Leaf. Справа промежуточные memo-компоненты о теме не знают и пропускают рендер, а
        перерисовывается только memo-Leaf, который читает контекст. memo не отменяет подписку на
        useContext.
      </Text>
    </div>
  );
};

const SettingsContext = createContext({ theme: 'light' });

const SettingsConsumer = memo(() => {
  const { theme } = useContext(SettingsContext);

  return (
    <FlashingCard code title="memo-потребитель">
      <Text>theme: {theme}</Text>
    </FlashingCard>
  );
});

const SettingsMiddle = memo(() => (
  <FlashingCard code title="memo-промежуточный">
    <SettingsConsumer />
  </FlashingCard>
));

const ContextValueColumn = ({ title, memoize }) => {
  const [count, setCount] = useState(0);
  const [theme] = useState('light');

  const stableValue = useMemo(() => ({ theme }), [theme]);
  const unstableValue = { theme };

  return (
    <Card title={title}>
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            Count: {count}
          </Button>
        </Row>
        <SettingsContext value={memoize ? stableValue : unstableValue}>
          <SettingsMiddle />
        </SettingsContext>
      </Stack>
    </Card>
  );
};

const UnstableContextValue = () => (
  <div className="flex flex-col gap-4">
    <div className="grid grid-cols-2 gap-4">
      <ContextValueColumn title="value — новый объект каждый рендер" />
      <ContextValueColumn title="value — useMemo" memoize />
    </div>
    <Text>
      Count не связан с темой, но слева value — новый объект на каждый рендер, поэтому контекст
      обновляет memo-потребителя. Справа useMemo возвращает ту же ссылку, пока theme не изменился, и
      потребитель перерисовку пропускает. Неаккуратное значение Provider ломает оптимизацию даже за
      memo-обёртками.
    </Text>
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
        memo + useContext: prop drilling ломает memo, а контекст — нет
      </h2>
      <PropDrillingBreaksMemo />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        memo + useContext: нестабильное value ломает оптимизацию
      </h2>
      <UnstableContextValue />
    </section>
  </div>
);

export default ReactMemo;
