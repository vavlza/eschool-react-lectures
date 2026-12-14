import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';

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

export default ListFilter;
