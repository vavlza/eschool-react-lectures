import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import Button from '../../ui/Button';
import Card from '../../ui/Card';
import DemoBoundary from '../../ui/DemoBoundary';
import Row from '../../ui/Row';
import Stack from '../../ui/Stack';
import Text from '../../ui/Text';
import TypedValue from '../support/TypedValue';

type Theme = 'light' | 'dark';

// В значении контекста — и данные, и способ их изменить
type ThemeValue = {
  theme: Theme;
  toggle: () => void;
};

// Осмысленного значения по умолчанию нет: тема появляется только из Provider. Поэтому null,
// и он попадает в тип
const ThemeContext = createContext<ThemeValue | null>(null); // => Context<ThemeValue | null>

// Значение по умолчанию иногда подменяют, чтобы избавиться от null. TypeScript верит, что там
// ThemeValue, а вне Provider theme.theme окажется undefined. То же с null!
// Проверка в хуке честнее: ошибка видна сразу и с понятным текстом
const CarelessContext = createContext<ThemeValue>({} as ThemeValue); // => Context<ThemeValue>

// Без проверки значение контекста — ThemeValue | null
const useThemeRaw = () => useContext(ThemeContext); // => () => ThemeValue | null

// Поэтому чтение оборачивают в хук: он проверяет, что Provider есть, и возвращает уже ThemeValue.
// Ошибка получается понятной, а проверять null в каждом компоненте не нужно
const useTheme = () => {
  const value = useContext(ThemeContext);
  if (value === null) {
    throw new Error('useTheme должен вызываться внутри <ThemeContext>');
  }
  return value;
}; // => () => ThemeValue

// Промежуточный компонент о теме не знает: ни пропсов, ни контекста
const Layout = ({ children }: { children: ReactNode }) => (
  <div className="rounded-lg border border-dashed border-slate-300 p-3">
    <Text className="mb-2">Layout · тему не знает</Text>
    {children}
  </div>
);

const ThemeLabel = () => {
  const { theme, toggle } = useTheme();
  console.log('ThemeLabel: тема =', theme);

  return (
    <Row wrap>
      <Text>
        тема: <b>{theme}</b>
      </Text>
      <Button size="sm" onClick={toggle}>
        toggle()
      </Button>
    </Row>
  );
};

const ProviderDemo = () => {
  const [theme, setTheme] = useState<Theme>('light'); // => [Theme, Dispatch<SetStateAction<Theme>>]

  // value проверяется по типу контекста: отсутствующее поле или опечатка в теме не пройдут
  const value: ThemeValue = {
    theme,
    toggle: () => setTheme(theme === 'light' ? 'dark' : 'light'),
  }; // => ThemeValue

  return (
    <Card title="Provider и хук useTheme">
      <Stack>
        <ThemeContext value={value}>
          <Layout>
            <ThemeLabel />
          </Layout>
        </ThemeContext>
        <TypedValue name="value" typed="ThemeValue">
          {`{ theme: "${value.theme}", toggle: ƒ }`}
        </TypedValue>
      </Stack>
    </Card>
  );
};

// Вне Provider значение — то, что передано в createContext, то есть null
const RawReader = () => {
  const value = useThemeRaw(); // => ThemeValue | null
  // value.toggle()  // 'value' is possibly 'null'.

  return (
    <Text className="font-mono text-xs">
      useThemeRaw() → {value === null ? 'null' : value.theme}
    </Text>
  );
};

const CarelessReader = () => {
  const value = useContext(CarelessContext);
  console.log('CarelessContext вне Provider:', value);

  return (
    <Text className="font-mono text-xs">
      useContext(CarelessContext) → theme: {String(value.theme)}
    </Text>
  );
};

const HookReader = () => {
  const { theme } = useTheme();
  return <Text className="font-mono text-xs">useTheme() → {theme}</Text>;
};

const OutsideProviderDemo = () => {
  const [mode, setMode] = useState<'raw' | 'cast' | 'hook'>('raw');

  return (
    <Card title="Вне Provider">
      <Stack>
        <Row wrap>
          <Button
            size="sm"
            variant={mode === 'raw' ? 'primary' : 'secondary'}
            onClick={() => setMode('raw')}
          >
            useContext напрямую
          </Button>
          <Button
            size="sm"
            variant={mode === 'cast' ? 'primary' : 'secondary'}
            onClick={() => setMode('cast')}
          >
            с as в значении по умолчанию
          </Button>
          <Button
            size="sm"
            variant={mode === 'hook' ? 'primary' : 'secondary'}
            onClick={() => setMode('hook')}
          >
            через useTheme
          </Button>
        </Row>
        {/* Граница пересоздаётся при каждом переключении: ошибка от прошлого показа в ней не остаётся */}
        <DemoBoundary key={mode}>
          {mode === 'raw' && <RawReader />}
          {mode === 'cast' && <CarelessReader />}
          {mode === 'hook' && <HookReader />}
        </DemoBoundary>
      </Stack>
    </Card>
  );
};

const ContextTyping = () => (
  <Stack gap="gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        createContext и хук для чтения
      </h2>
      <ProviderDemo />
    </section>

    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Чтение без Provider
      </h2>
      <OutsideProviderDemo />
    </section>
  </Stack>
);

export default ContextTyping;
