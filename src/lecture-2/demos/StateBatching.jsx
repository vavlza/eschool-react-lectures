import { useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';

const StateBatching = () => {
  const [color, setColor] = useState('чёрный');

  console.log('рендер <StateBatching />');

  const withValues = () => {
    setColor('русый');
    setColor('рыжий');
    setColor('блонд');
  };

  const withUpdaters = () => {
    setColor((current) => `${current} → русый`);
    setColor((current) => `${current} → рыжий`);
    setColor((current) => `${current} → блонд`);
  };

  return (
    <Card>
      <Stack>
        <Row>
          <Button onClick={withValues}>Три значения</Button>
          <Button onClick={withUpdaters}>Три updater’а</Button>
          <Button variant="secondary" onClick={() => setColor('чёрный')}>
            Сброс
          </Button>
        </Row>
        <Text>
          Цвет: <b>{color}</b>
        </Text>
      </Stack>
    </Card>
  );
};

export default StateBatching;
