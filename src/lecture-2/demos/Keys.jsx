import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';

const PRODUCTS = [
  { id: 'p1', name: 'Ноутбук', price: 85000 },
  { id: 'p2', name: 'Клавиатура', price: 5000 },
  { id: 'p3', name: 'Мышь', price: 3000 },
  { id: 'p4', name: 'Монитор', price: 42000 },
];

// Состояние живёт внутри самого элемента списка
const ProductRow = ({ name, price }) => {
  const [count, setCount] = useState(0);

  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
      <span className="flex-1">{name}</span>
      <span className="text-slate-500 tabular-nums">{price.toLocaleString('ru-RU')} ₽</span>
      <Button size="sm" variant="secondary" onClick={() => setCount(count + 1)}>
        В корзину: {count}
      </Button>
    </div>
  );
};

const IdVsIndex = () => {
  const [products, setProducts] = useState(PRODUCTS);

  return (
    <Stack>
      <Row wrap>
        <Button size="sm" onClick={() => setProducts([...products].reverse())}>
          Развернуть порядок
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setProducts(products.slice(1))}>
          Удалить первый
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setProducts(PRODUCTS)}>
          Восстановить
        </Button>
      </Row>

      <div className="grid grid-cols-2 gap-4">
        <Card code title="key={product.id}">
          <Stack gap="gap-2">
            {products.map((product) => (
              <ProductRow key={product.id} name={product.name} price={product.price} />
            ))}
          </Stack>
        </Card>

        <Card code title="key={index}">
          <Stack gap="gap-2">
            {products.map((product, index) => (
              <ProductRow key={index} name={product.name} price={product.price} />
            ))}
          </Stack>
        </Card>
      </div>
    </Stack>
  );
};

const IdKeyCard = () => {
  const [tick, setTick] = useState(0);

  return (
    <FlashingCard code title="key={product.id}">
      <Button className="mb-2 self-start" size="sm" onClick={() => setTick(tick + 1)}>
        Перерисовать родителя: {tick}
      </Button>
      <Stack gap="gap-2">
        {PRODUCTS.map((product) => (
          <ProductRow key={product.id} name={product.name} price={product.price} />
        ))}
      </Stack>
    </FlashingCard>
  );
};

const RandomKeyCard = () => {
  const [tick, setTick] = useState(0);

  return (
    <FlashingCard code title="key={Math.random()}">
      <Button className="mb-2 self-start" size="sm" onClick={() => setTick(tick + 1)}>
        Перерисовать родителя: {tick}
      </Button>
      <Stack gap="gap-2">
        {/* 💀 Новый key при каждом рендере: для React это другие элементы, он пересоздаёт их вместе со стейтом */}
        {PRODUCTS.map((product) => (
          <ProductRow key={Math.random()} name={product.name} price={product.price} />
        ))}
      </Stack>
    </FlashingCard>
  );
};

const RandomKey = () => (
  <div className="grid grid-cols-2 gap-4">
    <IdKeyCard />
    <RandomKeyCard />
  </div>
);

const DUPLICATE_PRODUCTS = [
  { id: 'p1', name: 'Ноутбук', price: 85000 },
  { id: 'p2', name: 'Клавиатура', price: 5000 },
  { id: 'p2', name: 'Мышь', price: 3000 },
];

const UNIQUE_PRODUCTS = DUPLICATE_PRODUCTS.map((product, index) =>
  index === 2 ? { ...product, id: 'p3' } : product
);

const Counter = () => {
  const [count, setCount] = useState(0);

  return (
    <Button size="sm" variant="secondary" onClick={() => setCount(count + 1)}>
      В корзину: {count}
    </Button>
  );
};

// Счётчик живёт внутри строки. В теге показан key строки
const KeyedProductRow = ({ id, name, price, bad }) => (
  <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
    <code
      className={`rounded px-1.5 py-0.5 text-xs ${bad ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}
    >
      {id}
    </code>
    <span className="flex-1">{name}</span>
    <span className="text-slate-500 tabular-nums">{price.toLocaleString('ru-RU')} ₽</span>
    <Counter />
  </div>
);

const DuplicateKeys = () => {
  const [firstHidden, setFirstHidden] = useState(false);
  const [unique, setUnique] = useState(false);

  const products = (unique ? UNIQUE_PRODUCTS : DUPLICATE_PRODUCTS).slice(firstHidden ? 1 : 0);
  const hasDuplicate = new Set(products.map((product) => product.id)).size !== products.length;

  return (
    <Stack>
      <Row wrap>
        <Button size="sm" onClick={() => setFirstHidden(!firstHidden)}>
          {firstHidden ? 'Вернуть первый' : 'Удалить первый'}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setUnique(!unique)}>
          {unique ? 'Вернуть дубликат' : 'Сделать key уникальными'}
        </Button>
      </Row>

      {/* После дубликатов список пересоздаём: иначе он остаётся сломанным даже с верными key */}
      <Stack key={unique ? 'unique' : 'duplicate'} gap="gap-2">
        {products.map((product) => (
          <KeyedProductRow
            key={product.id}
            id={product.id}
            name={product.name}
            price={product.price}
            bad={hasDuplicate}
          />
        ))}
      </Stack>
    </Stack>
  );
};

const Keys = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        key: id или index
      </h2>
      <IdVsIndex />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        key: Math.random()
      </h2>
      <RandomKey />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Дубликаты key
      </h2>
      <DuplicateKeys />
    </section>
  </div>
);

export default Keys;
