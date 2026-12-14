import { Fragment, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';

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
  const [products, setProducts] = useState(PRODUCTS);

  return (
    <Card>
      <Row className="mb-3">
        <Button size="sm" variant="secondary" onClick={() => setProducts(products.slice(1))}>
          Удалить первый
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setProducts(PRODUCTS)}>
          Восстановить
        </Button>
      </Row>
      <PriceList products={products} />
    </Card>
  );
};

export default FragmentKey;
