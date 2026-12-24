import { useRef, useState } from 'react';
import type { ComponentProps, FC, ReactNode, Ref } from 'react';
import clsx from 'clsx';
import Button from '../../ui/Button';
import Card from '../../ui/Card';
import Row from '../../ui/Row';
import Stack from '../../ui/Stack';
import Text from '../../ui/Text';
import TypeBadge from '../support/TypeBadge';

// ----- Свои пропсы -----

// Пропсы — обычный тип объекта. ? означает «может не быть»: тип поля объединяется с undefined
type GreetProps = {
  name: string;
  age?: number;
  onHi?: (name: string) => void;
};

// Тип пропсов указывают в параметре функции. Возвращаемый тип выводится сам: React.FC для этого
// не нужен. Значение по умолчанию забирает undefined — внутри age всегда число
const Greet = ({ name, age = 18, onHi }: GreetProps) => (
  <p className="text-sm">
    Привет, {name}! {age} лет. {/* здесь age: number */}
    <button type="button" className="btn" onClick={() => onHi?.(name)}>
      Поздороваться в ответ
    </button>
  </p>
); // => ({ name, age, onHi }: GreetProps) => JSX.Element

// ----- FC<Props>: готовый тип компонента -----

// FC<Props> — тип компонента из React: «функция, которая принимает Props». Внутри него записано
// то же, что в параметре обычной функции, поэтому GreetFC работает так же, как Greet. Разница —
// в подсказке: у обычной функции видна её сигнатура, а у компонента на FC — имя типа
const GreetFC: FC<GreetProps> = ({ name, age = 18, onHi }) => (
  <p className="text-sm">
    FC: привет, {name}! {age} лет. {/* здесь age: number */}
    <button type="button" className="btn" onClick={() => onHi?.(name)}>
      Поздороваться в ответ
    </button>
  </p>
); // => FC<GreetProps>

// Что FC добавляет к обычной функции:
// • возвращаемый тип ReactNode | Promise<ReactNode> — компонент может вернуть строку, null или промис
// • необязательное поле displayName — имя компонента в отладочных сообщениях React
GreetFC.displayName = 'Приветствие';

// Чего у FC нет: в React 19 он больше не добавляет children. Пока children не объявлен в пропсах,
// не скомпилируется ни один из вариантов:
// <GreetFC name="Анна">текст</GreetFC>
// <Greet name="Анна">текст</Greet>
// Type '{ children: string; name: string; }' is not assignable to type 'IntrinsicAttributes & GreetProps'.
// Типы children — ниже, в разделе children

// Почему в новом коде FC не нужен: у обычной функции тип пропсов и так стоит в параметре,
// возвращаемый тип выводится, а подпись короче

// ----- children -----

// children — то, что записано между тегами. ReactNode принимает всё, что React умеет рендерить:
// строку, число, элемент, массив, null и false
const Panel = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="card">
    <h3 className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">{title}</h3>
    {children}
  </section>
);

const count = 0;

// Варианты children и их типы. У строки и числа тип литеральный — как у любого const
const text = 'Просто текст'; // => "Просто текст"
const amount = 42; // => 42
const element = <b>жирный текст</b>; // => JSX.Element
const list = ['Первый', ' Второй']; // => string[]
const empty = null; // => null
// «Показать, если есть»: когда показывать нечего, условие возвращает false
const badge = count > 0 && <b>новое</b>; // => false | JSX.Element

const VARIANTS: { label: string; value: ReactNode; type: string; note: string }[] = [
  {
    label: 'строка',
    value: text,
    type: '"Просто текст"',
    note: 'Текст между тегами — строка. Тип у неё литеральный, как у любого const, а в ReactNode входят все строки.',
  },
  {
    label: 'число',
    value: amount,
    type: '42',
    note: 'Число тоже можно вывести: в ReactNode входят и числа.',
  },
  {
    label: 'элемент',
    value: element,
    type: 'JSX.Element',
    note: 'То, что возвращает JSX.',
  },
  {
    label: 'массив',
    value: list,
    type: 'string[]',
    note: 'Массив узлов React выведет по очереди.',
  },
  {
    label: 'null',
    value: empty,
    type: 'null',
    note: 'Ничего не рисует, но это допустимый children.',
  },
  {
    label: 'count > 0 && <b>…</b>',
    value: badge,
    type: 'false | JSX.Element',
    note: 'count = 0: условие вернуло false, и React ничего не рисует. Здесь ReactNode и JSX.Element различаются.',
  },
];

// С типом children: JSX.Element условие «показать, если есть» уже не пройдёт:
// const StrictPanel = ({ children }: { children: JSX.Element }) => …
// <StrictPanel>{count > 0 && <b>новое</b>}</StrictPanel>
// Type 'false | Element' is not assignable to type 'Element'. Type 'boolean' is not assignable to type 'ReactElement<any, any>'.
// <StrictPanel>текст</StrictPanel>
// 'StrictPanel' components don't accept text as child elements. Text in JSX has the type 'string', but the expected type of 'children' is 'Element'.

