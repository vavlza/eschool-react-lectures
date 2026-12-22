import { memo, useEffect, useLayoutEffect, useRef, useState, useTransition } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const BAR_COUNT = 80;
const BAR_MS = 4; // 80 столбиков × 4 мс ≈ 320 мс на один рендер диаграммы
const TICK_MS = 100;

// Искусственная «тяжёлая» работа прямо в рендере: busy-wait держит главный поток.
const block = (ms) => {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // ничего не делаем — просто не отдаём поток
  }
};

// Один столбик диаграммы: пересчитывается из count и стоит BAR_MS.
const Bar = ({ count, index }) => {
  block(BAR_MS);
  const height = 4 + ((count * 31 + index * 17) % 94);
  return <div className="flex-1 rounded-t-sm bg-sky-300" style={{ height: `${height}%` }} />;
};

// Тяжёлая часть каунтера — 80 столбиков. memo: срочный апдейт карточки («Срочный + 1»)
// не должен перерисовывать диаграмму с прежним count.
const SlowCounter = memo(({ count }) => (
  <div className="flex h-24 items-end gap-px">
    {Array.from({ length: BAR_COUNT }, (_, index) => (
      <Bar key={index} count={count} index={index} />
    ))}
  </div>
));

// Часы главного потока: каждые TICK_MS мс дописывают точку прямо в DOM — без стейта,
// чтобы часы сами не вызывали рендер и не мешали фоновому. Пока поток занят синхронным
// рендером, интервал не срабатывает, и опоздавшая точка выходит красной.
const ThreadClock = () => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dot = document.createElement('span');
      const late = now - last > TICK_MS * 2;
      dot.className = `h-2.5 w-1.5 shrink-0 rounded-sm ${late ? 'bg-red-400' : 'bg-emerald-400'}`;
      el.append(dot);
      if (el.children.length > 60) {
        el.firstElementChild.remove();
      }
      last = now;
    }, TICK_MS);
    return () => clearInterval(id);
  }, []);

  return <div ref={ref} className="flex h-2.5 gap-0.5 overflow-hidden" />;
};

// Общая разметка обеих карточек: кнопки, цифра, диаграмма, часы и строка с замерами.
// onCount — изучаемый обработчик, footer — замеры своей карточки.
const CounterView = ({ count, pending = false, urgent, onCount, onUrgent, footer }) => (
  <Stack>
    <Row wrap>
      <Button size="sm" onClick={onCount}>
        count + 1
      </Button>
      <Button size="sm" variant="secondary" onClick={onUrgent}>
        Срочный + 1: {urgent}
      </Button>
    </Row>
    <Row gap="gap-3" className="min-h-10">
      <span className="text-4xl leading-none font-bold tabular-nums">{count}</span>
      {pending && (
        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-amber-700">
          isPending
        </span>
      )}
    </Row>
    <div className={pending ? 'opacity-40' : undefined}>
      <SlowCounter count={count} />
    </div>
    <ThreadClock />
    {footer}
  </Stack>
);

// Часть 1: обычный, срочный апдейт. React рендерит карточку синхронно, вместе со всеми
// столбиками: пока рендер идёт, на экране не меняется ничего — ни цифра, ни кнопки.
const SyncCounter = () => {
  const [count, setCount] = useState(0);
  const [urgent, setUrgent] = useState(0);
  const clickedAt = useRef(0);
  const shownAfter = useRef(null);

  const increment = () => {
    clickedAt.current = performance.now();
    setCount((value) => value + 1);
  };

  // Замер пишем в DOM напрямую: через стейт он вызвал бы ещё один рендер
  useLayoutEffect(() => {
    if (clickedAt.current) {
      shownAfter.current.textContent = Math.round(performance.now() - clickedAt.current);
    }
  }, [count]);

  return (
    <Card title="Без useTransition">
      <CounterView
        count={count}
        urgent={urgent}
        onCount={increment}
        onUrgent={() => setUrgent((value) => value + 1)}
        footer={
          <Text>
            Цифра появилась через <b ref={shownAfter}>—</b> мс после клика
          </Text>
        }
      />
      <Text className="mt-3">
        Клик по «count + 1» — срочный апдейт: React рендерит карточку синхронно, вместе со всеми 80
        столбиками (≈320 мс). Всё это время не меняется ни цифра, ни кнопки. Нажмите «count + 1» и
        сразу несколько раз «Срочный + 1»: срочный счётчик ответит только после паузы.
      </Text>
    </Card>
  );
};

// Часть 2: тот же апдейт внутри startTransition. Сначала React синхронно показывает
// isPending и возвращает поток, а столбики рендерит в фоне, уступая поток между ними.
const TransitionCounter = () => {
  const [pending, startTransition] = useTransition();
  const [count, setCount] = useState(0);
  const [urgent, setUrgent] = useState(0);
  const clickedAt = useRef(0);
  const pendingAfter = useRef(null);
  const shownAfter = useRef(null);

  const increment = () => {
    clickedAt.current = performance.now();
    startTransition(() => setCount((value) => value + 1));
  };

  useLayoutEffect(() => {
    if (pending) {
      pendingAfter.current.textContent = Math.round(performance.now() - clickedAt.current);
    }
  }, [pending]);

  useLayoutEffect(() => {
    if (clickedAt.current) {
      shownAfter.current.textContent = Math.round(performance.now() - clickedAt.current);
    }
  }, [count]);

  return (
    <Card title="С useTransition">
      <CounterView
        count={count}
        pending={pending}
        urgent={urgent}
        onCount={increment}
        onUrgent={() => setUrgent((value) => value + 1)}
        footer={
          <Text>
            isPending показался через <b ref={pendingAfter}>—</b> мс, цифра — через{' '}
            <b ref={shownAfter}>—</b> мс
          </Text>
        }
      />
      <Text className="mt-3">
        Тот же setCount, но внутри startTransition. Сразу после клика React показывает isPending и
        возвращает поток, а столбики рендерит в фоне. «Срочный + 1» отвечает, пока рендер идёт. Сам
        рендер не стал быстрее: цифра появится через те же ≈320 мс. А если по дороге нажать «Срочный
        + 1», React бросит недоделанный рендер, покажет срочное и начнёт переход заново — с момента
        последнего срочного клика снова ≈320 мс.
      </Text>
    </Card>
  );
};

const UseTransition = () => (
  <div className="flex flex-col gap-8">
    <div className="grid gap-8 xl:grid-cols-2">
      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
          Медленный апдейт каунтера
        </h2>
        <SyncCounter />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
          Тот же апдейт внутри startTransition
        </h2>
        <TransitionCounter />
      </section>
    </div>
    <Text className="max-w-3xl">
      Точки под диаграммой — часы главного потока: каждые 100 мс добавляется одна. Зелёная — тик
      вовремя, красная — поток был занят рендером, и тик опоздал. Поток один на всю страницу: пока
      слева идёт синхронный рендер, стоят часы в обеих карточках.
    </Text>
  </div>
);

export default UseTransition;
