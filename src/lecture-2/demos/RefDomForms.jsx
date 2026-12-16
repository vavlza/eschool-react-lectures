import { useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';

// Часть 1: императивная работа с DOM через ref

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

// Часть 2: неуправляемая форма — значения живут в DOM и читаются из ref при отправке

const RefUncontrolledForm = () => {
  const nameRef = useRef(null);
  const subscribeRef = useRef(null);
  const [submitted, setSubmitted] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    // Значения читаем из DOM в момент отправки
    setSubmitted({ name: nameRef.current.value, subscribe: subscribeRef.current.checked });
  };

  return (
    <Card>
      <form className="flex flex-col items-start gap-3" onSubmit={handleSubmit}>
        <input ref={nameRef} className="input" defaultValue="Иван" placeholder="Имя" />
        <label className="flex items-center gap-2 text-sm">
          <input ref={subscribeRef} type="checkbox" defaultChecked />
          Получать рассылку
        </label>
        <Button type="submit">Отправить</Button>
      </form>
      {submitted && <p className="mt-3 text-sm">Отправлено: {JSON.stringify(submitted)}</p>}
    </Card>
  );
};

// Часть 3: управляемый ввод рендерится на каждый символ, неуправляемый — ни разу

// Рендерится на каждый символ: значение проходит через стейт
const Controlled = () => {
  const [value, setValue] = useState('');

  console.log('рендер <Controlled />');

  return (
    <input
      className="input"
      value={value}
      placeholder="Печатайте: текст станет заглавными"
      onChange={(event) => setValue(event.target.value.toUpperCase())}
    />
  );
};

// При вводе не рендерится: значение лежит в DOM
const Uncontrolled = () => {
  console.log('рендер <Uncontrolled />');

  return <input className="input" placeholder="Печатайте что угодно" />;
};

const ControlledVsUncontrolled = () => (
  <Card>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <p className="mb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
          Управляемый
        </p>
        <Controlled />
      </div>
      <div>
        <p className="mb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
          Неуправляемый
        </p>
        <Uncontrolled />
      </div>
    </div>
  </Card>
);

const RefDomForms = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        ref для работы с DOM
      </h2>
      <RefDom />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Неуправляемая форма
      </h2>
      <RefUncontrolledForm />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Controlled vs uncontrolled
      </h2>
      <ControlledVsUncontrolled />
    </section>
  </div>
);

export default RefDomForms;
