import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const START_WIDTH = 200;
const FINAL_WIDTH = 100;

const Block = ({ width, className }) => (
  <div
    className={`flex h-9 items-center justify-center rounded-lg text-sm font-medium text-white tabular-nums transition-all duration-700 ${className}`}
    style={{ width }}
  >
    {width}px
  </div>
);

// 💀 Стейт обновляется после того, как браузер уже отрисовал блок шириной 200px
const EffectWidth = () => {
  const [width, setWidth] = useState(START_WIDTH);

  useEffect(() => {
    console.log('useEffect: обновляю width после отрисовки');
    setWidth(FINAL_WIDTH);
  }, []);

  console.log(`render useEffect + state: width = ${width}`);

  return <Block width={width} className="bg-sky-500" />;
};

// useLayoutEffect обновляет стейт до отрисовки
const LayoutEffectWidth = () => {
  const [width, setWidth] = useState(START_WIDTH);

  useLayoutEffect(() => {
    console.log('useLayoutEffect: обновляю width до отрисовки');
    setWidth(FINAL_WIDTH);
  }, []);

  console.log(`render useLayoutEffect + state: width = ${width}`);

  return <Block width={width} className="bg-emerald-500" />;
};

// Можно обойтись без второго рендера: сразу поправить DOM в layout-эффекте
const LayoutEffectDom = () => {
  const ref = useRef(null);

  useLayoutEffect(() => {
    console.log('useLayoutEffect + ref: меняю DOM напрямую, без setState');
    if (ref.current) {
      ref.current.style.width = `${FINAL_WIDTH}px`;
      ref.current.textContent = `${FINAL_WIDTH}px`;
    }
  }, []);

  console.log('render useLayoutEffect + ref');

  return (
    <div
      ref={ref}
      className="flex h-9 items-center justify-center rounded-lg bg-violet-500 text-sm font-medium text-white tabular-nums transition-all duration-700"
      style={{ width: START_WIDTH }}
    >
      {START_WIDTH}px
    </div>
  );
};

const WidthDemo = () => {
  const [attempt, setAttempt] = useState(0);

  return (
    <Card>
      <Stack>
        <Row wrap>
          <Button size="sm" variant="secondary" onClick={() => setAttempt(attempt + 1)}>
            Смонтировать заново: {attempt}
          </Button>
        </Row>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wider text-red-500 uppercase">
              useEffect + state
            </p>
            <EffectWidth key={attempt} />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wider text-emerald-500 uppercase">
              useLayoutEffect + state
            </p>
            <LayoutEffectWidth key={attempt} />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wider text-violet-500 uppercase">
              useLayoutEffect + ref
            </p>
            <LayoutEffectDom key={attempt} />
          </div>
        </div>
        <Text>
          Слева блок сначала появляется шириной 200px и уже после отрисовки анимируется до 100px —
          это и есть «перезапуск рендера после Commit». В двух других колонках до отрисовки уже
          100px.
        </Text>
      </Stack>
    </Card>
  );
};

const LayoutEffect = () => (
  <div className="flex flex-col gap-4">
    <WidthDemo />
    <Text>
      useLayoutEffect блокирует отрисовку, поэтому в нём не стоит делать тяжёлые вычисления. Берите
      его, когда нужно измерить DOM или поправить разметку до того, как пользователь увидит кадр.
    </Text>
  </div>
);

export default LayoutEffect;
