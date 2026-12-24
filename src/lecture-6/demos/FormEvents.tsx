import { useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import Button from '../../ui/Button';
import Card from '../../ui/Card';
import Row from '../../ui/Row';
import Stack from '../../ui/Stack';
import { show } from '../support/format';
import TypedValue from '../support/TypedValue';

// ----- Инлайн-обработчик -----

// Обработчик записан прямо в JSX, и тип event TypeScript берёт из onChange инпута
const InlineDemo = () => {
  const [query, setQuery] = useState('');

  return (
    <input
      className="input"
      placeholder="поиск"
      value={query}
      onChange={(event) => setQuery(event.target.value)} // здесь event: ChangeEvent<HTMLInputElement, HTMLInputElement>
    />
  );
};

// ----- Вынесенный обработчик -----

// Вынесенному обработчику тип брать неоткуда, поэтому event аннотируют тем же типом,
// который подсказывает onChange у инлайн-обработчика. React.ChangeEvent<HTMLInputElement> —
// то же самое: ChangeEvent импортирован из react, а запись через точку берёт тип из объекта React
const handleSearch = (event: ChangeEvent<HTMLInputElement>) =>
  console.log('поиск:', event.target.value); // => (event: ChangeEvent<HTMLInputElement>) => void

// Тот же инпут, но обработчик вынесен
const SeparateDemo = () => (
  <input className="input" placeholder="поиск: обработчик вынесен" onChange={handleSearch} />
);

// ----- Значение поля — всегда строка -----

// В input с type="number" лежит строка, а пустое поле даёт ''. Числом значение становится после Number
const toAge = (event: ChangeEvent<HTMLInputElement>): number | null =>
  event.target.value === '' ? null : Number(event.target.value); // здесь event.target.value: string

// ----- Имя поля — просто строка -----

type Values = { firstName: string; lastName: string; city: string };
type Field = keyof Values; // => keyof Values

const EMPTY: Values = { firstName: '', lastName: '', city: '' };

// Вариант 1: имя приходит из типизированного ключа, а не из разметки. Опечатка в имени невозможна:
// fieldProps('fristName') не скомпилируется
const fieldPropsOf =
  (values: Values, onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void) =>
  (field: Field) => ({
    name: field,
    value: values[field],
    onChange,
  });

// Вариант 2: имя читают из разметки и проверяют предикатом — как данные снаружи.
// Так же можно было написать event.target.name as Field, но as не проверяет: опечатка в name
// прошла бы молча
// EMPTY здесь как образец формы: у любого Values те же ключи
const isField = (name: string): name is Field => name in EMPTY; // => (name: string) => name is Field

const ValuesDemo = () => {
  const [values, setValues] = useState<Values>(EMPTY); // => [Values, Dispatch<SetStateAction<Values>>]
  const [age, setAge] = useState<number | null>(null); // => [number | null, Dispatch<SetStateAction<number | null>>]
  const [consent, setConsent] = useState(false); // => [boolean, Dispatch<SetStateAction<boolean>>]
  const [submitted, setSubmitted] = useState<string | null>(null);

  const handleText = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const name = event.target.name; // => string
    if (!isField(name)) {
      console.warn(`Неизвестное поле «${name}»`); // здесь name: string
      return;
    }
    console.log(`values.${name} =`, event.target.value); // здесь name: keyof Values
    setValues({ ...values, [name]: event.target.value });
  };

  // У галочки значение читают из checked
  const handleConsent = (event: ChangeEvent<HTMLInputElement>) => setConsent(event.target.checked); // здесь event.target.checked: boolean

  // У события отправки target — сама форма: из неё собирают FormData
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.target); // => FormData
    const first = data.get('firstName'); // => FormDataEntryValue | null
    const entries = Object.fromEntries(data); // => { [k: string]: FormDataEntryValue; }
    console.log('отправлено:', entries, 'firstName =', first);
    setSubmitted(show(entries));
  }; // => (event: SubmitEvent<HTMLFormElement>) => void

  console.log('рендер <ValuesDemo />', { values, age, consent });
  console.log('isField("email") =', isField('email'));

  const fieldProps = fieldPropsOf(values, handleText);
  const firstNameProps = fieldProps('firstName'); // => { name: keyof Values; value: string; onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void; }

  return (
    <Card title="Форма">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Row wrap>
          <input className="input" placeholder="имя" {...firstNameProps} />
          <input className="input" placeholder="фамилия" {...fieldProps('lastName')} />
        </Row>
        <Row wrap>
          <select className="input" {...fieldProps('city')}>
            <option value="">— город —</option>
            <option value="nsk">Новосибирск</option>
            <option value="msk">Москва</option>
          </select>
          <input
            className="input w-24"
            type="number"
            placeholder="возраст"
            onChange={(event) => setAge(toAge(event))}
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={consent} onChange={handleConsent} />
            согласие
          </label>
        </Row>
        <Row wrap>
          <Button type="submit">Отправить</Button>
          <TypedValue name="isField('email')" typed="boolean" tone="ok">
            {String(isField('email'))}
          </TypedValue>
        </Row>
        <Stack gap="gap-1">
          <TypedValue name="values" typed="Values">
            {show(values)}
          </TypedValue>
          <TypedValue name="age" typed="number | null">
            {age === null ? 'null' : age}
          </TypedValue>
          <TypedValue name="consent" typed="boolean">
            {String(consent)}
          </TypedValue>
          <TypedValue name="Object.fromEntries(data)" typed="{ [k: string]: FormDataEntryValue; }">
            {submitted ?? '—'}
          </TypedValue>
        </Stack>
      </form>
    </Card>
  );
};

const FormEvents = () => (
  <Stack gap="gap-8">
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Инлайн или отдельной функцией
      </h2>
      <Card title="Инлайн-обработчик и вынесенный">
        <Stack>
          <InlineDemo />
          <SeparateDemo />
        </Stack>
      </Card>
    </section>

    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">
        Значение поля и имя поля
      </h2>
      <ValuesDemo />
    </section>
  </Stack>
);

export default FormEvents;
