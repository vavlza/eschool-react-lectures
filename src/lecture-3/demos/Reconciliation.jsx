import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

// Один и тот же тип, тот же key: React переиспользует Fiber-узел и его стейт
const InputField = () => {
  const [value, setValue] = useState('');

  return (
    <FlashingCard code title="<input>">
      <Stack>
        <input
          className="input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Введите текст"
        />
        <Text>value: {value || 'пусто'}</Text>
      </Stack>
    </FlashingCard>
  );
};

// Другой тип: поддерево всё равно уничтожается и создаётся заново
const TextAreaField = () => {
  const [value, setValue] = useState('');

  return (
    <FlashingCard code title="<textarea>">
      <Stack>
        <textarea
          className="input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Введите текст"
          rows={2}
        />
        <Text>value: {value || 'пусто'}</Text>
      </Stack>
    </FlashingCard>
  );
};

const SameTypeCard = () => {
  const [tick, setTick] = useState(0);

  return (
    <Card title="Тот же type, тот же key">
      <Stack>
        <Row>
          <Button size="sm" variant="secondary" onClick={() => setTick(tick + 1)}>
            Перерисовать родителя: {tick}
          </Button>
        </Row>
        <InputField />
        <Text>type и key не менялись, поэтому React переиспользовал узел и сохранил текст.</Text>
      </Stack>
    </Card>
  );
};

const TypeChangeCard = () => {
  const [multiline, setMultiline] = useState(false);

  return (
    <Card title="Разный type, тот же key">
      <Stack>
        <Row>
          <Button size="sm" variant="secondary" onClick={() => setMultiline(!multiline)}>
            {multiline ? 'Сменить на <input>' : 'Сменить на <textarea>'}
          </Button>
        </Row>
        {multiline ? <TextAreaField key="field" /> : <InputField key="field" />}
        <Text>key одинаковый, но type другой. React пересоздаёт поддерево, и текст пропадает.</Text>
      </Stack>
    </Card>
  );
};

const KeyedCounter = ({ id }) => {
  const [count, setCount] = useState(0);

  return (
    <FlashingCard code title={`key="${id}"`}>
      <Stack>
        <Text>
          Счётчик: <b>{count}</b>
        </Text>
        <Row>
          <Button size="sm" onClick={() => setCount(count + 1)}>
            +1
          </Button>
        </Row>
      </Stack>
    </FlashingCard>
  );
};

const KeyChangeCard = () => {
  const [keyId, setKeyId] = useState('a');
  const [tick, setTick] = useState(0);

  return (
    <Card title="Тот же type, новый key">
      <Stack>
        <Row wrap>
          <Button size="sm" variant="secondary" onClick={() => setTick(tick + 1)}>
            Перерисовать родителя: {tick}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setKeyId(keyId === 'a' ? 'b' : 'a')}>
            Сменить key: {keyId} → {keyId === 'a' ? 'b' : 'a'}
          </Button>
        </Row>
        <KeyedCounter key={keyId} id={keyId} />
        <Text>
          Перерисовка родителя сохраняет состояние. При смене key узел пересоздаётся вместе с
          состоянием.
        </Text>
      </Stack>
    </Card>
  );
};

const Reconciliation = () => (
  <div className="grid grid-cols-3 gap-4">
    <SameTypeCard />
    <TypeChangeCard />
    <KeyChangeCard />
  </div>
);

export default Reconciliation;
