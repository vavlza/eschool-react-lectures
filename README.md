# eschool-react-lectures

Материалы лекций по React для курса Школы Программирования компании Esoft

Стек: React 19, TypeScript, Vite, Tailwind CSS 4, React Compiler (в annotation-режиме).

## Запуск

```bash
npm install
npm run dev
```

- Хедер переключает лекции, сайдбар перечисляет демо на React в порядке показа.
- демо на React лежат в `src/lecture-<номер>/demos/`, один файл — одна демо. Открываются внутри приложения.
- демо лекций 1–4 написаны на js и jsx, общие компоненты `src/ui` и демо лекций 5 и 6 — на TypeScript, в `.tsx`. Старые демо на TypeScript не переведены: `tsc` читает их, чтобы вывести типы импортов, но сам не проверяет (`allowJs` без `checkJs` в `tsconfig.json`).
- Компоненты `src/ui` принимают только те пропсы, что перечислены в их типе: у `Button` это все атрибуты `button`, а `Card`, `Row`, `Stack`, `Text` — `className`, `gap` и ещё несколько своих. Типы (`ButtonProps`, `CardProps`, …) экспортируются из тех же файлов.
- `src/lecture-5/support/` — общие куски демок лекции 5: переиспользуемые инпуты, начальные значения анкеты, счётчик рендеров, фейковый сервер и zod-схема анкеты. Подписи полей, варианты пола и правила появления зависимых полей записаны отдельно в каждой демке. В сайдбар они не попадают: там только файлы из `demos/`.
- `src/lecture-6/basics/` — файлы первой части лекции 6 для показа в редакторе: в приложении у них только заголовок с пояснением. Ошибочные примеры в них — настоящие строки с директивой `@ts-expect-error`: строка подчёркнута, а сообщение компилятора записано под ней после `↳`. У папки свой `tsconfig.json`: результат примера дальше по коду не используется, поэтому `noUnusedLocals` и `noUnusedParameters` там выключены. Рядом лежит `legacy.js`: `02-js-in-ts.ts` импортирует его и показывает, какие типы TypeScript видит в JavaScript.
- `src/lecture-6/support/` — общие куски демок лекции 6: строки «имя: тип → значение» (`TypedValue`), плашки типов и заказы для демки про дженерик-компонент.
- В коде лекции 6 типы записаны в комментариях: `// => T` — тип, который TypeScript выводит для объявления в этой строке, `// здесь x: T` — тип выражения `x` в этой строке. Это дословный текст наведения в редакторе; в демках те же типы стоят на плашках. В JSX такой комментарий пишут как `{/* здесь x: T */}`.
- демо на чистом HTML лежат в `src/lecture-1/demos/html/`, стили у них общие — `styles.css` в той же папке. В сайдбар они не вынесены: открывайте сами файлы в браузере. Они работают как есть, без сборки, поэтому в `dist` после `npm run build` их нет.
- Список демо, их порядок и подпись над каждой демкой задаются в `src/lectures.js`. Номер демо — её место в этом списке. Пути в нём указаны относительно `src/`.
- Часть демо пишет в консоль браузера через `console.log`, а React пишет туда свои предупреждения: держите открытой вкладку Console в DevTools.
- Если демо падает с ошибкой, остальное приложение продолжает работать: на месте демо показывается ошибка и кнопка «Перезапустить демку».
- React Compiler подключён в `annotation`-режиме: оптимизируются только компоненты с директивой `'use memo'`, остальные демо сохраняют исходное поведение. Вариант глобального включения закомментирован в `vite.config.js`.

Остальные команды: `npm run build`, `npm run preview`, `npm run typecheck`, `npm run lint`, `npm run format`. `typecheck` — это `tsc --noEmit` для проекта и ещё раз для `src/lecture-6/basics`, у которой свой `tsconfig.json`: Vite при сборке и в dev-сервере только транспилирует TypeScript и типы не проверяет.

TypeScript в проекте 6-й версии, хотя свежее уже 7-я: `typescript-eslint` пока не поддерживает 7-ку, а без него линтер не проверяет TypeScript-файлы. Когда поддержка появится, достаточно поднять версию `typescript`.

## Лекция 1

- Тема: Frontend-разработка на React
- Слайды: https://docs.google.com/presentation/d/1i5Hr_d6Fr8G7x9cqogbPLd3hLk6WkFfsJl1oko7-bas/
- Демо: `./src/lecture-1/`

## Лекция 2

- Тема: Списки. Базовые хуки: useState, useEffect, useRef
- Слайды: https://docs.google.com/presentation/d/1d3PFhrsmVajiNwFA3OUtbwwlhrk6E9PNzFK-UHsGYig/
- Демо: `./src/lecture-2/`

## Лекция 3

- Тема: Fiber, жизненный цикл, useLayoutEffect, кастомные хуки, useContext, React.memo и React Compiler
- Слайды: https://docs.google.com/presentation/d/1y1PdAQWRK0-lGcJNX52wqnXOfPoTNJA24DrgNID8pBk/
- Демо: `./src/lecture-3/`

## Лекция 5

- Тема: Формы: controlled и uncontrolled, Zod, React Hook Form, Formik
- Слайды: https://docs.google.com/presentation/d/1B_UNUZV6qq9svYYZS2Ict5NaaXGklOYpag13GA_aEYc/
- Демо: `./src/lecture-5/`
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
- Демо: `./src/lecture-6/`
- Основа второй части: [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)

Лекция из двух частей, в сайдбаре они разделены заголовками. Слайдов немного, основа — код, который смотрят вместе. Первая часть — обычные TypeScript-файлы: их открывают в редакторе, а в приложении у каждой темы только заголовок с пояснением. Вторая часть — демки на React: рядом с каждым значением подписан его тип.

**Часть 1 — общие принципы TypeScript**

Файлы в `./src/lecture-6/basics/`, номер в имени — номер темы в сайдбаре.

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

Демки в `./src/lecture-6/demos/`.

14. Пропсы компонента: тип в параметре функции и `FC<Props>`, [Typing Component Props](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/basic_type_example), [Function Components](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/function_components), `ReactNode`, [обёртка над HTML-элементом](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/patterns_by_usecase#wrappingmirroring), [ref как пропс](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/forward_and_create_ref).
15. Хуки: `useState<T>`, [Hooks](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/hooks).
16. События и формы: `React.ChangeEvent<HTMLInputElement>`, [Forms and Events](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/forms_and_events).
17. Context: [Context](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/context).
18. Дженерик-компонент: [Generic Components](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/patterns_by_usecase#generic-components).

В гайде есть и то, чего в демках нет. Это стоит смотреть по мере надобности: [сужение по пропсам](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/patterns_by_usecase#type-narrowing-based-on-props), [полиморфные компоненты](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/patterns_by_usecase#polymorphic-components-eg-with-as-props), [классовые компоненты](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/class_components), [Error Boundary](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/error_boundaries) и [Portals](https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/portals), а также справочник по `ComponentProps`, `ReactNode`, `CSSProperties` и `Ref` в разделе API Reference. Типизированный классовый компонент с Error boundary в проекте уже есть — `src/ui/DemoBoundary.tsx`.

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
