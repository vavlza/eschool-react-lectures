import { useRef, useState } from 'react';

const ControlledInput = () => {
  const [value, setValue] = useState('');
  const uncontrolledRef = useRef(null);

  const fill = () => {
    setValue('Привет, React!');
    uncontrolledRef.current.value = 'Привет, React!';
  };

  return (
    <div className="card flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm">
        Управляемый: значением управляет React, оно лежит в стейте
        <input className="input" value={value} onChange={(event) => setValue(event.target.value)} />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Неуправляемый: значение лежит в DOM, React его не отслеживает
        <input className="input" defaultValue="Привет" ref={uncontrolledRef} />
      </label>

      <button type="button" className="btn self-start" onClick={fill}>
        Заполнить оба поля
      </button>
      <p className="muted">Стейт: {value}</p>
    </div>
  );
};

export default ControlledInput;
