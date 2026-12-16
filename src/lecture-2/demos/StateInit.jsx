import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';
import FlashingCard from '../../ui/FlashingCard.jsx';

const callsMap = {};

const createState = (kind) => {
  callsMap[kind] = (callsMap[kind] || 0) + 1;
  const value = Math.floor(Math.random() * 1000);
  console.log(`called: ${callsMap[kind]}; times called ${kind}; current call value: ${value}`);
  return value;
};

const StateInit = () => {
  const [tick, setTick] = useState(0);
  const [eager] = useState(createState('eager'));
  const [lazy] = useState(() => createState('lazy'));

  return (
    <Card>
      <FlashingCard>
        <Stack>
          <Button className="self-start" onClick={() => setTick(tick + 1)}>
            Перерисовать: {tick}
          </Button>
          <Text>
            useState(createId()): id = {eager}
          </Text>
          <Text>
            useState(() =&gt; createId()): id = {lazy}
          </Text>
        </Stack>
      </FlashingCard>
    </Card>
  );
};

export default StateInit;
