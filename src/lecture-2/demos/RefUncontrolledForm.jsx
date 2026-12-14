import { useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';

// Значения живут в DOM: defaultValue и defaultChecked задаются один раз,
// при вводе компонент не рендерится заново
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

export default RefUncontrolledForm;
