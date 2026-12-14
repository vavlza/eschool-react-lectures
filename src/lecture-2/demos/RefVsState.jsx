import { useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const RefVsState = () => {
  const ref = useRef(0);
  const [count, setCount] = useState(0);

  return (
    <Card>
      <Stack>
        <Row wrap>
          <Button
            onClick={() => {
              ref.current += 1;
            }}
          >
            ref.current += 1
          </Button>
          <Button onClick={() => setCount(count + 1)}>setCount(count + 1)</Button>
        </Row>
        {/* Линтер ругается: ref.current читают во время рендера. Но иначе новое значение не показать */}
        <Text>
          ref.current: <b>{ref.current}</b>
        </Text>
        <Text>
          count: <b>{count}</b>
        </Text>
      </Stack>
    </Card>
  );
};

export default RefVsState;
