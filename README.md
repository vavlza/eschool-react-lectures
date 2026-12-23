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
- демо лекций 1–4 написаны на js и jsx, общие компоненты `src/ui` и демо лекции 5 — на TypeScript, в `.tsx`. Старые демо на TypeScript не переведены: `tsc` читает их, чтобы вывести типы импортов, но сам не проверяет (`allowJs` без `checkJs` в `tsconfig.json`).
- Компоненты `src/ui` принимают только те пропсы, что перечислены в их типе: у `Button` это все атрибуты `button`, а `Card`, `Row`, `Stack`, `Text` — `className`, `gap` и ещё несколько своих. Типы (`ButtonProps`, `CardProps`, …) экспортируются из тех же файлов.
- `src/lecture-5/support/` — общие куски демок лекции 5: поля формы, счётчик рендеров, фейковый сервер и zod-схема регистрации. В сайдбар они не попадают: там только файлы из `demos/`.
- демо на чистом HTML лежат в `src/lecture-1/demos/html/`, стили у них общие — `styles.css` в той же папке. В сайдбар они не вынесены: открывайте сами файлы в браузере. Они работают как есть, без сборки, поэтому в `dist` после `npm run build` их нет.
- Список демо, их порядок и подпись над каждой демкой задаются в `src/lectures.js`. Номер демо — её место в этом списке. Пути в нём указаны относительно `src/`.
- Часть демо пишет в консоль браузера через `console.log`, а React пишет туда свои предупреждения: держите открытой вкладку Console в DevTools.
- Если демо падает с ошибкой, остальное приложение продолжает работать: на месте демо показывается ошибка и кнопка «Перезапустить демку».
- React Compiler подключён в `annotation`-режиме: оптимизируются только компоненты с директивой `'use memo'`, остальные демо сохраняют исходное поведение. Вариант глобального включения закомментирован в `vite.config.js`.

Остальные команды: `npm run build`, `npm run preview`, `npm run typecheck`, `npm run lint`, `npm run format`. `typecheck` — это `tsc --noEmit`: Vite при сборке и в dev-сервере только транспилирует TypeScript и типы не проверяет.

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
