import { useState } from 'react';

// 💀 Пропс меняют напрямую
const Greeter = (props) => {
  props.name = 'Мир';
  return <p>Привет, {props.name}</p>;
};

// 💀 Стейт меняют напрямую, минуя сеттер
const BadCounter = () => {
  let [count] = useState(0);
  return (
    <button
      type="button"
      className="btn self-start"
      onClick={() => {
        count += 1;
      }}
    >
      Your count is: {count}
    </button>
  );
};

const RuleNoMutation = () => {
  const [writeToProps, setWriteToProps] = useState(false);
  const [ticks, setTicks] = useState(0);

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="card flex flex-col gap-3">
        <p className="muted">Пропс меняют напрямую</p>
        {/* В разработке React замораживает пропсы, поэтому запись падает с ошибкой */}
        {writeToProps ? (
          <Greeter name="Аня" />
        ) : (
          <button
            type="button"
            className="btn-secondary self-start"
            onClick={() => setWriteToProps(true)}
          >
            Запустить Greeter
          </button>
        )}
      </div>

      <div className="card flex flex-col gap-3">
        <p className="muted">Стейт меняют напрямую, без сеттера</p>
        <BadCounter />
        <button
          type="button"
          className="btn-secondary self-start"
          onClick={() => setTicks(ticks + 1)}
        >
          Перерисовать родителя: {ticks}
        </button>
      </div>
    </div>
  );
};

export default RuleNoMutation;
