import { memo, useDeferredValue, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const ROW_MS = 4;
const PRESET = 'esoft';
const TYPE_MS = 40; // пауза между «нажатиями» при автонаборе

const BRANDS = ['Esoft', 'Logitech', 'A4Tech', 'Microsoft'];
const SERIES = ['Pro', 'Lite', 'Air', 'Max'];
const NOUNS = [
  'Клавиатура',
  'Мышь',
  'Монитор',
  'Наушники',
  'Кабель',
  'Хаб',
  'Веб-камера',
  'Микрофон',
];

// 128 товаров: полный список рендерится ≈ 500 мс, чем короче запрос, тем он быстрее
const PRODUCTS = BRANDS.flatMap((brand) =>
  SERIES.flatMap((series) => NOUNS.map((noun) => `${brand} ${series} ${noun}`))
);

// Искусственная «тяжёлая» работа прямо в рендере: busy-wait держит главный поток.
const block = (ms) => {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // ничего не делаем — просто не отдаём поток
  }
};

// Счётчики опыта. Живут в ref и пишутся прямо в DOM: стейт здесь не нужен,
// иначе каждый замер вызывал бы ещё один рендер.
const createStats = () => {
  const values = { keystrokes: 0, renders: 0, maxLag: 0 };
  let node = null;
  // Первую отрисовку после монтирования и после «Очистить» не считаем:
  // интересуют только те, что вызваны нажатиями
  let skipNext = true;
  const sync = () => {
    node.textContent =
      `нажатий: ${values.keystrokes} · отрисовок списка: ${values.renders}` +
      ` · макс. задержка ввода: ${values.maxLag} мс`;
  };
  return {
    attach(element) {
      node = element;
      sync();
    },
    countKeystroke() {
      values.keystrokes += 1;
      skipNext = false;
    },
    countRender(query) {
      if (skipNext) {
        return;
      }
      values.renders += 1;
      sync();
      console.log('отрисовка списка:', JSON.stringify(query));
    },
    recordLag(ms) {
      values.maxLag = Math.max(values.maxLag, ms);
      sync();
    },
    reset() {
      Object.assign(values, { keystrokes: 0, renders: 0, maxLag: 0 });
      skipNext = true;
      sync();
    },
  };
};

// Автонабор: вставляет в поле текст по символу каждые TYPE_MS мс. Значение ставим через
// нативный сеттер и шлём input-событие — для React это неотличимо от печати пользователя.
const typeInto = (input, text) => {
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  let typed = 0;
  const id = setInterval(() => {
    typed += 1;
    setValue.call(input, text.slice(0, typed));
    input.dispatchEvent(new Event('input', { bubbles: true }));
    if (typed === text.length) {
      clearInterval(id);
    }
  }, TYPE_MS);
  return id;
};

const Item = ({ name }) => {
  block(ROW_MS);
  return <li className="rounded-md border border-slate-200 px-3 py-1.5 text-sm">{name}</li>;
};

// Медленный список. stats засчитывает только дошедшие до экрана отрисовки: у брошенного
// фонового рендера эффект не сработает.
const SlowList = memo(({ query, stats }) => {
  const items = PRODUCTS.filter((name) => name.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    stats.current.countRender(query);
  }, [query, stats]);

  return (
    <ul className="flex flex-col gap-1">
      {items.map((name) => (
        <Item key={name} name={name} />
      ))}
    </ul>
  );
});

// Плашка для карточек с отложенным значением: список показывает не то, что сейчас в поле
const StaleNote = ({ query }) => (
  <Text className="font-mono text-xs text-amber-700">
    список отстаёт: показывает {query ? `«${query}»` : 'весь список'}
  </Text>
);

