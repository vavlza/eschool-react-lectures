import { useState } from 'react';
import type { ReactNode } from 'react';
import Button from '../../ui/Button';
import Card from '../../ui/Card';
import Row from '../../ui/Row';
import Stack from '../../ui/Stack';
import Text from '../../ui/Text';
import { ORDERS } from '../support/orders';
import type { Order } from '../support/orders';

type Ticket = { code: string; title: string };

const TICKETS: Ticket[] = [
  { code: 'ES-1', title: 'Не работает вход' },
  { code: 'ES-2', title: 'Как подключить шрифты?' },
];

// ----- Список без дженерика -----

// Компонент не знает тип элемента — колбэку идёт unknown.
const AnyList = ({
  items,
  renderItem,
}: {
  items: unknown[];
  renderItem: (item: unknown) => ReactNode;
}) => (
  <ul className="list-disc pl-5 text-sm">
    {items.map((item, index) => (
      <li key={index}>{renderItem(item)}</li>
    ))}
  </ul>
);

// as не проверяет: с билетами цена станет undefined молча.
const AnyListDemo = () => {
  const [source, setSource] = useState<'orders' | 'tickets'>('orders');

  return (
    <Card title="Без дженерика">
      <Stack>
        <Row wrap>
          <Button
            size="sm"
            variant={source === 'orders' ? 'primary' : 'secondary'}
            onClick={() => setSource('orders')}
          >
            заказы
          </Button>
          <Button
            size="sm"
            variant={source === 'tickets' ? 'primary' : 'secondary'}
            onClick={() => setSource('tickets')}
          >
            билеты
          </Button>
        </Row>
        <AnyList
          items={source === 'orders' ? ORDERS : TICKETS}
          renderItem={(item) => `${(item as Order).product} — ${(item as Order).amount} ₽`} // здесь item: unknown
        />
      </Stack>
    </Card>
  );
};

// ----- Дженерик-компонент -----

// T выводится из items и связывает все колбэки.
type ListProps<T> = {
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
}; // => { items: T[]; getKey: (item: T) => string; renderItem: (item: T) => ReactNode; }

// В .tsx у стрелки пишут <T,> — иначе <T> похоже на тег.
const List = <T,>({ items, getKey, renderItem }: ListProps<T>) => (
  <ul className="list-disc pl-5 text-sm">
    {items.map((item) => (
      <li key={getKey(item)}>{renderItem(item)}</li>
    ))}
  </ul>
); // => <T>({ items, getKey, renderItem }: ListProps<T>) => JSX.Element

// Один компонент — два элемента: order.amount есть, ticket.amount нет.
const ListDemo = () => (
  <Card title="Дженерик-компонент">
    <Stack>
      <List
        items={ORDERS}
        getKey={(order) => String(order.id)}
        renderItem={(order) => `${order.product} — ${order.amount} ₽`} // здесь order: Order
      />
      <List
        items={TICKETS}
        getKey={(ticket) => ticket.code}
        renderItem={(ticket) => `${ticket.code}: ${ticket.title}`} // здесь ticket: Ticket
      />
    </Stack>
  </Card>
);

const GenericList = () => (
  <Stack gap="gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Список без дженерика
      </h2>
      <AnyListDemo />
    </section>

    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Дженерик-компонент
      </h2>
      <ListDemo />
    </section>

    <Text>
      Тип можно указать и явно:{' '}
      <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">
        {'<List<Order> items={ORDERS} getKey={…} renderItem={…} />'}
      </code>{' '}
      Обычно это не нужно: T выводится из пропсов.
    </Text>
  </Stack>
);

export default GenericList;
