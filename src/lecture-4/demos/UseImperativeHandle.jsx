import { useImperativeHandle, useRef, useState } from 'react';
import Button from '../../ui/Button.jsx';
import Card from '../../ui/Card.jsx';
import Row from '../../ui/Row.jsx';
import Stack from '../../ui/Stack.jsx';
import Text from '../../ui/Text.jsx';
import wait from '../../utils/wait.js';

const ProfileForm = ({ ref }) => {
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState(null);

  // Методы читают name и email из замыкания, поэтому deps — [name, email]:
  // хэндл пересоздаётся при каждом изменении полей
  useImperativeHandle(
    ref,
    () => ({
      focus() {
        if (!name) {
          nameRef.current.focus();
        } else if (!email) {
          emailRef.current.focus();
        } else {
          nameRef.current.focus();
        }
      },
      clear() {
        setName('');
        setEmail('');
        setSaved(null);
        nameRef.current.focus();
      },
      async submit() {
        if (!name.trim() || !email.trim()) {
          return { ok: false, error: 'заполните оба поля' };
        }
        await wait(800);
        setSaved({ name, email });
        return { ok: true, name, email };
      },
    }),
    [name, email]
  );

  return (
    <Stack>
      <Row wrap>
        <input
          ref={nameRef}
          className="input min-w-0 flex-1"
          placeholder="Имя"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <input
          ref={emailRef}
          className="input min-w-0 flex-1"
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </Row>
      {saved ? (
        <Text className="text-emerald-600">
          Сохранено: {saved.name} · {saved.email}
        </Text>
      ) : (
        <Text>Поля и их стейт — внутри формы, родитель их не видит.</Text>
      )}
    </Stack>
  );
};

const UseImperativeHandle = () => {
  const formRef = useRef(null);
  const [result, setResult] = useState(null);
  const [inside, setInside] = useState('—');
  const [pending, setPending] = useState(false);

  const submit = async () => {
    setPending(true);
    setResult(await formRef.current.submit());
    setPending(false);
  };

  return (
    <Card title="ProfileForm: focus, clear, submit">
      <Stack>
        <Text>
          Кнопки — у родителя, поля и их стейт — внутри ProfileForm. Родитель управляет формой
          только через три метода, которые она сама показала в ref.current: focus() ставит фокус на
          первое незаполненное поле, clear() очищает, а submit() — обычная async-функция: возвращает
          результат родителю и рисует «Сохранено» внутри формы.
        </Text>
        <Row wrap>
          <Button size="sm" onClick={() => formRef.current.focus()}>
            formRef.current.focus()
          </Button>
          <Button size="sm" variant="secondary" onClick={() => formRef.current.clear()}>
            .clear()
          </Button>
          <Button size="sm" onClick={submit} disabled={pending}>
            {pending ? '.submit()…' : '.submit()'}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setInside(Object.keys(formRef.current).join(', '))}
          >
            что в ref.current?
          </Button>
        </Row>
        <Text className="font-mono text-xs">в ref.current: {inside}</Text>
        <pre className="overflow-auto rounded-lg bg-slate-900 p-3 font-[monospace] text-xs leading-5 text-white">
          {`useImperativeHandle(ref, () => ({ focus, clear, submit }), [name, email])`}
        </pre>
        <div className="highlight">
          <ProfileForm ref={formRef} />
        </div>
        {result && (
          <Text className={`font-mono text-xs ${result.ok ? 'text-emerald-600' : 'text-red-600'}`}>
            submit() вернул: {JSON.stringify(result)}
          </Text>
        )}
        <Text>
          Ни value полей, ни DOM-узлов внутри формы в ref.current нет: родитель получает ровно тот
          API, который форма решила показать. Так строят императивные API у переиспользуемых
          компонентов: focus() у модалки, play() и pause() у плеера — вместо того чтобы выносить
          весь их стейт наверх.
        </Text>
      </Stack>
    </Card>
  );
};

export default UseImperativeHandle;