// Поле поиска с кнопками, списком и строкой счётчиков. Считает нажатия и измеряет
// задержку ввода: сколько мс прошло от нажатия до показа буквы в поле.
const SearchField = ({ query, onChange, stats, list, stale = false, children }) => {
  const inputRef = useRef(null);
  const lineRef = useRef(null);
  const typedAt = useRef(0);
  const typingId = useRef(0);

  const handleChange = (event) => {
    stats.current.countKeystroke();
    typedAt.current = performance.now();
    onChange(event.target.value);
  };

  // Срабатывает, когда query дошёл до экрана
  useLayoutEffect(() => {
    stats.current.attach(lineRef.current);
    if (typedAt.current) {
      stats.current.recordLag(Math.round(performance.now() - typedAt.current));
    }
  }, [query, stats]);

  useEffect(() => () => clearInterval(typingId.current), []);

  const typePreset = () => {
    clearInterval(typingId.current);
    typingId.current = typeInto(inputRef.current, PRESET);
  };

  const reset = () => {
    clearInterval(typingId.current);
    typedAt.current = 0;
    stats.current.reset();
    onChange('');
  };

  return (
    <Stack>
      {children}
      <Row wrap>
        <input
          ref={inputRef}
          className="input min-w-0 flex-1"
          value={query}
          onChange={handleChange}
          placeholder="Поиск: esoft, pro, мышь…"
        />
        <Button size="sm" variant="secondary" onClick={typePreset}>
          Напечатать «{PRESET}»
        </Button>
        <Button size="sm" variant="secondary" onClick={reset}>
          Очистить
        </Button>
      </Row>
      <p ref={lineRef} className="font-mono text-xs text-slate-500" />
      <div className={stale ? 'opacity-50' : undefined}>
        <div className="h-64 overflow-auto rounded-xl border border-dashed border-slate-300 p-2">
          {list}
        </div>
      </div>
    </Stack>
  );
};

// Часть 1, слева: поле и список читают один стейт. Каждая буква — срочный апдейт:
// React обязан сразу показать и поле, и список целиком.
const DirectValue = () => {
  const [query, setQuery] = useState('');
  const stats = useRef(createStats());

  return (
    <Card title="Без useDeferredValue">
      <SearchField
        query={query}
        onChange={setQuery}
        stats={stats}
        list={<SlowList query={query} stats={stats} />}
      >
        <Text>
          Поле и список читают один стейт. Пока список рендерится, буква не появляется, а следующая
          нажатая ждёт.
        </Text>
      </SearchField>
    </Card>
  );
};

// Часть 1, справа: список читает отложенное значение.
const DeferredValue = () => {
  const [query, setQuery] = useState('');
  const stats = useRef(createStats());
  // Отстаёт от query, пока идёт фоновый рендер списка
  const deferredQuery = useDeferredValue(query);
  const isStale = deferredQuery !== query;

  return (
    <Card title="С useDeferredValue">
      <Stack>
        <SearchField
          query={query}
          onChange={setQuery}
          stats={stats}
          stale={isStale}
          list={<SlowList query={deferredQuery} stats={stats} />}
        >
          <Text>
            Поле обновляется сразу, а список — фоновым рендером. Если тем временем нажата новая
            буква, React бросает недоделанный рендер и начинает заново.
          </Text>
        </SearchField>
        {isStale && <StaleNote query={deferredQuery} />}
      </Stack>
    </Card>
  );
};

// Часть 2: компонент получает query пропсом и сам setState не вызывает. Открыть переход за
// родителя он не может, поэтому откладывает значение сам — внутри себя.
const SearchResults = memo(({ query, stats }) => {
  const deferredQuery = useDeferredValue(query);
  const isStale = deferredQuery !== query;

  return (
    <Stack>
      <div className={isStale ? 'opacity-50' : undefined}>
        <SlowList query={deferredQuery} stats={stats} />
      </div>
      {isStale && <StaleNote query={deferredQuery} />}
    </Stack>
  );
});

const DeferredProp = () => {
  const [query, setQuery] = useState('');
  const stats = useRef(createStats());

  return (
    <Card title="useDeferredValue внутри компонента с пропсом">
      <SearchField
        query={query}
        onChange={setQuery}
        stats={stats}
        list={<SearchResults query={query} stats={stats} />}
      >
        <Text>
          Переход открывает тот, кто вызывает setState. SearchResults получает query пропсом и не
          может обернуть чужой setQuery в startTransition — поэтому откладывает значение само.
          Результат тот же, что в правой карточке выше: поле мгновенно, список в фоне.
        </Text>
      </SearchField>
    </Card>
  );
};

const UseDeferredValue = () => (
  <div className="flex flex-col gap-8">
    <Text className="max-w-3xl">
      Нажмите «Напечатать «{PRESET}»» в обеих карточках или печатайте вручную. «Задержка ввода» —
      сколько миллисекунд прошло от нажатия до появления буквы в поле.
    </Text>
    <div className="grid gap-8 xl:grid-cols-2">
      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
          Поиск по списку
        </h2>
        <DirectValue />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
          Тот же список с отложенным значением
        </h2>
        <DeferredValue />
      </section>
    </div>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Значение приходит пропсом
      </h2>
      <DeferredProp />
    </section>
  </div>
);

export default UseDeferredValue;
