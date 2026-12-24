import { useReducer, useRef, useState } from 'react';
import Button from '../../ui/Button';
import Card from '../../ui/Card';
import Row from '../../ui/Row';
import Stack from '../../ui/Stack';
import { show } from '../support/format';
import TypedValue from '../support/TypedValue';

type Gender = 'male' | 'female';
type Order = { id: number; paid: boolean };

// ----- useState: тип выводится из начального значения -----

// В union есть null: без проверки поля недоступны. Проверка сужает тип в каждой ветке
const orderLabel = (order: Order | null): string => {
  if (order === null) {
    return `не выбрано (${String(order)})`; // здесь order: null
  }
  return `заказ #${order.id}`; // здесь order: Order
};

const StateDemo = () => {
  console.log('рендер <StateDemo />');

  // Начальное значение — строка: query имеет тип string, setQuery принимает строку
  const [query, setQuery] = useState(''); // => [string, Dispatch<SetStateAction<string>>]

  // Начальное значение 'male' вывело бы string, а нужен один из двух вариантов: тип указывают явно
  // параметром useState<T> — в угловых скобках, как у Array<number>
  const [gender, setGender] = useState<Gender>('male'); // => [Gender, Dispatch<SetStateAction<Gender>>]

  // А здесь тип не указан: проходит любая строка
  const [genderPlain, setGenderPlain] = useState('male'); // => [string, Dispatch<SetStateAction<string>>]

  // Пустой массив ничего не говорит о содержимом: без типа получился бы never[]
  const [selected, setSelected] = useState<Order[]>([]); // => [Order[], Dispatch<SetStateAction<Order[]>>]

  // Выбранного заказа может не быть: null добавляют в union, а не подменяют пустым объектом
  const [order, setOrder] = useState<Order | null>(null); // => [Order | null, Dispatch<SetStateAction<Order | null>>]

  const toggle = (id: number) =>
    setSelected((current) => {
      const found = current.find((item) => item.id === id); // => Order | undefined
      return found ? current.filter((item) => item.id !== id) : [...current, { id, paid: false }];
    });

  const isSelected = (id: number) => selected.some((item) => item.id === id);

  return (
    <Card title="useState">
      <Stack>
        <Row wrap>
          <input
            className="input"
            placeholder="query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </Row>
        <Row wrap>
          <Button
            size="sm"
            variant={gender === 'male' ? 'primary' : 'secondary'}
            onClick={() => setGender('male')}
          >
            setGender('male')
          </Button>
          <Button
            size="sm"
            variant={gender === 'female' ? 'primary' : 'secondary'}
            onClick={() => setGender('female')}
          >
            setGender('female')
          </Button>
          <input
            className="input w-40"
            value={genderPlain}
            onChange={(event) => setGenderPlain(event.target.value)}
          />
        </Row>
        <Row wrap>
          {[1, 2].map((id) => (
            <Button
              key={id}
              size="sm"
              variant={isSelected(id) ? 'primary' : 'secondary'}
              onClick={() => toggle(id)}
            >
              toggle({id})
            </Button>
          ))}
          <Button size="sm" variant="secondary" onClick={() => setOrder({ id: 2, paid: true })}>
            setOrder(…)
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setOrder(null)}>
            setOrder(null)
          </Button>
        </Row>
        <Stack gap="gap-1">
          <TypedValue name="query" typed="string">
            {show(query)}
          </TypedValue>
          <TypedValue name="gender" typed="Gender">
            {show(gender)}
          </TypedValue>
          <TypedValue name="genderPlain" typed="string" tone="warn">
            {show(genderPlain)}
          </TypedValue>
          <TypedValue name="selected" typed="Order[]">
            {show(selected.map((item) => item.id))}
          </TypedValue>
          <TypedValue name="order" typed="Order | null">
            {order === null ? 'null' : `#${order.id}`}
          </TypedValue>
          <TypedValue name="orderLabel(order)" typed="string">
            {orderLabel(order)}
          </TypedValue>
        </Stack>
      </Stack>
    </Card>
  );
};

// ----- useRef: DOM-узел или изменяемое значение -----

const RefDemo = () => {
  // Для DOM-узла передают null и указывают тип элемента. React сам положит в current узел,
  // а до монтирования там null
  const nameRef = useRef<HTMLInputElement>(null); // => RefObject<HTMLInputElement | null>

  // Для изменяемого значения передают само значение: React его не трогает, а запись в current
  // рендера не вызывает
  const clicksRef = useRef(0); // => RefObject<number>

  // Идентификатор таймера: числом он становится только после запуска
  const timerRef = useRef<number | null>(null); // => RefObject<number | null>
  const [clicks, setClicks] = useState(0);
  const [timerStatus, setTimerStatus] = useState('таймер не запущен');

  const addClick = () => {
    clicksRef.current += 1;
    console.log('clicksRef.current =', clicksRef.current, '— рендера не было'); // здесь clicksRef.current: number
  };

  const focusName = () => {
    nameRef.current?.focus(); // здесь nameRef.current: HTMLInputElement | null
  };

  const toggleTimer = () => {
    const timerId = timerRef.current; // здесь timerRef.current: number | null
    if (timerId !== null) {
      clearInterval(timerId);
      timerRef.current = null;
      setTimerStatus('таймер остановлен');
      return;
    }
    timerRef.current = window.setInterval(() => console.log('tick'), 500);
    setTimerStatus('таймер запущен: смотрите консоль');
  };

  return (
    <Card title="useRef">
      <Stack>
        <Row wrap>
          <input ref={nameRef} className="input" placeholder="имя" />
          <Button size="sm" onClick={focusName}>
            nameRef.current?.focus()
          </Button>
        </Row>
        <Row wrap>
          <Button size="sm" onClick={addClick}>
            clicksRef.current += 1
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setClicks(clicksRef.current)}>
            показать в стейте
          </Button>
          <Button size="sm" onClick={toggleTimer}>
            старт / стоп таймера
          </Button>
        </Row>
        <Stack gap="gap-1">
          <TypedValue name="nameRef.current" typed="HTMLInputElement | null">
            HTMLInputElement
          </TypedValue>
          <TypedValue name="clicksRef.current" typed="number">
            {clicks}
          </TypedValue>
          <TypedValue name="timerRef.current" typed="number | null">
            {timerStatus}
          </TypedValue>
        </Stack>
      </Stack>
    </Card>
  );
};

