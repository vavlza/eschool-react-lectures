import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';

// У «Клавиатуры» и «Мыши» одинаковый id
const PRODUCTS = [
  { id: 'p1', name: 'Ноутбук', price: 85000 },
  { id: 'p2', name: 'Клавиатура', price: 5000 },
  { id: 'p2', name: 'Мышь', price: 3000 },
];

// Исправленный список: меняется только key мыши, остальные остаются на своих местах
const UNIQUE_PRODUCTS = PRODUCTS.map((product, index) =>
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
const ProductRow = ({ id, name, price, bad }) => (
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

const KeyDuplicate = () => {
  const [firstHidden, setFirstHidden] = useState(false);
  const [unique, setUnique] = useState(false);

  const products = (unique ? UNIQUE_PRODUCTS : PRODUCTS).slice(firstHidden ? 1 : 0);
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
          <ProductRow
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

export default KeyDuplicate;
