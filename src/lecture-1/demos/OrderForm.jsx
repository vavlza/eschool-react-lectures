import { useState } from 'react';
import clsx from 'clsx';

// ---------- Данные ----------

const initialOrder = {
  laptops: [
    {
      id: 'macbook',
      name: 'MacBook Air',
      price: 129990,
      qty: 0,
      option: false,
      optionLabel: 'Гарантия на 2 года',
      optionPrice: 19990,
    },
    {
      id: 'thinkpad',
      name: 'ThinkPad X1',
      price: 169990,
      qty: 0,
      option: false,
      optionLabel: 'Гарантия на 2 года',
      optionPrice: 24990,
    },
  ],
  accessories: [
    {
      id: 'mouse',
      name: 'Мышь',
      price: 3990,
      qty: 0,
      option: false,
      optionLabel: 'Беспроводная',
      optionPrice: 1000,
    },
    {
      id: 'keyboard',
      name: 'Клавиатура',
      price: 7990,
      qty: 0,
      option: false,
      optionLabel: 'Подсветка',
      optionPrice: 2000,
    },
  ],
  delivery: { courier: false, floor: false, loaders: 0, pickup: false },
};

const format = (value) => `${value.toLocaleString('ru-RU')} ₽`;

const productSum = (product) =>
  product.qty * (product.price + (product.option ? product.optionPrice : 0));

const changedFields = (product, initial) =>
  Number(product.qty !== initial.qty) + Number(product.option !== initial.option);

const productsTotal = (products) => products.reduce((sum, product) => sum + productSum(product), 0);

const deliveryTotal = (delivery) =>
  (delivery.courier ? 490 : 0) + (delivery.floor ? 300 : 0) + delivery.loaders * 500;

// ---------- Компоненты ----------

const BUTTON_VARIANTS = {
  primary: 'bg-sky-600 text-white hover:bg-sky-700',
  secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
  link: 'text-sky-600 hover:underline',
};

const BUTTON_SIZES = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-4 py-2 text-sm',
};

const Button = ({ variant = 'primary', size = 'md', className, ...props }) => (
  <button
    type="button"
    className={clsx(
      'cursor-pointer rounded-lg font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40',
      BUTTON_VARIANTS[variant],
      BUTTON_SIZES[size],
      className
    )}
    {...props}
  />
);

const Counter = ({ value, onChange }) => (
  <div className="flex items-center gap-2">
    <Button variant="secondary" size="sm" onClick={() => onChange(Math.max(0, value - 1))}>
      −
    </Button>
    <span className="w-6 text-center tabular-nums">{value}</span>
    <Button variant="secondary" size="sm" onClick={() => onChange(value + 1)}>
      +
    </Button>
  </div>
);

// Отступы чекбокса оставляем браузерными: Tailwind их сбрасывает
const Checkbox = ({ checked, onChange, children }) => (
  <label className="flex items-center gap-2 text-sm/normal">
    <input
      type="checkbox"
      className="m-[3px] ml-1"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
    />
    {children}
  </label>
);

const Section = ({ title, changed, total, onReset, children }) => (
  <section className="rounded-xl border border-slate-200 bg-white p-4">
    <header className="mb-3 flex items-center gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">изменено: {changed}</span>
      <span className="text-sm/normal text-slate-500 tabular-nums">{format(total)}</span>
      <Button variant="secondary" size="sm" className="ml-auto" onClick={onReset}>
        Сбросить раздел
      </Button>
    </header>
    {children}
  </section>
);

const ProductCard = ({ product, initial, onChange, onReset }) => {
  const changed = changedFields(product, initial) > 0;

  return (
    <article
      className={clsx(
        'mb-3 rounded-lg border p-3 last:mb-0',
        changed ? 'border-sky-300 bg-sky-50' : 'border-slate-200'
      )}
    >
      <header className="mb-2 flex items-center gap-3">
        <span className="font-medium">{product.name}</span>
        <span className="text-sm/normal text-slate-500">{format(product.price)}</span>
        <span className="ml-auto text-sm/normal tabular-nums">{format(productSum(product))}</span>
        <Button variant="link" size="sm" onClick={onReset}>
          Сбросить
        </Button>
      </header>
      <Counter value={product.qty} onChange={(qty) => onChange({ qty })} />
      <div className="mt-2">
        <Checkbox checked={product.option} onChange={(option) => onChange({ option })}>
          {product.optionLabel} (+{format(product.optionPrice)})
        </Checkbox>
      </div>
    </article>
  );
};

