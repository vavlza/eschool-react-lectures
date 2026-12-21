import { memo, useLayoutEffect, useRef, useState, useTransition } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const CELL_COUNT = 100;
const CELL_MS = 3; // 100 ячеек × 3 мс ≈ 300 мс на один рендер сетки
const LOG_ROWS = 5;

const SHADES = ['bg-sky-200', 'bg-sky-300', 'bg-sky-400', 'bg-sky-500'];

// Искусственная «тяжёлая» работа прямо в рендере: busy-wait держит главный поток.
const block = (ms) => {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // ничего не делаем — просто не отдаём поток
  }
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const Cell = ({ seed, index }) => {
  block(CELL_MS);
  return <div className={`h-5 rounded-sm ${SHADES[(seed * 7 + index * 13) % SHADES.length]}`} />;
};

// Тяжёлая часть стенда. memo: срочные коммиты (isPending, «Срочный + 1») её не перерисовывают
const SlowGrid = memo(({ seed }) => (
  <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1">
    {Array.from({ length: CELL_COUNT }, (_, index) => (
      <Cell key={index} seed={seed} index={index} />
    ))}
  </div>
));

// Стенд для опыта. «Запустить» вызывает run, а после каждого коммита карточки в журнал
// добавляется строка: что видно на экране и через сколько мс после клика. Журнал пишется
// в DOM напрямую — через стейт запись вызвала бы ещё один рендер и сама попала бы в журнал.
// urgentAfter: показать кнопку, которая запускает опыт и сама нажимает «Срочный + 1» через N мс.
const Lab = ({ title, run, pending, values, seed, urgentAfter, children }) => {
  const [urgent, setUrgent] = useState(0);
  const startedAt = useRef(0);
  const logRef = useRef(null);
  const mounted = useRef(false);
  const urgentButtonRef = useRef(null);
  const isPending = pending.some(([, value]) => value);

  const start = () => {
    startedAt.current = performance.now();
    run();
  };

  // Нажимаем настоящую кнопку: клик, как у пользователя, — срочное событие.
  // setUrgent прямо из setTimeout получил бы обычный приоритет и не прерывал бы переход
  const startWithUrgent = () => {
    start();
    setTimeout(() => urgentButtonRef.current.click(), urgentAfter);
  };

  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const ms = startedAt.current ? `${Math.round(performance.now() - startedAt.current)} мс` : '—';
    const pendingText = pending.map(([, value]) => String(value).padEnd(6)).join('');
    const valuesText = values
      .map(([label, value]) => `${label} ${String(value).padEnd(4)}`)
      .join('');
    const row = document.createElement('p');
    row.textContent = `${ms.padEnd(7)}isPending ${pendingText}${valuesText}срочный ${urgent}`;
    logRef.current.append(row);
    if (logRef.current.children.length > LOG_ROWS) {
      logRef.current.firstElementChild.remove();
    }
  });

  return (
    <Card title={title}>
      <Stack>
        {children}
        <Row wrap>
          <Button size="sm" onClick={start}>
            Запустить
          </Button>
          {urgentAfter && (
            <Button size="sm" onClick={startWithUrgent}>
              Запустить, а через {urgentAfter} мс — «Срочный + 1»
            </Button>
          )}
          <Button
            size="sm"
            variant="secondary"
            ref={urgentButtonRef}
            onClick={() => setUrgent((value) => value + 1)}
          >
            Срочный + 1: {urgent}
          </Button>
        </Row>
        <Row wrap gap="gap-2">
          {pending.map(([label, value]) => (
            <span
              key={label}
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                value ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {label}: {String(value)}
            </span>
          ))}
        </Row>
        <Row wrap gap="gap-5">
          {values.map(([label, value]) => (
            <span key={label} className="text-sm text-slate-500">
              {label} <b className="text-lg text-slate-800 tabular-nums">{value}</b>
            </span>
          ))}
        </Row>
        <div className={isPending ? 'opacity-40' : undefined}>
          <SlowGrid seed={seed} />
        </div>
        <Text>Журнал коммитов:</Text>
        <div
          ref={logRef}
          className="min-h-32 rounded-lg bg-slate-900 p-3 font-mono text-xs leading-5 whitespace-pre text-white"
        />
      </Stack>
    </Card>
  );
};

