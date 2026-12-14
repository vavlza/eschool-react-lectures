import { Fragment, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';

// 1. Ручная разметка и .map()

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

// 2. Список объектов: filter().map()

const products = [
  { id: 1, make: 'Телевизор Samsung', category: 'tv', price: '50 000' },
  { id: 2, make: 'Телефон iPhone', category: 'phone', price: '90 000' },
  { id: 3, make: 'Ноутбук MacBook', category: 'laptop', price: '130 000' },
  { id: 4, make: 'Телевизор LG', category: 'tv', price: '40 000' },
  { id: 5, make: 'Телефон Pixel', category: 'phone', price: '70 000' },
];

const CATEGORIES = [
  { id: 'all', label: 'Все' },
  { id: 'tv', label: 'Телевизоры' },
  { id: 'phone', label: 'Телефоны' },
  { id: 'laptop', label: 'Ноутбуки' },
];

const ProductCard = ({ make, price }) => (
  <li className="flex justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
    <span>{make}</span>
    <span className="text-slate-500">{price} ₽</span>
  </li>
);

// Сначала отбираем нужные объекты, затем каждый превращаем в компонент
const ProductGrid = ({ category }) => (
  <ul className="flex flex-col gap-2">
    {products
      .filter((product) => category === 'all' || product.category === category)
      .map((product) => (
        <ProductCard key={product.id} make={product.make} price={product.price} />
      ))}
  </ul>
);

const ListFilter = () => {
  const [category, setCategory] = useState('tv');

  return (
    <Card>
      <Row className="mb-3" wrap>
        {CATEGORIES.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={category === item.id ? 'primary' : 'secondary'}
            onClick={() => setCategory(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </Row>
      <ProductGrid category={category} />
    </Card>
  );
};

// 3. Несколько элементов на пункт списка

const PRODUCTS = [
  { id: 'p1', name: 'Ноутбук', price: 85000 },
  { id: 'p2', name: 'Клавиатура', price: 5000 },
  { id: 'p3', name: 'Мышь', price: 3000 },
];

// Один товар — два соседних <li>. Обёртка-div внутри <ul> была бы невалидной,
// а сокращённой записи <></> нельзя передать key
const PriceList = ({ products }) => (
  <ul className="list-disc pl-5 text-sm">
    {products.map((product) => (
      <Fragment key={product.id}>
        <li>{product.name}</li>
        <li className="list-none text-slate-500">{product.price.toLocaleString('ru-RU')} ₽</li>
      </Fragment>
    ))}
  </ul>
);

const FragmentKey = () => {
  const [items, setItems] = useState(PRODUCTS);

  return (
    <Card>
      <Row className="mb-3">
        <Button size="sm" variant="secondary" onClick={() => setItems(items.slice(1))}>
          Удалить первый
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setItems(PRODUCTS)}>
          Восстановить
        </Button>
      </Row>
      <PriceList products={items} />
    </Card>
  );
};

const Lists = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Ручная разметка и .map()
      </h2>
      <ListMap />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Список объектов: filter().map()
      </h2>
      <ListFilter />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Несколько элементов на пункт списка
      </h2>
      <FragmentKey />
    </section>
  </div>
);

export default Lists;