const ProductSection = ({ title, products, initial, onChange, onReset }) => {
  const changed = products.reduce(
    (sum, product, index) => sum + changedFields(product, initial[index]),
    0
  );

  const patchProduct = (id, patch) =>
    onChange(products.map((product) => (product.id === id ? { ...product, ...patch } : product)));

  return (
    <Section title={title} changed={changed} total={productsTotal(products)} onReset={onReset}>
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          initial={initial[index]}
          onChange={(patch) => patchProduct(product.id, patch)}
          onReset={() => patchProduct(product.id, initial[index])}
        />
      ))}
    </Section>
  );
};

const DeliverySection = ({ delivery, onChange, onReset }) => {
  const changed =
    ['courier', 'floor', 'pickup'].filter((name) => delivery[name]).length +
    Number(delivery.loaders > 0);

  return (
    <Section title="Доставка" changed={changed} total={deliveryTotal(delivery)} onReset={onReset}>
      <Checkbox checked={delivery.courier} onChange={(courier) => onChange({ courier })}>
        Курьером (+490 ₽)
      </Checkbox>
      {delivery.courier && (
        <div className="my-2 ml-6 flex flex-col gap-2 border-l-2 border-slate-200 pl-4">
          <Checkbox checked={delivery.floor} onChange={(floor) => onChange({ floor })}>
            Поднять на этаж (+300 ₽)
          </Checkbox>
          <div className="flex items-center gap-3 text-sm/normal">
            <Counter value={delivery.loaders} onChange={(loaders) => onChange({ loaders })} />
            <span>Грузчики (+500 ₽ за человека)</span>
          </div>
        </div>
      )}
      <div className="mt-2">
        <Checkbox checked={delivery.pickup} onChange={(pickup) => onChange({ pickup })}>
          Самовывоз
        </Checkbox>
      </div>
    </Section>
  );
};

const Summary = ({ order, onSubmit, onReset }) => {
  const products = [...order.laptops, ...order.accessories];
  const qty = products.reduce((sum, product) => sum + product.qty, 0);
  const options =
    products.filter((product) => product.option).length +
    ['courier', 'floor', 'pickup'].filter((name) => order.delivery[name]).length;
  const total =
    productsTotal(order.laptops) + productsTotal(order.accessories) + deliveryTotal(order.delivery);

  return (
    <section className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-sm">
        Товаров: <b>{qty}</b> · Опций: <b>{options}</b> · Итого: <b>{format(total)}</b>
      </p>
      <div className="ml-auto flex gap-2">
        <Button disabled={total === 0} onClick={onSubmit}>
          Отправить заказ
        </Button>
        <Button variant="secondary" onClick={onReset}>
          Сбросить всё
        </Button>
      </div>
    </section>
  );
};

// ---------- Форма ----------
// Всё состояние живёт здесь. Вниз уходят значения и колбэки, сбрасывать можно всё, раздел или один товар

const OrderForm = () => {
  const [order, setOrder] = useState(initialOrder);
  const [sent, setSent] = useState(false);

  const updateOrder = (nextOrder) => {
    setOrder(nextOrder);
    setSent(false);
  };

  const patchSection = (name, value) => updateOrder({ ...order, [name]: value });

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <h1 className="text-2xl font-bold">Оформление заказа</h1>

      <Summary
        order={order}
        onSubmit={() => setSent(true)}
        onReset={() => updateOrder(initialOrder)}
      />

      <ProductSection
        title="Ноутбуки"
        products={order.laptops}
        initial={initialOrder.laptops}
        onChange={(laptops) => patchSection('laptops', laptops)}
        onReset={() => patchSection('laptops', initialOrder.laptops)}
      />

      <ProductSection
        title="Аксессуары"
        products={order.accessories}
        initial={initialOrder.accessories}
        onChange={(accessories) => patchSection('accessories', accessories)}
        onReset={() => patchSection('accessories', initialOrder.accessories)}
      />

      <DeliverySection
        delivery={order.delivery}
        onChange={(patch) => patchSection('delivery', { ...order.delivery, ...patch })}
        onReset={() => patchSection('delivery', initialOrder.delivery)}
      />

      {sent && (
        // Моноширинный шрифт браузера: font-mono подставит другой
        <pre className="overflow-auto rounded-xl bg-slate-900 p-4 font-[monospace] text-xs leading-5 text-white">
          {JSON.stringify(order, null, 2)}
        </pre>
      )}
    </div>
  );
};

export default OrderForm;