// Часть 1: startTransition внутри startTransition.
// Всё, что вызывается между скобками внешнего startTransition, уже относится к переходу.
// Вложенный вызов ничего не добавляет: три апдейта — один переход и один коммит,
// а isPending обоих хуков гаснет в этом же коммите.
const NestedScope = () => {
  const [pendingOuter, startOuter] = useTransition();
  const [pendingInner, startInner] = useTransition();
  const [outer, setOuter] = useState(0);
  const [inner, setInner] = useState(0);
  const [plain, setPlain] = useState(0);

  const run = () => {
    startOuter(() => {
      setOuter((value) => value + 1);
      startInner(() => setInner((value) => value + 1)); // вложенный переход
      setPlain((value) => value + 1); // без своего startTransition — всё равно в переходе
    });
  };

  return (
    <Lab
      title="Переход внутри перехода"
      run={run}
      pending={[
        ['внешний', pendingOuter],
        ['внутренний', pendingInner],
      ]}
      values={[
        ['outer', outer],
        ['inner', inner],
        ['plain', plain],
      ]}
      seed={outer + inner + plain}
    >
      <Text>
        Нажмите «Запустить». Первый коммит — срочный: оба isPending true, значения прежние. Второй —
        сам переход: все три значения меняются разом и оба isPending гаснут.
      </Text>
    </Lab>
  );
};

// Часть 2, слева: «срочный» setFast вызван внутри перехода — и стал переходом.
const FastInside = () => {
  const [pending, startTransition] = useTransition();
  const [fast, setFast] = useState(0);
  const [slow, setSlow] = useState(0);

  const run = () => {
    startTransition(() => {
      setSlow((value) => value + 1);
      setFast((value) => value + 1); // хотели срочно — получилось в переходе
    });
  };

  return (
    <Lab
      title="setFast внутри startTransition"
      run={run}
      pending={[['isPending', pending]]}
      values={[
        ['fast', fast],
        ['slow', slow],
      ]}
      seed={slow}
    >
      <Text>
        Приоритет выдаётся всем апдейтам между скобками, даже без своего startTransition. Во втором
        коммите fast меняется вместе с slow.
      </Text>
    </Lab>
  );
};

// Часть 2, справа: срочный апдейт вынесли за скобки.
const FastOutside = () => {
  const [pending, startTransition] = useTransition();
  const [fast, setFast] = useState(0);
  const [slow, setSlow] = useState(0);

  const run = () => {
    setFast((value) => value + 1); // срочный: попадает в первый коммит
    startTransition(() => setSlow((value) => value + 1));
  };

  return (
    <Lab
      title="setFast снаружи"
      run={run}
      pending={[['isPending', pending]]}
      values={[
        ['fast', fast],
        ['slow', slow],
      ]}
      seed={slow}
    >
      <Text>
        Тот же код, но setFast вызван до startTransition. В первом коммите fast уже новый, slow
        догоняет во втором.
      </Text>
    </Lab>
  );
};

// Часть 3, слева: после await область перехода закрыта — setSlow уже не переход.
const AfterAwaitPlain = () => {
  const [pending, startTransition] = useTransition();
  const [slow, setSlow] = useState(0);

  const run = () => {
    startTransition(async () => {
      await wait(300); // например, запрос к серверу
      setSlow((value) => value + 1); // после await — уже не переход
    });
  };

  return (
    <Lab
      title="setSlow после await"
      run={run}
      urgentAfter={400}
      pending={[['isPending', pending]]}
      values={[['slow', slow]]}
      seed={slow}
    >
      <Text>
        После await область перехода уже закрыта: setSlow выполняется как обычный апдейт —
        синхронно, занимая поток, пока сетка не готова. Нажмите «Запустить, а через 400 мс — Срочный
        + 1»: сетка начнёт рендериться через 300 мс, и клик обработается только после неё. В журнале
        slow меняется раньше, чем гаснет isPending.
      </Text>
    </Lab>
  );
};

// Часть 3, справа: после await переход открывают заново — вложенным startTransition.
const AfterAwaitNested = () => {
  const [pending, startTransition] = useTransition();
  const [slow, setSlow] = useState(0);

  const run = () => {
    startTransition(async () => {
      await wait(300);
      startTransition(() => setSlow((value) => value + 1)); // снова переход
    });
  };

  return (
    <Lab
      title="startTransition после await"
      run={run}
      urgentAfter={400}
      pending={[['isPending', pending]]}
      values={[['slow', slow]]}
      seed={slow}
    >
      <Text>
        Тот же сценарий, но setSlow после await обёрнут в startTransition ещё раз. Сетка рендерится
        в фоне: срочный клик через 400 мс проходит сразу, перезапускает переход, и тот завершается
        ещё одним коммитом. Сравните журнал с левой карточкой.
      </Text>
    </Lab>
  );
};

const NestedTransitions = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Переход внутри перехода
      </h2>
      <NestedScope />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Срочный апдейт внутри перехода
      </h2>
      <div className="grid gap-4 xl:grid-cols-2">
        <FastInside />
        <FastOutside />
      </div>
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        После await переход надо открыть заново
      </h2>
      <div className="grid gap-4 xl:grid-cols-2">
        <AfterAwaitPlain />
        <AfterAwaitNested />
      </div>
    </section>
  </div>
);

export default NestedTransitions;
