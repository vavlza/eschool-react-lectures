import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import DemoBoundary from '../../ui/DemoBoundary.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

// Кнопка, которая после клика выбрасывает ошибку уже в рендере:
// setState запускает ререндер, и на следующем рендере Boom падает.
const Boom = ({ label }) => {
  const [armed, setArmed] = useState(false);

  if (armed) {
    throw new Error('Бум: ошибка выброшена при рендере');
  }

  return (
    <Button size="sm" onClick={() => setArmed(true)}>
      {label}
    </Button>
  );
};

// Компонент, который бросает ошибку сразу при рендере — для локального кейса,
// где родителя уже взвёл armed кликом по кнопке выше.
const ThrowInRender = () => {
  throw new Error('Бум: ошибка выброшена при рендере');
};

// Часть 1a: без локального boundary ошибку ловит общий DemoBoundary из App.jsx —
// он оборачивает всё демо целиком, поэтому падает вся страница демо.
const GlobalBoundaryCase = () => {
  const [show, setShow] = useState(true);

  return (
    <Card title="Без локального boundary — ловит только общий из App">
      <Stack>
        <Text>
          Нажмите кнопку: ошибка при рендере пробросится мимо этой карточки наверх, и общий
          DemoBoundary заменит всё демо целиком на красную плашку со стеком.
        </Text>
        {show ? (
          <Row wrap>
            <Boom label="Сломать рендер (без локального boundary)" />
          </Row>
        ) : (
          <Text>Демо снова цело — нажмите кнопку выше, чтобы вернуть кнопку.</Text>
        )}
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShow((value) => !value)}
        >
          {show ? 'Скрыть кнопку' : 'Показать кнопку снова'}
        </Button>
      </Stack>
    </Card>
  );
};

// Часть 1b: тот же Boom, но обёрнут в локальный DemoBoundary с кастомным fallback.
// Ошибка изолируется внутри карточки: остальная страница жива, а в консоли
// componentDidCatch печатает error, info и ownerStack от React.captureOwnerStack().
const LocalBoundaryCase = () => {
  const [armed, setArmed] = useState(false);

  return (
    <Card title="С локальным boundary и кастомным fallback">
      <Stack>
        <Text>
          Та же кнопка, но обёрнута в DemoBoundary с fallback. Нажмите её: упадёт только эта
          карточка, а в консоли — ownerStack из React.captureOwnerStack(): цепочка владельцев,
          создавших элемент, который упал. Сравните со случаем выше.
        </Text>
        <DemoBoundary
          fallback={(reset) => (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
              <p className="text-sm text-amber-800">
                Кастомный fallback: карточка упала, но страница жива. Откройте консоль —
                там componentDidCatch с ownerStack.
              </p>
              <Button
                size="sm"
                className="mt-3"
                onClick={() => {
                  setArmed(false);
                  reset();
                }}
              >
                Сбросить ошибку
              </Button>
            </div>
          )}
        >
          <Row wrap>
            <Button size="sm" onClick={() => setArmed(true)}>
              Сломать рендер (с локальным boundary)
            </Button>
          </Row>
          {armed && <ThrowInRender />}
        </DemoBoundary>
        <Text>
          Локальный boundary не чинит ошибку — он только изолирует её: после сброса armed снова
          рендерит кнопку, и клик по ней снова уронит карточку.
        </Text>
      </Stack>
    </Card>
  );
};

// Часть 2a: ошибка в обработчике события. Boundary её не перехватывает:
// обработчик выполняется вне рендера React, ошибка просто падает в консоль,
// а компонент продолжает жить.
const EventHandlerError = () => {
  const [clicks, setClicks] = useState(0);

  return (
    <Card title="Ошибка в обработчике события — boundary не ловит">
      <Stack>
        <Text>
          Обработчик увеличивает счётчик и бросает ошибку. Граница её не увидит: обработчики
          работают вне фазы рендера. Смотрите в консоль — там uncaught error, а счётчик
          продолжает расти.
        </Text>
        <Row wrap>
          <Button
            size="sm"
            onClick={() => {
              setClicks((value) => value + 1);
              throw new Error('Ошибка в обработчике события');
            }}
          >
            Кликнуть (ошибка в обработчике): {clicks}
          </Button>
        </Row>
        <Text>
          Чтобы такие ошибки ловились, их оборачивают в try/catch и обрабатывают вручную или
          отправляют в мониторинг — errorBoundary тут не работает.
        </Text>
      </Stack>
    </Card>
  );
};

// Часть 2b: ошибка в асинхронном коде (setTimeout / промис). Boundary её не перехватывает:
// колбэк таймера и промис выполняются вне рендера React.
const AsyncError = () => {
  const [status, setStatus] = useState('Таймер ещё не запускали');

  const run = () => {
    setStatus('Таймер запущен, ошибка придёт через 500 мс…');
    setTimeout(() => {
      setStatus('Таймер сработал и бросил ошибку в консоль');
      throw new Error('Ошибка в асинхронном коде (setTimeout)');
    }, 500);
  };

  return (
    <Card title="Ошибка в асинхронном коде — boundary не ловит">
      <Stack>
        <Text>
          Таймер бросает ошибку через 500 мс. Граница её не перехватит: асинхронный колбэк живёт
          вне рендера React. Статус на экране сменится, ошибка упадёт в консоль как uncaught.
        </Text>
        <Row wrap>
          <Button size="sm" onClick={run}>
            Запустить таймер с ошибкой
          </Button>
        </Row>
        <Text>
          Статус: <b>{status}</b>
        </Text>
        <Text>
          Аналогично с промисами и async/await без try/catch: unhandled rejection в консоли,
          boundary молчит.
        </Text>
      </Stack>
    </Card>
  );
};

const ErrorBoundary = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        ownerStack: общий boundary против локального
      </h2>
      <GlobalBoundaryCase />
      <LocalBoundaryCase />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Где errorBoundary не работает
      </h2>
      <EventHandlerError />
      <AsyncError />
    </section>
  </div>
);

export default ErrorBoundary;
