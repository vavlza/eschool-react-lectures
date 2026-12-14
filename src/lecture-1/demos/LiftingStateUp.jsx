import { useState } from 'react';

const FRUITS = ['apple', 'pear', 'orange'];

const Filter = ({ value, onChange }) => (
  <input
    className="input"
    value={value}
    placeholder="Фильтр"
    onChange={(event) => onChange(event.target.value)}
  />
);

const List = ({ filter, onReset }) => {
  const visible = FRUITS.filter((fruit) => (filter ? fruit.includes(filter) : true));

  return (
    <div className="flex flex-col gap-2">
      <ul className="list-disc pl-5 text-sm">
        {visible.map((fruit) => (
          <li key={fruit}>{fruit}</li>
        ))}
        {visible.length === 0 && <li>Ничего не найдено</li>}
      </ul>
      <button type="button" className="btn-secondary self-start" onClick={onReset}>
        Сбросить фильтр
      </button>
    </div>
  );
};

// Filter и List — соседи, напрямую друг с другом они не общаются.
// Общий стейт выносим в ближайшего общего родителя и передаём вниз
const LiftingStateUp = () => {
  const [filter, setFilter] = useState('');

  return (
    <div className="card flex flex-col gap-3">
      <Filter value={filter} onChange={setFilter} />
      <List filter={filter} onReset={() => setFilter('')} />
    </div>
  );
};

export default LiftingStateUp;
