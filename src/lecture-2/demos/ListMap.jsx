import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';

// Разметка расписана руками: она не узнает о четвёртом фрукте
const NaiveList = ({ fruit }) => (
  <ul className="list-disc pl-5 text-sm">
    <li>{fruit[0]}</li>
    <li>{fruit[1]}</li>
    <li>{fruit[2]}</li>
  </ul>
);

// Разметка одна, количество элементов зависит от данных
const List = ({ fruit }) => (
  <ul className="list-disc pl-5 text-sm">
    {fruit.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

const ListMap = () => {
  const [fruit, setFruit] = useState(['яблоко', 'банан', 'апельсин']);

  const addFruit = () => setFruit([...fruit, `фрукт №${fruit.length - 2}`]);

  return (
    <div className="flex flex-col gap-4">
      <Button className="self-start" onClick={addFruit}>
        Добавить фрукт
      </Button>
      <div className="grid grid-cols-2 gap-4">
        <Card title="Вручную">
          <NaiveList fruit={fruit} />
        </Card>
        <Card title="Через map">
          <List fruit={fruit} />
        </Card>
      </div>
    </div>
  );
};

export default ListMap;
