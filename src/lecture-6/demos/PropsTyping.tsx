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

// Пропсы — обычный тип объекта; ? — поле может отсутствовать.
type GreetProps = {
  name: string;
  age?: number;
  onHi?: (name: string) => void;
};

// Тип — в параметре, return выводится. С дефолтом внутри age всегда number.
const Greet = ({ name, age = 18, onHi }: GreetProps) => (
  <p className="text-sm">
    Привет, {name}! {age} лет. {/* здесь age: number */}
    <button type="button" className="btn" onClick={() => onHi?.(name)}>
      Поздороваться в ответ
    </button>
  </p>
); // => ({ name, age, onHi }: GreetProps) => JSX.Element

// ----- FC<Props> -----

// FC<Props> — то же, что тип в параметре. Разница только в подсказке редактора.
const GreetFC: FC<GreetProps> = ({ name, age = 18, onHi }) => (
  <p className="text-sm">
    FC: привет, {name}! {age} лет. {/* здесь age: number */}
    <button type="button" className="btn" onClick={() => onHi?.(name)}>
      Поздороваться в ответ
    </button>
  </p>
); // => FC<GreetProps>

// FC добавляет: return ReactNode | Promise<ReactNode> и поле displayName.
GreetFC.displayName = 'Приветствие';

// В React 19 FC не добавляет children — без явного поля оба варианта не скомпилируются:
// <GreetFC name="Анна">текст</GreetFC>
// <Greet name="Анна">текст</Greet>
// Type '{ children: string; name: string; }' is not assignable to type 'IntrinsicAttributes & GreetProps'.
// Про children — ниже.

// В новом коде FC не нужен: подпись короче, return и так выводится.

// ----- children -----

// ReactNode — всё рендеримое: строка, число, элемент, массив, null, false.
const Panel = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="card">
    <h3 className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">{title}</h3>
    {children}
  </section>
);

const count = 0;

// У строки/числа тип литеральный, как у const.
const text = 'Просто текст'; // => "Просто текст"
const amount = 42; // => 42
const element = <b>жирный текст</b>; // => JSX.Element
const list = ['Первый', ' Второй']; // => string[]
const empty = null; // => null
// Условие без элемента даёт false.
const badge = count > 0 && <b>новое</b>; // => false | JSX.Element

const VARIANTS: { label: string; value: ReactNode; type: string; note: string }[] = [
  {
    label: 'строка',
    value: text,
    type: '"Просто текст"',
    note: 'Строка между тегами — литеральный тип, как у const.',
  },
  {
    label: 'число',
    value: amount,
    type: '42',
    note: 'В ReactNode входят и числа.',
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
    note: 'React выведет массив по очереди.',
  },
  {
    label: 'null',
    value: empty,
    type: 'null',
    note: 'Ничего не рисует — допустимо.',
  },
  {
    label: 'count > 0 && <b>…</b>',
    value: badge,
    type: 'false | JSX.Element',
    note: 'count = 0: false не рисуется. Здесь ReactNode ≠ JSX.Element.',
  },
];

// С children: JSX.Element false не пройдёт:
// const StrictPanel = ({ children }: { children: JSX.Element }) => …
// <StrictPanel>{count > 0 && <b>новое</b>}</StrictPanel>
// Type 'false | Element' is not assignable to type 'Element'. Type 'boolean' is not assignable to type 'ReactElement<any, any>'.
// <StrictPanel>текст</StrictPanel>
// 'StrictPanel' components don't accept text as child elements. Text in JSX has the type 'string', but the expected type of 'children' is 'Element'.

// ----- Обёртка над button -----

// ComponentProps<'button'> — все пропсы button.
type ButtonElementProps = ComponentProps<'button'>; // => ClassAttributes<HTMLButtonElement> & ButtonHTMLAttributes<HTMLButtonElement>

// Omit убирает type; variant — свой пропс; ref в React 19 — обычный пропс.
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

// Так же извлекают пропсы чужого компонента.
type ExtractedProps = ComponentProps<typeof SaveButton>; // => Omit<DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>, "type"> & { variant?: "primary" | "secondary"; ref?: Ref<HTMLButtonElement>; }

const secondaryProps: ExtractedProps = { variant: 'secondary', disabled: true };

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

  // Фокус ставят через ref, клик соседней кнопки его не двигает.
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