// ----- Обёртка над button -----

// ComponentProps<'button'> — все пропсы элемента button
type ButtonElementProps = ComponentProps<'button'>; // => ClassAttributes<HTMLButtonElement> & ButtonHTMLAttributes<HTMLButtonElement>

// Omit убирает type: у нашей кнопки он всегда button. variant — свой пропс.
// ref в React 19 — обычный пропс, его тип указывают явно
type SaveButtonProps = Omit<ButtonElementProps, 'type'> & {
  variant?: 'primary' | 'secondary';
  ref?: Ref<HTMLButtonElement>;
}; // => Omit<DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>, "type"> & { variant?: "primary" | "secondary"; ref?: Ref<HTMLButtonElement>; }

const SaveButton = ({ variant = 'primary', className, ...props }: SaveButtonProps) => (
  <button
    type="button"
    className={clsx(variant === 'primary' ? 'btn' : 'btn-secondary', className)}
    {...props}
  />
); // => ({ variant, className, ...props }: SaveButtonProps) => JSX.Element

// Пропсы готового компонента извлекают так же — когда сам тип пропсов не экспортирован
type ExtractedProps = ComponentProps<typeof SaveButton>; // => Omit<DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>, "type"> & { variant?: "primary" | "secondary"; ref?: Ref<HTMLButtonElement>; }

const secondaryProps: ExtractedProps = { variant: 'secondary', disabled: true };

// ----- Демка -----

const GreetDemo = () => {
  const [answer, setAnswer] = useState<string | null>(null);

  const handleHi = (name: string) => {
    console.log(`Greet → родитель: «Привет, ${name}»`);
    setAnswer(`родитель получил «Привет, ${name}»`);
  };

  return (
    <Card title="Свои пропсы">
      <Stack>
        <Greet name="Анна" />
        <GreetFC name="Пётр" onHi={handleHi} />
        <Greet name="Иван" age={30} onHi={handleHi} />
        <Greet
          name="Мария"
          onHi={(name) => console.log(name.toUpperCase())} // здесь name: string
        />
        <Text className="font-mono text-xs">{answer ?? '—'}</Text>
      </Stack>
    </Card>
  );
};

const PanelDemo = () => {
  const [index, setIndex] = useState(0);
  const current = VARIANTS[index];

  return (
    <Card title="children: ReactNode">
      <Stack>
        <Row wrap>
          {VARIANTS.map((variant, variantIndex) => (
            <Button
              key={variant.label}
              size="sm"
              variant={variantIndex === index ? 'primary' : 'secondary'}
              onClick={() => setIndex(variantIndex)}
            >
              {variant.label}
            </Button>
          ))}
        </Row>
        <div className="grid gap-4 md:grid-cols-2">
          <Panel title="<Panel>">{current.value}</Panel>
          <Stack gap="gap-2">
            <Row wrap gap="gap-2">
              <span className="text-xs text-slate-500">тип выражения:</span>
              <TypeBadge tone={current.type === 'false | JSX.Element' ? 'warn' : 'ok'}>
                {current.type}
              </TypeBadge>
            </Row>
            <Text>{current.note}</Text>
          </Stack>
        </div>
      </Stack>
    </Card>
  );
};

const SaveButtonDemo = () => {
  const buttonRef = useRef<HTMLButtonElement>(null); // => RefObject<HTMLButtonElement | null>
  const [focused, setFocused] = useState(false);

  // Клик по кнопке справа не переводит фокус на «Сохранить»: его ставят через ref
  const handleFocus = () => {
    buttonRef.current?.focus();
    setFocused(buttonRef.current === document.activeElement);
  };

  return (
    <Card title="Обёртка над button">
      <Stack>
        <Row wrap>
          <SaveButton
            ref={buttonRef}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onClick={(event) => console.log('SaveButton: disabled =', event.currentTarget.disabled)} // здесь event: MouseEvent<HTMLButtonElement, MouseEvent>
          >
            Сохранить
          </SaveButton>
          <Button size="sm" variant="secondary" onClick={handleFocus}>
            buttonRef.current?.focus()
          </Button>
          <SaveButton {...secondaryProps}>{JSON.stringify(secondaryProps)}</SaveButton>
        </Row>
        <Text className="font-mono text-xs">
          buttonRef.current === document.activeElement: {String(focused)}
        </Text>
      </Stack>
    </Card>
  );
};

const PropsTyping = () => (
  <Stack gap="gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">Свои пропсы</h2>
      <GreetDemo />
    </section>

    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">children</h2>
      <PanelDemo />
    </section>

    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Обёртка над button
      </h2>
      <SaveButtonDemo />
    </section>
  </Stack>
);

export default PropsTyping;
