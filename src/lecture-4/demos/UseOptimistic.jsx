import { useLayoutEffect, useOptimistic, useRef, useState, useTransition } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const DELAY = 2000; // сколько «сервер» отвечает на сообщение
const LOG_ROWS = 5;

const INITIAL_MESSAGES = [
  { id: 1, text: 'Кто сделал домашку по порталам?' },
  { id: 2, text: 'Я. Модалки через #modal-root больше не режутся' },
  { id: 3, text: 'Сегодня то же самое, но с переходами' },
];

let lastId = INITIAL_MESSAGES.length;
const nextId = () => {
  lastId += 1;
  return lastId;
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Редьюсер для useOptimistic, как у useState: (state, optimisticMessage) => newState
const appendMessage = (state, optimisticMessage) => [...state, optimisticMessage];

// Фейковый сервер: отвечает через DELAY либо сохранённым сообщением, либо ошибкой
const saveMessage = (text, fail) =>
  wait(DELAY).then(() => {
    if (fail) {
      throw new Error('500');
    }
    return { id: nextId(), text };
  });

// Часть 1: сообщение появляется в списке сразу, до ответа сервера.
const Chat = () => {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  // Оптимистичный список = messages плюс всё, что добавили через addOptimisticMessage,
  // пока переход идёт. Второй аргумент — редьюсер, как у useState
  const [optimisticMessages, addOptimisticMessage] = useOptimistic(messages, appendMessage);
  const [pending, startTransition] = useTransition();
  const [draft, setDraft] = useState('');
  const [fail, setFail] = useState(false);
  const [error, setError] = useState(null);

  const send = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) {
      return;
    }
    setDraft('');
    setError(null);

    startTransition(async () => {
      // 1. Показываем сообщение сразу, не дожидаясь сервера
      addOptimisticMessage({ id: nextId(), text, sending: true });
      try {
        // 2. Ждём ответ и кладём сообщение в реальные данные. После await область перехода
        //    закрыта, поэтому startTransition нужен ещё раз: тогда новый список и снятие
        //    оптимистичного сообщения попадут в один коммит, без дубля на один кадр
        const saved = await saveMessage(text, fail);
        startTransition(() => setMessages((list) => [...list, saved]));
      } catch {
        // 3. Ошибка: messages не меняются, оптимистичное сообщение исчезнет
        setError(`Сервер не принял сообщение «${text}»`);
      }
    });
  };

  return (
    <Card>
      <Stack>
        <Text>
          Нажмите «Отправить»: сообщение появится в списке сразу, с пометкой «отправляется…», а
          через {DELAY / 1000} с, когда ответит сервер, — станет обычным. Поставьте галочку и
          отправьте ещё раз: сервер вернёт ошибку, и оптимистичное сообщение исчезнет.
        </Text>
        <ul className="flex flex-col gap-2">
          {optimisticMessages.map((message) => (
            <li
              key={message.id}
              className={`flex items-baseline gap-3 rounded-lg border px-3 py-2 ${
                message.sending ? 'border-dashed border-amber-300 bg-amber-50' : 'border-slate-200'
              }`}
            >
              <span className="flex-1 text-sm">{message.text}</span>
              <span className={`text-xs ${message.sending ? 'text-amber-600' : 'text-slate-400'}`}>
                {message.sending ? 'отправляется…' : 'на сервере'}
              </span>
            </li>
          ))}
        </ul>
        <form className="flex items-center gap-3" onSubmit={send}>
          <input
            className="input min-w-0 flex-1"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Сообщение"
          />
          <Button type="submit" size="sm">
            Отправить
          </Button>
        </form>
        <Row wrap className="justify-between">
          <label className="flex items-center gap-2 text-sm text-slate-500">
            <input
              type="checkbox"
              checked={fail}
              onChange={(event) => setFail(event.target.checked)}
            />
            Сервер вернёт ошибку
          </label>
          <Text>isPending: {String(pending)}</Text>
        </Row>
        {error && <Text className="text-red-600">{error}</Text>}
      </Stack>
    </Card>
  );
};

// Часть 2: addOptimistic вне перехода. Перехода, который держал бы оптимистичное состояние,
// нет — React сообщает об ошибке в консоль, а значение попадает в один коммит и сразу снимается.
// Журнал пишется в DOM напрямую: через стейт запись вызвала бы ещё один рендер.
const OutsideTransition = () => {
  const [messages] = useState([]);
  const [optimisticMessages, addOptimisticMessage] = useOptimistic(messages, appendMessage);
  const logRef = useRef(null);
  const mounted = useRef(false);

  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const row = document.createElement('p');
    row.textContent = `оптимистичных в списке: ${optimisticMessages.length}`;
    logRef.current.append(row);
    if (logRef.current.children.length > LOG_ROWS) {
      logRef.current.firstElementChild.remove();
    }
  });

  return (
    <Card>
      <Stack>
        <Text>
          Кнопка вызывает addOptimisticMessage прямо в обработчике клика, без startTransition.
          Откройте консоль и нажмите: React сообщит, что оптимистичное состояние обновлено вне
          перехода. В журнале видно, что сообщение попало в список на один коммит и тут же исчезло:
          на экран оно не успевает показаться.
        </Text>
        <Row wrap>
          <Button
            size="sm"
            onClick={() => addOptimisticMessage({ id: nextId(), text: 'Привет', sending: true })}
          >
            addOptimistic без startTransition
          </Button>
        </Row>
        <Text>
          Список:{' '}
          {optimisticMessages.length
            ? optimisticMessages.map((message) => message.text).join(', ')
            : 'пусто'}
        </Text>
        <Text>Журнал коммитов:</Text>
        <div
          ref={logRef}
          className="min-h-32 rounded-lg bg-slate-900 p-3 font-mono text-xs leading-5 whitespace-pre text-white"
        />
      </Stack>
    </Card>
  );
};

const UseOptimistic = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Сообщение до ответа сервера
      </h2>
      <Chat />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        addOptimistic вне перехода
      </h2>
      <OutsideTransition />
    </section>
  </div>
);

export default UseOptimistic;
