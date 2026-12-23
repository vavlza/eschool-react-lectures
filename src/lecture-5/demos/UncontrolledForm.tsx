import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Button from '../../ui/Button';
import FlashingCard from '../../ui/FlashingCard';
import Row from '../../ui/Row';
import Text from '../../ui/Text';
import JsonView from '../support/JsonView';
import PartLayout from '../support/PartLayout';
import RenderCount from '../support/RenderCount';

// Часть 1: минимальная неуправляемая форма
// У полей нет value и onChange: значение живёт в DOM. defaultValue задаёт стартовый текст и читается
// только при первом рендере. Пока пользователь печатает, React не знает о значениях и не рендерит
// компонент — счётчик стоит на месте. В момент отправки значения читаются из ref

const RefForm = () => {
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [submitted, setSubmitted] = useState<{ name: string; email: string } | null>(null);

  console.log('рендер <RefForm />');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // К моменту отправки input уже в DOM, поэтому ref.current заполнен. TypeScript этого не знает:
    // у current тип HTMLInputElement | null, и «!» снимает null
    setSubmitted({ name: nameRef.current!.value, email: emailRef.current!.value });
  };

  return (
    <PartLayout
      side={
        <>
          <RenderCount />
          <Text>
            Печатайте: карточка не вспыхивает, счётчик не растёт. «Записать в DOM» меняет текст в
            поле без всякого стейта и рендера — и результат виден только после «Отправить».
            «form.reset()» возвращает defaultValue и очищает пустые поля.
          </Text>
          <JsonView value={submitted} />
        </>
      }
    >
      <FlashingCard title="Форма регистрации">
        <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Имя
            <input ref={nameRef} className="input" name="name" defaultValue="Иван" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Email
            <input ref={emailRef} className="input" name="email" type="email" />
          </label>
          <Row className="mt-1" wrap>
            <Button type="submit">Отправить</Button>
            <Button variant="secondary" onClick={() => formRef.current!.reset()}>
              form.reset()
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                nameRef.current!.value = 'Привет из DOM';
              }}
            >
              Записать в DOM
            </Button>
          </Row>
        </form>
      </FlashingCard>
    </PartLayout>
  );
};

// Часть 2: FormData — значения всех полей разом
// FormData собирает в объект всё, что лежит в форме с атрибутом name: ref на каждое поле не нужен.
// В FormData неотмеченный чекбокс отсутствует, а все значения — строки, даже у type="number"

const FormDataForm = () => {
  const [submitted, setSubmitted] = useState<Record<string, FormDataEntryValue> | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // event.currentTarget — сам <form>
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setSubmitted(data);
  };

  return (
    <PartLayout
      side={
        <>
          <RenderCount />
          <Text>
            Заполните форму и отправьте: в данные попадут только поля с name. Снимите галочку и
            отправите снова — ключа agree в объекте не будет. Возраст придёт строкой: «18», а не 18.
          </Text>
          <JsonView value={submitted} />
        </>
      }
    >
      <FlashingCard title="Форма регистрации">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Имя
            <input className="input" name="name" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Email
            <input className="input" name="email" type="email" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Возраст
            <input className="input" name="age" type="number" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Пароль
            <input className="input" name="password" type="password" />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="agree" defaultChecked />
            Соглашаюсь с условиями
          </label>
          <p className="muted">
            Поле без name:
            <input className="input mt-1 w-full" placeholder="в FormData не попадёт" />
          </p>
          <Row className="mt-1">
            <Button type="submit">Отправить</Button>
          </Row>
        </form>
      </FlashingCard>
    </PartLayout>
  );
};

// Часть 3: нативная валидация браузера
// Атрибуты required, minLength, min и type="email" — уже правила валидации: браузер сам не отправит
// форму и покажет сообщения. Свои сообщения и стили к ним не прикрутить, а кросс-поля браузер не знает:
// о них нужно сообщить через setCustomValidity. noValidate отключает проверку — тогда валидировать
// нужно самому, вызовом reportValidity()