// ----- useReducer: действия — discriminated union -----

type State = { count: number };
type Action = { type: 'increment'; by: number } | { type: 'set'; value: number };

const initialState: State = { count: 0 }; // => State

// Возвращаемый тип аннотируют: тогда ветка, вернувшая что-то другое, подчёркивается в самой ветке
const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'increment':
      return { count: state.count + action.by }; // здесь action: { type: "increment"; by: number; }
    case 'set':
      return { count: action.value }; // здесь action: { type: "set"; value: number; }
    default: {
      // Новое действие без своей ветки попадёт сюда, и TypeScript подчеркнёт следующую строку
      const unhandled: never = action; // здесь action: never
      throw new Error(`Неизвестное действие: ${JSON.stringify(unhandled)}`);
    }
  }
}; // => (state: State, action: Action) => State

const ReducerDemo = () => {
  const [state, dispatch] = useReducer(reducer, initialState); // => [State, ActionDispatch<[action: Action]>]

  return (
    <Card title="useReducer">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => dispatch({ type: 'increment', by: 1 })}>
            +1
          </Button>
          <Button size="sm" onClick={() => dispatch({ type: 'increment', by: 5 })}>
            +5
          </Button>
          <Button size="sm" variant="secondary" onClick={() => dispatch({ type: 'set', value: 0 })}>
            set 0
          </Button>
        </Row>
        <TypedValue name="state" typed="State">
          {show(state)}
        </TypedValue>
      </Stack>
    </Card>
  );
};

// ----- Свой хук: что возвращать -----

// Массив из двух значений TypeScript выводит как «массив из boolean или функции»: какой элемент
// что означает, он не знает
// const [isOn, setIsOn] = useToggleTuple();
// setIsOn(true);
// This expression is not callable. Not all constituents of type 'boolean | Dispatch<SetStateAction<boolean>>' are callable.
const useToggleTuple = () => {
  const [on, setOn] = useState(false);
  return [on, setOn];
}; // => () => (boolean | Dispatch<SetStateAction<boolean>>)[]

// as const превращает массив в кортеж: у каждой позиции свой тип
const useToggle = () => {
  const [on, setOn] = useState(false);
  return [on, setOn] as const;
}; // => () => readonly [boolean, Dispatch<SetStateAction<boolean>>]

// Значений больше двух — возвращают объект: у полей есть имена, порядок не важен
const useCounter = () => {
  const [count, setCount] = useState(0);
  return {
    count,
    increment: () => setCount((value) => value + 1),
    reset: () => setCount(0),
  };
}; // => () => { count: number; increment: () => void; reset: () => void; }

const CustomHooksDemo = () => {
  const [on, setOn] = useToggle(); // => [boolean, Dispatch<SetStateAction<boolean>>]
  const tuple = useToggleTuple(); // => (boolean | Dispatch<SetStateAction<boolean>>)[]
  const { count, increment, reset } = useCounter();

  console.log('useToggleTuple → tuple[0] =', tuple[0]); // здесь tuple[0]: boolean | Dispatch<SetStateAction<boolean>>

  return (
    <Card title="Свой хук">
      <Stack>
        <Row wrap>
          <Button size="sm" onClick={() => setOn(!on)}>
            setOn(!on)
          </Button>
          <TypedValue name="on" typed="boolean">
            {String(on)}
          </TypedValue>
        </Row>
        <TypedValue
          name="tuple[0] без as const"
          typed="boolean | Dispatch<SetStateAction<boolean>>"
          tone="warn"
        >
          {typeof tuple[0] === 'boolean' ? String(tuple[0]) : 'функция'}
        </TypedValue>
        <Row wrap>
          <Button size="sm" onClick={increment}>
            increment()
          </Button>
          <Button size="sm" variant="secondary" onClick={reset}>
            reset()
          </Button>
          <TypedValue name="count" typed="number">
            {count}
          </TypedValue>
        </Row>
      </Stack>
    </Card>
  );
};

const HooksTyping = () => (
  <Stack gap="gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        useState: тип выводится из начального значения
      </h2>
      <StateDemo />
    </section>

    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        useRef: DOM-узел или изменяемое значение
      </h2>
      <RefDemo />
    </section>

    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        useReducer: действия — discriminated union
      </h2>
      <ReducerDemo />
    </section>

    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Свой хук: что возвращать
      </h2>
      <CustomHooksDemo />
    </section>
  </Stack>
);

export default HooksTyping;
