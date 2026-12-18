import { createContext, memo, useContext, useMemo, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const ThemeContext = createContext('light');

const PropLeaf = ({ theme }) => (
  <FlashingCard code title="Leaf">
    <Text>тема: {theme}</Text>
  </FlashingCard>
);

const PropMiddle2 = memo(({ theme }) => (
  <FlashingCard code title="Level 2">
    <PropLeaf theme={theme} />
  </FlashingCard>
));

const PropMiddle1 = memo(({ theme }) => (
  <FlashingCard code title="Level 1">
    <PropMiddle2 theme={theme} />
  </FlashingCard>
));

const PropTree = ({ theme }) => (
  <FlashingCard title="Пропсы через каждый уровень">
    <PropMiddle1 theme={theme} />
  </FlashingCard>
);

const ContextLeaf = () => {
  const theme = useContext(ThemeContext);

  return (
    <FlashingCard code title="Leaf">
      <Text>тема: {theme}</Text>
    </FlashingCard>
  );
};

const ContextMiddle2 = memo(() => (
  <FlashingCard code title="Level 2">
    <ContextLeaf />
  </FlashingCard>
));

const ContextMiddle1 = memo(() => (
  <FlashingCard code title="Level 1">
    <ContextMiddle2 />
  </FlashingCard>
));

const ContextTree = memo(() => (
  <FlashingCard title="Только потребитель читает контекст">
    <ContextMiddle1 />
  </FlashingCard>
));

const PropDrillingVsContext = () => {
  const [theme, setTheme] = useState('light');

  return (
    <Card>
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
            Тема: {theme} → {theme === 'light' ? 'dark' : 'light'}
          </Button>
        </Row>
        <div className="grid grid-cols-2 gap-4">
          <PropTree theme={theme} />
          <ThemeContext value={theme}>
            <ContextTree />
          </ThemeContext>
        </div>
        <Text>
          Слева тема идёт через пропсы: меняется тема — перерисовываются все уровни. Справа
          промежуточные компоненты обёрнуты в memo и не знают о теме: при смене темы вспыхивает
          только Leaf, который читает useContext.
        </Text>
      </Stack>
    </Card>
  );
};

// Часть 2: стабильное значение контекста

const SettingsContext = createContext({ theme: 'light' });

const SettingsConsumer = () => {
  const { theme } = useContext(SettingsContext);

  return (
    <FlashingCard code title="Потребитель контекста">
      <Text>theme: {theme}</Text>
    </FlashingCard>
  );
};

const SettingsMiddle = memo(() => (
  <FlashingCard code title="Промежуточный (memo)">
    <SettingsConsumer />
  </FlashingCard>
));

const SettingsColumn = ({ title, memoize }) => {
  const [count, setCount] = useState(0);
  const theme = 'light';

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

const StableContextValue = () => (
  <div className="flex flex-col gap-4">
    <div className="grid grid-cols-2 gap-4">
      <SettingsColumn title="value — новый объект каждый рендер" />
      <SettingsColumn title="value — useMemo" memoize />
    </div>
    <Text>
      Count не связан с темой, но слева value — новый объект, поэтому потребитель контекста
      перерисовывается на каждый клик. Справа useMemo возвращает ту же ссылку, пока theme не
      изменился, и потребитель отдыхает.
    </Text>
  </div>
);

const UseContext = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Prop drilling и useContext
      </h2>
      <PropDrillingVsContext />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Стабильное значение контекста
      </h2>
      <StableContextValue />
    </section>
  </div>
);

export default UseContext;
