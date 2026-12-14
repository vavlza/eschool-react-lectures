import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';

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

const KeyIndex = () => {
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

export default KeyIndex;
