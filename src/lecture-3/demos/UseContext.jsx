import { createContext, useContext, useState } from 'react';
import Button from '../../ui/Button.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';
import Card from '../../ui/Card';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

// Часть 1: prop drilling против useContext

const ThemeContext = createContext('light');

const PropLeaf = ({ theme }) => (
  <FlashingCard code title="Leaf (prop theme)">
    <Text>
      тема: <b>{theme}</b>
    </Text>
  </FlashingCard>
);

const PropMiddle2 = ({ theme }) => (
  <FlashingCard code title="Level 2 · принимает и пробрасывает theme">
    <PropLeaf theme={theme} />
  </FlashingCard>
);

const PropMiddle1 = ({ theme }) => (
  <FlashingCard code title="Level 1 · принимает и пробрасывает theme">
    <PropMiddle2 theme={theme} />
  </FlashingCard>
);

const PropTree = ({ theme }) => (
  <FlashingCard code title="Root · принимает и пробрасывает theme">
    <PropMiddle1 theme={theme} />
  </FlashingCard>
);

const ContextLeaf = () => {
  const theme = useContext(ThemeContext);

  return (
    <FlashingCard>
      <p className="mb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">Leaf</p>
      <Text>
        тема: <b>{theme}</b>
      </Text>
    </FlashingCard>
  );
};

const ContextMiddle2 = () => (
  <div className="rounded-lg border border-dashed border-slate-300 p-3">
    <Text className="mb-2">Level 2 · theme не знает</Text>
    <ContextLeaf />
  </div>
);

const ContextMiddle1 = () => (
  <div className="rounded-lg border border-dashed border-slate-300 p-3">
    <Text className="mb-2">Level 1 · theme не знает</Text>
    <ContextMiddle2 />
  </div>
);

const ContextTree = () => (
  <div className="rounded-lg border border-dashed border-slate-300 p-3">
    <Text className="mb-2">Root · theme не знает</Text>
    <ContextMiddle1 />
  </div>
);

const AppearanceContext = createContext({ name: 'Анна', role: 'дизайнер' });

const PropAppearanceLeaf = ({ appearance }) => (
  <FlashingCard code title="Leaf (prop user)">
    <Text>
      имя: <b>{appearance.name}</b>
    </Text>
    <Text>
      роль: <b>{appearance.role}</b>
    </Text>
  </FlashingCard>
);

const PropAppearanceMiddle2 = ({ appearance }) => (
  <FlashingCard code title="Level 2 · передаёт user">
    <PropAppearanceLeaf appearance={appearance} />
  </FlashingCard>
);

const PropAppearanceMiddle1 = ({ appearance }) => (
  <FlashingCard code title="Level 1 · передаёт user">
    <PropAppearanceMiddle2 appearance={appearance} />
  </FlashingCard>
);

const PropAppearanceTree = ({ appearance }) => (
  <FlashingCard code title="Root · передаёт user">
    <PropAppearanceMiddle1 appearance={appearance} />
  </FlashingCard>
);

const ContextAppearanceLeaf = () => {
  const appearance = useContext(AppearanceContext);

  return (
    <FlashingCard code title="Leaf (useContext)">
      <Text>
        имя: <b>{appearance.name}</b>
      </Text>
      <Text>
        роль: <b>{appearance.role}</b>
      </Text>
    </FlashingCard>
  );
};

const ContextAppearanceMiddle2 = () => (
  <FlashingCard code title="Level 2 · не знает user">
    <ContextAppearanceLeaf />
  </FlashingCard>
);

const ContextAppearanceMiddle1 = () => (
  <FlashingCard code title="Level 1 · не знает user">
    <ContextAppearanceMiddle2 />
  </FlashingCard>
);

const ContextAppearanceTree = () => (
  <FlashingCard code title="Root · не знает user">
    <ContextAppearanceMiddle1 />
  </FlashingCard>
);

const ObjectAppearanceExample = () => {
  const [user, setUser] = useState({ name: 'Анна', role: 'дизайнер' });

  const toggleUser = () => {
    setUser((value) =>
      value.name === 'Анна'
        ? { name: 'Иван', role: 'разработчик' }
        : { name: 'Анна', role: 'дизайнер' }
    );
  };

  return (
    <Stack>
      <Row wrap>
        <Button size="sm" onClick={toggleUser}>
          Сменить пользователя: {user.name}
        </Button>
      </Row>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Prop drilling: объект user через каждый уровень
          </p>
          <PropAppearanceTree appearance={user} />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            useContext: Leaf читает объект user
          </p>
          <AppearanceContext value={user}>
            <ContextAppearanceTree />
          </AppearanceContext>
        </div>
      </div>
    </Stack>
  );
};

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
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Prop drilling: theme через каждый уровень
            </p>
            <PropTree theme={theme} />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              useContext: theme читает только Leaf
            </p>
            <ThemeContext value={theme}>
              <ContextTree />
            </ThemeContext>
          </div>
        </div>
        <Text>
          Промежуточные компоненты слева принимают theme и передают её дальше, хотя сами не
          используют. Справа тему читает только Leaf через useContext. Без memo смена темы рендерит
          оба поддерева; оптимизацию разберём в демо React.memo.
        </Text>
        <ObjectAppearanceExample />
      </Stack>
    </Card>
  );
};

// Часть 2: значение по умолчанию и Provider

const LocaleContext = createContext('ru');

const LocaleLabel = ({ title }) => {
  const locale = useContext(LocaleContext);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
      <p className="mb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">{title}</p>
      <Text>
        locale: <b>{locale}</b>
      </Text>
    </div>
  );
};

const DefaultAndProvider = () => {
  const [locale, setLocale] = useState('en');

  return (
    <Card>
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setLocale(locale === 'en' ? 'de' : 'en')}>
            Provider value: {locale} → {locale === 'en' ? 'de' : 'en'}
          </Button>
        </Row>
        <div className="grid grid-cols-2 gap-4">
          <LocaleLabel title="Компонент вне Provider" />
          <LocaleContext value={locale}>
            <LocaleLabel title="Компонент внутри Provider" />
          </LocaleContext>
        </div>
        <Text>
          createContext('ru') задаёт значение по умолчанию: компонент вне Provider получает 'ru',
          внутри Provider получает заданное значение. В React 19 Provider можно записать как
          &lt;LocaleContext value=...&gt;. Вариант Context.Provider тоже работает, но считается
          устаревающим.
        </Text>
      </Stack>
    </Card>
  );
};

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
        Значение по умолчанию и Provider
      </h2>
      <DefaultAndProvider />
    </section>
  </div>
);

export default UseContext;
