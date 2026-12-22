import { useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

// Компонент, который ничего не делает с ref. Внутри есть input, но ref передан
// самой PlainField: функция-компонент — не DOM-узел, React не знает, что положить
// в ref.current, и там остаётся null.
const PlainField = () => <input className="input w-full" defaultValue="Esoft" readOnly />;

// Левая колонка: ref прямо на DOM-узел. В ref.current — сам input,
// и родителю доступно всё: методы, чтение и запись value.
const DomRefCase = () => {
  const inputRef = useRef(null);
  const [status, setStatus] = useState('—');

  return (
    <Stack>
      <Text>ref прямо на input: в ref.current — сам DOM-узел, родителю доступно всё.</Text>
      <input ref={inputRef} className="input" defaultValue="Esoft" readOnly />
      <Row wrap>
        <Button
          size="sm"
          onClick={() => {
            inputRef.current.focus();
            setStatus('focus() — работает');
          }}
        >
          focus()
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            inputRef.current.select();
            setStatus('select() — текст выделен');
          }}
        >
          select()
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setStatus(`value = «${inputRef.current.value}»`)}
        >
          прочитать value
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            inputRef.current.value = 'Готово';
            setStatus('value перезаписан из родителя');
          }}
        >
          записать в value
        </Button>
      </Row>
      <Text className="font-mono text-xs">ref.current → {status}</Text>
    </Stack>
  );
};

// Правая колонка: те же действия, но ref висит на компоненте, а не на DOM-узле.
const ComponentRefCase = () => {
  const fieldRef = useRef(null);
  const [status, setStatus] = useState('—');

  const call = (method) => {
    const instance = fieldRef.current;
    if (instance && typeof instance[method] === 'function') {
      instance[method]();
      setStatus(`${method}() сработал`);
    } else {
      setStatus(`${method}() не вышло: ref.current = ${String(instance)}`);
    }
  };

  return (
    <Stack>
      <Text>
        Тот же ref, но на компоненте: внутри PlainField есть input, однако функция-компонент — не
        DOM-узел, и ref.current остаётся null.
      </Text>
      <PlainField ref={fieldRef} />
      <Row wrap>
        <Button size="sm" onClick={() => call('focus')}>
          focus()
        </Button>
        <Button size="sm" variant="secondary" onClick={() => call('select')}>
          select()
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setStatus(String(fieldRef.current))}>
          что в ref.current?
        </Button>
      </Row>
      <Text className="font-mono text-xs">ref.current → {status}</Text>
    </Stack>
  );
};

const RefTargets = () => (
  <Card>
    <Stack>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            ref на DOM-узел
          </p>
          <DomRefCase />
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            ref на компонент
          </p>
          <ComponentRefCase />
        </div>
      </div>
      <Text>
        Компонент мог бы пробросить ref на внутренний input — но тогда родитель снова получит всю
        внутренность. useImperativeHandle решает иначе: компонент сам решает, что показать родителю.
        Как именно — в двух следующих демках.
      </Text>
    </Stack>
  </Card>
);

export default RefTargets;
