import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const Branch = ({ name, children }) => {
  console.log(`render ${name}`);
  return (
    <FlashingCard code title={name}>
      <div className="flex gap-3">{children}</div>
    </FlashingCard>
  );
};

const Leaf = ({ name }) => {
  const [count, setCount] = useState(0);
  console.log(`render ${name}`);

  return (
    <FlashingCard code title={name}>
      <Button size="sm" variant="secondary" onClick={() => setCount(count + 1)}>
        Count: {count}
      </Button>
    </FlashingCard>
  );
};

const Tree = () => {
  const [tick, setTick] = useState(0);
  console.log('render Root');

  return (
    <Card>
      <Stack>
        <Row wrap>
          <Button onClick={() => setTick(tick + 1)}>Перерисовать корень: {tick}</Button>
        </Row>
        <FlashingCard code title="Root">
          <div className="flex gap-3">
            <Branch name="Left">
              <Leaf name="Leaf A" />
              <Leaf name="Leaf B" />
            </Branch>
            <Branch name="Right">
              <Leaf name="Leaf C" />
            </Branch>
          </div>
        </FlashingCard>
      </Stack>
    </Card>
  );
};

const FiberTraversal = () => (
  <div className="flex flex-col gap-4">
    <Tree />
    <Card>
      <Stack>
        <Text>
          Откройте консоль. «Перерисовать корень» запускает обход сверху вниз, слева направо: Root →
          Left → Leaf A → Leaf B → Right → Leaf C. Все карточки вспыхивают, потому что рендер
          родителя запускает рендер потомков.
        </Text>
        <Text>
          Кнопка Count внутри листа меняет стейт только этого узла: в консоли появится один лог, а
          вспыхнет только сам лист. Остальные узлы не рендерятся.
        </Text>
      </Stack>
    </Card>
  </div>
);

export default FiberTraversal;
