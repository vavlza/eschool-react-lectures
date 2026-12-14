import { useEffect, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';

const outside = {}; // создаётся один раз при загрузке модуля

const EffectReactiveDeps = () => {
  const [count, setCount] = useState(0);

  const primitive = 1; // примитив: значение всегда одно и то же
  const object = {}; // новая ссылка при каждом рендере
  const fn = () => {}; // новая ссылка при каждом рендере
  const [stable] = useState(() => ({})); // одна и та же ссылка между рендерами

  useEffect(() => {
    console.log('примитив');
  }, [primitive]);

  useEffect(() => {
    console.log('объект из компонента');
  }, [object]);

  useEffect(() => {
    console.log('функция из компонента');
  }, [fn]);

  useEffect(() => {
    console.log('объект из useState');
  }, [stable]);

  useEffect(() => {
    console.log('объект вне компонента');
  }, [outside]);

  return (
    <Card>
      <Button
        onClick={() => {
          console.log(`--- рендер после клика, count = ${count + 1} ---`);
          setCount(count + 1);
        }}
      >
        Count: {count}
      </Button>
    </Card>
  );
};

export default EffectReactiveDeps;