const NativeValidationForm = () => {
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [noValidate, setNoValidate] = useState(false);
  const [blocked, setBlocked] = useState(0);
  const [submitted, setSubmitted] = useState<Record<string, FormDataEntryValue> | null>(null);

  // Сравнить пароли и записать результат прямо в DOM — стейт и рендер не нужны.
  // Пустая строка снимает ошибку: иначе поле навсегда останется невалидным
  const checkPasswords = () => {
    const confirm = confirmRef.current!;
    confirm.setCustomValidity(
      confirm.value !== passwordRef.current!.value ? 'Пароли не совпадают' : ''
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Сюда попадаем и с noValidate: тогда браузер не проверял форму сам, делаем это вручную.
    // reportValidity показывает сообщения и возвращает false, если форма невалидна
    if (!event.currentTarget.reportValidity()) {
      setBlocked((count) => count + 1);
      return;
    }
    setSubmitted(Object.fromEntries(new FormData(event.currentTarget)));
  };

  return (
    <PartLayout
      side={
        <>
          <RenderCount />
          <Text>
            Отправьте пустую форму — браузер покажет свои сообщения. Введите разные пароли,
            отправьте и посмотрите сообщение у второго поля. Включите noValidate: при отправке форму
            проверит наш код, тот же reportValidity(). Счётчик считает отправки, которые не прошли
            проверку: {blocked}.
          </Text>
          <JsonView value={submitted} />
        </>
      }
    >
      <FlashingCard title="Форма регистрации">
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          onReset={checkPasswords}
          noValidate={noValidate}
          className="flex flex-col gap-3"
        >
          <label className="flex flex-col gap-1 text-sm">
            Имя
            <input className="input" name="name" required minLength={2} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Email
            <input className="input" name="email" type="email" required />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Возраст
            <input className="input" name="age" type="number" min={18} required />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Пароль
            <input
              ref={passwordRef}
              className="input"
              name="password"
              type="password"
              minLength={8}
              onInput={checkPasswords}
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Пароль ещё раз
            <input
              ref={confirmRef}
              className="input"
              name="confirm"
              type="password"
              onInput={checkPasswords}
              required
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="agree" required />
            Соглашаюсь с условиями
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={noValidate}
              onChange={(event) => setNoValidate(event.target.checked)}
            />
            Проверять вручную (noValidate)
          </label>
          <Row className="mt-1">
            <Button type="submit">Отправить</Button>
            <Button variant="secondary" onClick={() => formRef.current!.reset()}>
              form.reset()
            </Button>
          </Row>
        </form>
      </FlashingCard>
    </PartLayout>
  );
};

// Часть 4: цена — реакция на ввод
// Подсказку «пароли совпадают» из DOM не показать: чтобы сравнивать два поля на каждом символе,
// значения нужно где-то хранить и вызывать рендер. То есть опять стейт — и поля фактически
// становятся управляемыми

const LiveHint = () => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const match = confirm !== '' && password === confirm;

  console.log('рендер <LiveHint />');

  return (
    <PartLayout
      side={
        <>
          <RenderCount />
          <Text>
            Та же форма, но с живой подсказкой: печатайте и смотрите, как вспыхивает карточка.
            Реакция на каждый символ стоит рендера — независимо от того, пишем мы его руками или
            берём библиотеку.
          </Text>
        </>
      }
    >
      <FlashingCard title="Форма регистрации">
        <form className="flex flex-col gap-3" onSubmit={(event) => event.preventDefault()}>
          <label className="flex flex-col gap-1 text-sm">
            Пароль
            <input
              className="input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Пароль ещё раз
            <input
              className="input"
              type="password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </label>
          <Text className={match ? 'text-emerald-600' : undefined}>
            {confirm === ''
              ? 'Введите пароль ещё раз'
              : match
                ? 'Пароли совпадают'
                : 'Пароли не совпадают'}
          </Text>
        </form>
      </FlashingCard>
    </PartLayout>
  );
};

const UncontrolledForm = () => (
  <div className="flex flex-col gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        ref: значение в DOM
      </h2>
      <RefForm />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        FormData: все поля разом
      </h2>
      <FormDataForm />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Нативная валидация браузера
      </h2>
      <NativeValidationForm />
    </section>
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Цена: реакция на ввод
      </h2>
      <LiveHint />
    </section>
    <Text className="max-w-3xl">
      Неуправляемая форма короче и не рендерится на каждый символ, но всё, что зависит от значений
      во время ввода — подсказки, валидация на лету, зависимые поля, — приходится дописывать руками
      через стейт.
    </Text>
  </div>
);

export default UncontrolledForm;
