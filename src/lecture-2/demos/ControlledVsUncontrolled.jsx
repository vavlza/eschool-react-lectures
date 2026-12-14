import { useState } from 'react';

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
);

export default ControlledVsUncontrolled;
