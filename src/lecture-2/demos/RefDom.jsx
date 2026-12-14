import { useRef } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';

const RefDom = () => {
  const inputRef = useRef(null);

  return (
    <Card>
      <input ref={inputRef} className="input" defaultValue="Привет" />
      <Row className="mt-3" wrap>
        <Button size="sm" onClick={() => inputRef.current.focus()}>
          Поставить фокус
        </Button>
        <Button size="sm" variant="secondary" onClick={() => inputRef.current.select()}>
          Выделить текст
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            inputRef.current.value = inputRef.current.value.toUpperCase();
          }}
        >
          Верхний регистр
        </Button>
      </Row>
    </Card>
  );
};

export default RefDom;
