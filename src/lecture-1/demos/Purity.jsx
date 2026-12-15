import { useState } from 'react';
import FlashingCard from '../../ui/FlashingCard';

let cups = 0;

// 💀 Компонент меняет внешнюю переменную: с каждым рендером номер растёт
const ImpureCup = ({ guest }) => {
  cups += 1;
  return (
    <li>
      Чай для {guest}, чашка №{cups}
    </li>
  );
};

// 💀 Результат зависит не от пропсов, а от момента, когда выполнился рендер
const ImpureRandom = () => <p>Случайное число: {Math.random()}</p>;

const Cup = ({ guest, number }) => (
  <li>
    Чай для {guest}, чашка №{number}
  </li>
);

const Purity = () => {
  const [ticks, setTicks] = useState(0);

  return (
    <div className="flex flex-col gap-4">
      <button type="button" className="btn self-start" onClick={() => setTicks(ticks + 1)}>
        Перерисовать: {ticks}
      </button>

      <div className="grid grid-cols-2 gap-4">
        <FlashingCard className="card flex flex-col gap-2">
          <p className="muted">Нечистые компоненты</p>
          <ul className="list-disc pl-5 text-sm">
            <ImpureCup guest="Аня" />
            <ImpureCup guest="Борис" />
            <ImpureCup guest="Вика" />
          </ul>
          <ImpureRandom />
        </FlashingCard>

        <FlashingCard className="card flex flex-col gap-2">
          <p className="muted">Чистые компоненты</p>
          <ul className="list-disc pl-5 text-sm">
            <Cup guest="Аня" number={1} />
            <Cup guest="Борис" number={2} />
            <Cup guest="Вика" number={3} />
          </ul>
        </FlashingCard>
      </div>
    </div>
  );
};

export default Purity;
