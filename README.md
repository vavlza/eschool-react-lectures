# eschool-react-lectures

Материалы лекций по React для курса Школы Программирования компании Esoft

Стек: React 19, TypeScript, Vite, Module Federation, Tailwind CSS 4, React Compiler (в annotation-режиме).

Проект — монорепозиторий на npm workspaces: общий хост и каждая лекция — отдельные приложения, общие библиотеки — пакеты.

## Запуск

```bash
npm install
npm run dev
```

`npm run dev` поднимает дев-серверы всех приложений и пишет перед каждой строкой вывода имя приложения:

- Общий хост: http://localhost:5173 — хедер с выбором лекций. Открытую лекцию он грузит из её приложения.
- Лекции: http://localhost:5101 … http://localhost:5106 — та же лекция, но отдельно от общего хоста: без выбора лекций, зато с заголовком и ссылкой на презентацию.
- Приложение `apps/todo`: http://localhost:5201 — To Do List на JavaScript без типов, который на лекции 6 переводят на TypeScript. В сайдбаре лекции это последняя демка.

Чтобы запустить общий хост и несколько лекций, а не всё сразу: `npm run dev -- lecture-3 lecture-4`. Одно приложение без хоста: `npm run dev -w apps/lecture-3`.

- Порты лекций фиксированные: по ним их ищет общий хост. Порт общего хоста может быть занят, тогда vite возьмёт следующий и напишет адрес в терминале.
- Если дев-сервер лекции не запущен, общий хост показывает на её месте пояснение с командой запуска. После запуска страницу нужно перезагрузить: браузер запоминает неудачный импорт модуля до перезагрузки.
- Адреса демок совпадают в обоих режимах: `#/lecture-2/keys` открывает одну и ту же демку в общем хосте и в отдельной лекции (http://localhost:5102/#/lecture-2/keys). Отдельная лекция принимает и короткий адрес, `#/keys`.
- Правки в коде лекции обновляются и на странице общего хоста.

## Устройство

```
apps/                       приложения, каждое собирается в свою папку dist
  host/                     общий хост: хедер с выбором лекций
  lecture-1/ … lecture-6/   лекции
  todo/                     приложение для лекции 6: она показывает его как remote
packages/                   общие пакеты: отдают исходники, без сборки
  ui/                       @eschool/ui — библиотека компонентов на Tailwind и стили
  lecture/                  @eschool/lecture — каркас лекции: сайдбар, поле с контентом, договорённости с общим хостом
  vite-config/              @eschool/vite-config — общая конфигурация Vite: плагины и Module Federation
scripts/                    dev.mjs запускает дев-серверы параллельно, preview.mjs раздаёт сборку
```

- Общий хост рисует только хедер. Открытую лекцию он грузит по Module Federation из её приложения и показывает под хедером: лекция приносит с собой сайдбар, демки и стили. Какую лекцию открыть, хост читает из адреса после `#`. Список лекций и их порты — в `apps/host/lectures.config.ts`.
- Лекция общается с хостом через два модуля: `./meta` — данные лекции, `./Lecture` — сама лекция. Оба объявлены в `exposes` в `vite.config.js` лекции, их типы — в `@eschool/lecture`.
- Внутри лекции: `src/lecture.ts` — данные, то есть список демок, `src/Lecture.tsx` — сайдбар с демками, `src/main.tsx` — запуск без общего хоста, `public/` — статические файлы, которые vite копирует в сборку как есть.
- Общие зависимости (`shared` в Module Federation) — `react`, `react-dom`, `clsx` и `@eschool/ui`. У всех приложений одна их копия: хост и лекции пользуются одним React, поэтому хуки и контекст работают через границы приложений. Версии общих зависимостей заданы одним `package-lock.json` и во всех приложениях совпадают, поэтому в `packages/vite-config/index.js` выбран режим `loaded-first`: берётся копия, которая загрузилась первой, и лекция грузится, когда её открывают, а не при старте хоста.
- Слои для порталов (`#modal-root`, `#snackbar-root`, `#tooltip-root`) рендерит приложение-хост — общий хост или лекция, открытая отдельно: `PortalRoots` из `@eschool/lecture`. Демки ищут их по id.
- TypeScript — один проект на все приложения и пакеты: `tsconfig.json` в корне.
- Tailwind подключён один раз, в `@eschool/ui/styles.css`. Стили собирает каждое приложение для своего кода и для общих пакетов, поэтому remote приносит свои стили с собой.

### Демка из другого приложения

Лекция может сама стать хостом и показать в поле с контентом remote, а сайдбар останется общий:

1. Приложение с демкой — папка в `apps/`, в его `vite.config.js` — `exposes: { './Counter': './src/Counter.tsx' }` и свой порт.
2. В лекции, которая показывает демку: в `vite.config.js` — `remotes: { 'demo-app': 5201 }` (ключ — имя приложения, значение — порт его дев-сервера), а в `src/lecture.ts` — демка с `remote: 'demo-app/Counter'` вместо `file`.

Remote грузится, когда демку открывают. Это работает и в общем хосте, и в отдельной лекции. Порт 5201 и выше — чтобы не пересекаться с лекциями.

Так лекция 6 показывает приложение `apps/todo`: у него `exposes: { './App': './src/App.jsx' }`, у лекции — `remotes: { todo: 5201 }` и демка с `remote: 'todo/App'`. Стили приложения привязаны к его корню и не влияют на страницу лекции — вместе с планом перевода на TypeScript это описано в [его README](apps/todo/README.md).

### Новая лекция

1. Скопировать папку `apps/lecture-6` в `apps/lecture-7` и заменить в ней демки.
2. В `package.json` — имя, в `vite.config.js` — имя и порт, в `index.html` — заголовок.
3. Добавить лекцию в `apps/host/lectures.config.ts`.

## Демо

- Хедер переключает лекции, сайдбар перечисляет демо на React в порядке показа.
- демо на React лежат в `apps/lecture-<номер>/src/demos/`, один файл — одна демо. Открываются внутри приложения.
- демо лекций 1–4 написаны на js и jsx, общие компоненты `packages/ui` и демо лекций 5 и 6 — на TypeScript, в `.tsx`. Старые демо на TypeScript не переведены: `tsc` читает их, чтобы вывести типы импортов, но сам не проверяет (`allowJs` без `checkJs` в `tsconfig.json`).
- Компоненты `@eschool/ui` (`packages/ui/src`) принимают только те пропсы, что перечислены в их типе: у `Button` это все атрибуты `button`, а `Card`, `Row`, `Stack`, `Text` — `className`, `gap` и ещё несколько своих. Типы (`ButtonProps`, `CardProps`, …) экспортируются из `@eschool/ui`.
- `apps/lecture-5/src/support/` — общие куски демок лекции 5: переиспользуемые инпуты, начальные значения анкеты, счётчик рендеров, фейковый сервер и zod-схема анкеты. Подписи полей, варианты пола и правила появления зависимых полей записаны отдельно в каждой демке. В сайдбар они не попадают: там только файлы из `demos/`.
- `apps/lecture-6/src/basics/` — файлы первой части лекции 6 для показа в редакторе: в приложении у них только заголовок с пояснением. Ошибочные примеры в них — настоящие строки с директивой `@ts-expect-error`: строка подчёркнута, а сообщение компилятора записано под ней после `↳`. У папки свой `tsconfig.json`: результат примера дальше по коду не используется, поэтому `noUnusedLocals` и `noUnusedParameters` там выключены. Рядом лежит `legacy.js`: `02-js-in-ts.ts` импортирует его и показывает, какие типы TypeScript видит в JavaScript.
- `apps/lecture-6/src/support/` — общие куски демок лекции 6: строки «имя: тип → значение» (`TypedValue`), плашки типов и заказы для демки про дженерик-компонент.
- В коде лекции 6 типы записаны в комментариях: `// => T` — тип, который TypeScript выводит для объявления в этой строке, `// здесь x: T` — тип выражения `x` в этой строке. Это дословный текст наведения в редакторе; в демках те же типы стоят на плашках. В JSX такой комментарий пишут как `{/* здесь x: T */}`.
- демо на чистом HTML лежат в `apps/lecture-1/public/demos/html/`, стили у них общие — `styles.css` в той же папке. В сайдбаре лекции 1 они первые: лекция вставляет страницу в поле с контентом во фрейм, а ссылка «Открыть отдельно» открывает её в новой вкладке. Vite не обрабатывает эти файлы, поэтому правки в них страница не подхватывает — перезагрузите её. Фрейм изолирован (`sandbox`): скрипты страницы выполняются, но не добираются до DOM и кук приложения.
- Список демо, их порядок и подпись над каждой демкой задаются в `src/lecture.ts` лекции. Номер демо — её место в этом списке. Пути в нём указаны относительно `src/` лекции, у страницы на чистом HTML — относительно `public/`, а на странице показывается путь от корня репозитория.
- Часть демо пишет в консоль браузера через `console.log`, а React пишет туда свои предупреждения: держите открытой вкладку Console в DevTools.
- Если демо падает с ошибкой, остальное приложение продолжает работать: на месте демо показывается ошибка и кнопка «Перезапустить демку».
- React Compiler подключён в `annotation`-режиме: оптимизируются только компоненты с директивой `'use memo'`, остальные демо сохраняют исходное поведение. Вариант глобального включения закомментирован в `packages/vite-config/index.js`.

## Сборка

`npm run build` собирает каждое приложение в `apps/<имя>/dist`. Остальные команды: `npm run typecheck`, `npm run lint`, `npm run format`. `typecheck` — это `tsc --noEmit` для всех приложений и пакетов и ещё раз для `apps/lecture-6/src/basics`, у которой свой `tsconfig.json`.

`npm run preview` раздаёт сборку с одного origin на http://localhost:4173: общий хост в корне, остальные приложения — в папках со своими именами (`/lecture-1/remoteEntry.js`). На статическом хостинге файлы раскладывают так же: содержимое `apps/host/dist` — в корень, содержимое `apps/<имя>/dist` — в папку `<имя>`. Если сайт лежит не в корне домена, путь задают при сборке и просмотре: `BASE_PATH=/eschool-react-lectures/ npm run build`.

TypeScript в проекте 6-й версии, хотя свежее уже 7-я: `typescript-eslint` пока не поддерживает 7-ку, а без него линтер не проверяет TypeScript-файлы. Когда поддержка появится, достаточно поднять версию `typescript`.

## Лекция 1

- Тема: Frontend-разработка на React
- Слайды: https://docs.google.com/presentation/d/1i5Hr_d6Fr8G7x9cqogbPLd3hLk6WkFfsJl1oko7-bas/
- Демо: `./apps/lecture-1/`

## Лекция 2

- Тема: Списки. Базовые хуки: useState, useEffect, useRef
- Слайды: https://docs.google.com/presentation/d/1d3PFhrsmVajiNwFA3OUtbwwlhrk6E9PNzFK-UHsGYig/
- Демо: `./apps/lecture-2/`

## Лекция 3

- Тема: Fiber, жизненный цикл, useLayoutEffect, кастомные хуки, useContext, React.memo и React Compiler
- Слайды: https://docs.google.com/presentation/d/1y1PdAQWRK0-lGcJNX52wqnXOfPoTNJA24DrgNID8pBk/
- Демо: `./apps/lecture-3/`

## Лекция 4

- Тема: Порталы, Error Boundary, useTransition, useDeferredValue, useOptimistic, ref и useImperativeHandle
- Слайды: https://docs.google.com/presentation/d/1R0q1AKbPa9GcwVMu3eq51QafDg8R0yoafV1lQ-3Soh8/
- Демо: `./apps/lecture-4/`

## Лекция 5

- Тема: Формы: controlled и uncontrolled, Zod, React Hook Form, Formik
- Слайды: https://docs.google.com/presentation/d/1B_UNUZV6qq9svYYZS2Ict5NaaXGklOYpag13GA_aEYc/
- Демо: `./apps/lecture-5/`
- Библиотеки: `react-hook-form` с `@hookform/resolvers`, `zod`, `formik`, `yup`

Во всех демках лекции — одна и та же анкета, в каждой демке один пример: поля формы и счётчик рендеров.

1. Имя — текст, обязательно.
2. Фамилия — текст, обязательно.
3. Отчество — текст.
4. «Нет отчества» — галочка: выставлена — отчество не обязательно, не выставлена — обязательно.
5. Возраст — число, не меньше 18.
6. Пол — мужской или женский.
7. Мужчина старше 18 лет — появляется галочка «пройдена служба в армии».
8. Мужчина старше 65 лет или женщина старше 60 — появляется галочка «работающий пенсионер».
9. Галочка «работающий пенсионер» выставлена — появляется поле «работодатель», в этом случае обязательное.

## Лекция 6

- Тема: Основы TypeScript на примере React
- Слайды: https://docs.google.com/presentation/d/16tf5s9izYyKIAU7OzfMupFLol_b2If4hSJiiZErBkio/
- Демо: `./apps/lecture-6/`
- Основа второй части: [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)

Лекция из трёх частей, в сайдбаре они разделены заголовками. Слайдов немного, основа — код, который смотрят вместе. Первая часть — обычные TypeScript-файлы: их открывают в редакторе, а в приложении у каждой темы только заголовок с пояснением. Вторая часть — демки на React: рядом с каждым значением подписан его тип. Третья — целое приложение на JavaScript, которое переводят на TypeScript.

**Часть 1 — общие принципы TypeScript**

Файлы в `./apps/lecture-6/src/basics/`, номер в имени — номер темы в сайдбаре.

1. `01-why-types.ts`. Зачем типы. Реальный баг `undefined is not a function` и то, как TypeScript находит его до запуска. Динамическая и статическая типизация, где типы встречаются со значениями (`typeof`, `in`, `instanceof`). Duck typing. Система типов Тьюринг-полная: вычисление в типах и DOOM на типах.
2. `02-js-in-ts.ts` и `legacy.js`. Расширения `.js`, `.jsx`, `.ts`, `.tsx`. JavaScript внутри TypeScript-проекта: `allowJs` и типы в JSDoc.
3. `03-basic-types.ts`. Примитивы `string`, `number`, `boolean`, `null`, `undefined`. `any` — красный флаг. `unknown` и проверка предикатом.
4. `04-arrays-tuples.ts`. Массивы и кортежи. `string[]` и `Array<number>`, откуда берётся тип элемента, кортеж `[string, number]` и его необязательные элементы.
5. `05-unions.ts`. Объединения и пересечения. `string | number`, литералы в объединении, `A & B`, `never`.
6. `06-narrowing.ts`. Сужение. Проверки `===`, `typeof` и `in` отсекают члены union. Discriminated union различают по полю-признаку.
7. `07-interface-vs-type.ts`. `interface` и `type`. Структурная и номинальная типизация, declaration merging и расширение `Window`, что умеет только `type`, `extends` против `&`, когда что выбирать.
8. `08-functions.ts`. Опциональность и обещания компилятору. `?` в свойствах и параметрах, `?.`, `??`, `!`.
9. `09-inference.ts`. Вывод типов и `satisfies`. `const` сохраняет литерал, `let` расширяет его до `string`. Параметры функции аннотируют, остальное выводится. `as const`, `typeof`, `satisfies` против аннотации и `as`.
10. `10-overloads.ts`. Перегрузки. Несколько сигнатур над одной реализацией на примере `format` и `document.createElement`.
11. `11-filter.ts`. `filter`. Тип результата зависит от предиката: проверка одним выражением — и TypeScript 5.5+ выводит предикат сам, несколько `return` или `Boolean` — нужен явный предикат `is`. Поле внутри объекта `filter` не сужает.
12. `12-map.ts`. `map`. Тип результата — тип того, что вернул колбэк. Ветки с разной формой — аннотация `return`. `[a, b]` — массив, а не кортеж. `flatMap` вместо `map` с `null`.
13. `13-reduce.ts`. `reduce`. Тип аккумулятора задаёт начальное значение. Отсюда берётся `{} as Record<…>` и понятно, как обойтись.

**Часть 2 — TypeScript в React, по разделам cheatsheet**

Демки в `./apps/lecture-6/src/demos/`.

14. Пропсы компонента: тип в параметре функции и `FC<Props>`, [Typing Component Props](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/basic_type_example), [Function Components](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/function_components), `ReactNode`, [обёртка над HTML-элементом](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/patterns_by_usecase#wrappingmirroring), [ref как пропс](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/forward_and_create_ref).
15. Хуки: `useState<T>`, [Hooks](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/hooks).
16. События и формы: `React.ChangeEvent<HTMLInputElement>`, [Forms and Events](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/forms_and_events).
17. Context: [Context](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/context).
18. Дженерик-компонент: [Generic Components](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/patterns_by_usecase#generic-components).

**Часть 3 — перевод приложения на TypeScript**

Демка `todo-app` — приложение `./apps/todo/`: To Do List на JavaScript, лекция грузит его по Module Federation и показывает в поле с контентом. В приложение устанавливают TypeScript и переводят файл за файлом, снизу вверх: модель, контекст, провайдер, компоненты, вход. Пошаговый план с командами и ожидаемым числом ошибок — в [README приложения](apps/todo/README.md).

В гайде есть и то, чего в демках нет. Это стоит смотреть по мере надобности: [сужение по пропсам](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/patterns_by_usecase#type-narrowing-based-on-props), [полиморфные компоненты](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/patterns_by_usecase#polymorphic-components-eg-with-as-props), [классовые компоненты](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/class_components), [Error Boundary](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/error_boundaries) и [Portals](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/portals), а также справочник по `ComponentProps`, `ReactNode`, `CSSProperties` и `Ref` в разделе API Reference. Типизированный классовый компонент с Error boundary в проекте уже есть — `packages/ui/src/DemoBoundary.tsx`.

## Линтер

Часть демо показывает код, который так писать нельзя. ESLint на него ругается, и эти замечания оставлены намеренно: так и задумано. Из-за них `npm run lint` завершается с ошибкой.

| демо                          | На что ругается линтер                                                                                                                                                            |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Purity.jsx`, `Keys.jsx`      | нечистые компоненты: `react-hooks/purity`, `react-hooks/globals`                                                                                                                  |
| `RuleNoMutation.jsx`          | изменение пропсов и стейта напрямую: `react-hooks/immutability`                                                                                                                   |
| `RuleNoNestedComponent.jsx`   | компонент, объявленный внутри компонента: `react-hooks/static-components`                                                                                                         |
| `HooksRules.jsx`              | условный вызов хука: `react-hooks/rules-of-hooks`                                                                                                                                 |
| `EffectSetState.jsx`          | `setState` внутри эффекта: `react-hooks/set-state-in-effect`                                                                                                                      |
| `LayoutEffect.jsx`            | `setState` внутри `useEffect` и `useLayoutEffect`: `react-hooks/set-state-in-effect` — так демо показывает разницу моментов выполнения эффектов                                   |
| `EffectReactiveDeps.jsx`      | зависимости, которые меняются при каждом рендере: `react-hooks/exhaustive-deps`                                                                                                   |
| `MemoValue.jsx`               | пропущенная зависимость `b` в `useMemo`: `react-hooks/exhaustive-deps`                                                                                                            |
| `RefStatePrev.jsx`            | чтение `ref.current` во время рендера: `react-hooks/refs`                                                                                                                         |
| `MemoReferences.jsx`          | нестабильные зависимости `useMemo` и чтение `ref.current` во время рендера: `react-hooks/exhaustive-deps`, `react-hooks/refs`; неиспользуемая переменная `tick`: `no-unused-vars` |
| `UseImperativeHandleDeps.jsx` | пропущенная зависимость `count` в `useImperativeHandle`: `react-hooks/exhaustive-deps` — так демо показывает устаревший хэндл                                                     |
