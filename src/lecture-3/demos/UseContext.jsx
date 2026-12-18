import { createContext, useContext, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

// Часть 1: prop drilling против useContext

const ThemeContext = createContext('light');

const PropLeaf = ({ theme }) => (
  <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
    <p className="mb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">Leaf</p>
    <Text>
      тема: <b>{theme}</b>
    </Text>
  </div>
);

const PropMiddle2 = ({ theme }) => (
  <div className="rounded-lg border border-dashed border-slate-300 p-3">
    <Text className="mb-2">Level 2 · принимает и пробрасывает theme</Text>
    <PropLeaf theme={theme} />
  </div>
);

const PropMiddle1 = ({ theme }) => (
  <div className="rounded-lg border border-dashed border-slate-300 p-3">
    <Text className="mb-2">Level 1 · принимает и пробрасывает theme</Text>
    <PropMiddle2 theme={theme} />
  </div>
);

const PropTree = ({ theme }) => (
  <div className="rounded-lg border border-dashed border-slate-300 p-3">
    <Text className="mb-2">Root · принимает и пробрасывает theme</Text>
    <PropMiddle1 theme={theme} />
  </div>
);

const ContextLeaf = () => {
  const theme = useContext(ThemeContext);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
      <p className="mb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">Leaf</p>
      <Text>
        тема: <b>{theme}</b>
      </Text>
    </div>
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
          Слева каждый промежуточный компонент обязан принять theme и передать её дальше, даже если
          сам её не показывает. Справа промежуточные уровни о теме не знают: её читает только Leaf
          через useContext. Без memo при смене темы рендерятся оба поддерева — оптимизацию через
          memo и useContext разберём в демо React.memo.
        </Text>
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
          createContext('ru') задаёт значение по умолчанию: компонент вне Provider получает 'ru'.
          Внутри Provider значение переопределяется. В React 19 Provider можно записать как
          &lt;LocaleContext value=...&gt;; Context.Provider ещё работает, но считается почти легаси.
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
