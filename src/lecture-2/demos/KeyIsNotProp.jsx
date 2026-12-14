import Card from '../../ui/Card.jsx';

const items = [
  { id: 'a', name: 'Первый' },
  { id: 'b', name: 'Вторый' },
];

// key React забирает себе: в пропсы компонента он не попадает
const Item = (props) => (
  <li>
    name: {props.name}, props.key: {String(props.key)}
  </li>
);

// Если id нужен внутри компонента, его передают отдельным пропсом
const ItemWithId = (props) => (
  <li>
    name: {props.name}, props.id: {props.id}
  </li>
);

const KeyIsNotProp = () => (
  <div className="grid grid-cols-2 gap-4">
    <Card code title="<Item key={item.id} name={item.name} />">
      <ul className="list-disc pl-5 text-sm">
        {items.map((item) => (
          <Item key={item.id} name={item.name} />
        ))}
      </ul>
    </Card>
    <Card code title="<Item key={item.id} id={item.id} name={item.name} />">
      <ul className="list-disc pl-5 text-sm">
        {items.map((item) => (
          <ItemWithId key={item.id} id={item.id} name={item.name} />
        ))}
      </ul>
    </Card>
  </div>
);

export default KeyIsNotProp;
