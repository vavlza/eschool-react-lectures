# todo — To Do List для перевода на TypeScript

Небольшое приложение на React: список задач со счётчиками, формой и фильтрами. Оно написано на JavaScript, без единого типа. На лекции 6 в него устанавливают TypeScript и переводят файл за файлом — план в этом файле.

## Запуск

Приложение — часть монорепозитория, зависимости общие и уже установлены в корне.

- Отдельно: `npm run dev -w apps/todo`, http://localhost:5201
- Внутри лекции 6: нужны три дев-сервера — общий хост, лекция и само приложение, `npm run dev -- lecture-6 todo`. Демка «Список задач» стоит в сайдбаре последней: http://localhost:5173/#/lecture-6/todo-app или http://localhost:5106/#/todo-app.

Если приложение не запущено, лекция показывает на его месте пояснение. После запуска страницу нужно перезагрузить: браузер запоминает неудачную загрузку модуля.

## Устройство

```
apps/todo/
  vite.config.js     exposes './App': лекция грузит App и показывает его в поле с контентом
  index.html         отдельная страница приложения
  src/
    main.jsx         вход отдельного приложения
    App.jsx          корень: провайдер контекста и блок .todo-app
    components/      Hero, TaskForm, TaskFilters, TaskList, TaskCard
    context/         TaskProvider — состояние; TaskContext — контекст и хук useTasks;
                     taskModel — чистые функции над списком задач
    index.css        стили приложения
    page.css         фон отдельной страницы
```

Состояние живёт в `TaskProvider`, компоненты читают его хуком `useTasks`. Все вычисления — в `taskModel`: там нет React, только обычные функции над массивом задач.

## Перевод на TypeScript

План на лекцию. Число ошибок после каждого шага посчитано на этом приложении.

### Что уже есть в репозитории

TypeScript и типы React уже установлены в корне монорепозитория: `typescript`, `@types/react`, `@types/react-dom`. ESLint уже проверяет `.ts` и `.tsx`, а корневой `tsconfig.json` читает `apps/todo/src` — файлы на JavaScript он читает благодаря `allowJs`, но не проверяет. Поэтому здесь шагов меньше, чем в отдельном проекте; разница собрана в конце, в разделе «В отдельном приложении».

### 1. Установить TypeScript и типы

Из корня репозитория:

```bash
npm install -D typescript @types/react @types/react-dom -w apps/todo
```

- `typescript` — компилятор: проверяет типы и собирает проект.
- `@types/react`, `@types/react-dom` — типы React и React DOM. Сами `react` и `react-dom` написаны не на TypeScript, поэтому типы к ним ставят отдельно.
- `-D` — записать в `devDependencies`: в браузере типы не нужны.
- `-w apps/todo` — записать в `package.json` приложения, а не корня.

Пакеты в корне уже стоят, поэтому npm ничего не скачивает и записывает те же версии. Если вдруг поставится другая версия `typescript` — в корне 6-я, а в npm может быть новее, — у приложения появится второй компилятор. Тогда укажите версию корня явно: `typescript@6`.

Пока ничего не изменилось: компилятор есть, но нет ни `tsconfig.json`, ни файлов с типами.

### 2. Добавить tsconfig.json

`tsconfig.json` отвечает на два вопроса: какие файлы входят в проект и с какими настройками их проверять. Его читают `tsc` и редактор. Vite заглядывает в него только за настройками сборки и типы не проверяет — аннотации просто выкидываются.

Сначала — как это устроено в отдельном проекте, затем — как то же самое получается внутри монорепозитория.

#### Отдельный проект

Шаблон Vite (`npm create vite@latest -- --template react-ts`) создаёт три файла.

`tsconfig.json` — корневой:

```json
{
  "files": [],
  "references": [{ "path": "./tsconfig.app.json" }, { "path": "./tsconfig.node.json" }]
}
```

- `files: []` — сам этот файл ничего не проверяет.
- `references` — ссылки на подпроекты. Их два, потому что код приложения и конфигурация Vite работают в разных средах: приложение — в браузере, `vite.config.ts` — в Node. Значит, им нужны разные глобальные типы: `document` есть только у первого, `process` и `node:fs` — только у второго.

`tsconfig.app.json` — приложение:

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023", "DOM"],
    "module": "esnext",
    "types": ["vite/client"],
    "allowArbitraryExtensions": true,
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

Что здесь написано:

- `include` — какие файлы входят в проект. `"src"` — всё из папки `src`; путь считается от самого `tsconfig.json`.
- `target` — какая версия JavaScript ожидается на выходе. От него зависит, какие новые конструкции компилятор умеет переписывать в старый синтаксис и какая стандартная библиотека берётся по умолчанию.
- `lib` — какие описания стандартной библиотеки подключать. `ES2023` — массивы, `Date`, `Intl` и остальное из JavaScript, `DOM` — `document`, `window`, события. Без `ES2023` не найдётся `toSorted`, без `DOM` — `document`. Если поле не писать, библиотека выбирается по `target`.
- `module` — какая система модулей на выходе. `esnext` — обычные `import` и `export`.
- `moduleResolution` — как компилятор ищет файл по импорту. `bundler` — так же, как Vite: `./components/Hero` находит `Hero.tsx`, папку — по её `index.ts`, пакет — по полю `exports` в его `package.json`.
- `moduleDetection` — что считать модулем. `force` — каждый файл, даже без единого `import` или `export`. Иначе такой файл считается скриптом, и его верхнеуровневые переменные попадают в общую область и конфликтуют с такими же в соседних файлах.
- `jsx` — во что превращать JSX. `react-jsx` — вызовы из `react/jsx-runtime`: новый формат, для него не нужен `import React`. Без этого поля JSX не компилируется.
- `types` — пакеты типов, которые подключаются глобально. В TypeScript 6 пакеты из `node_modules/@types` сами не подхватываются: чего нет в этом списке, того нет в проекте. `vite/client` — типы Vite: `import.meta.env`, импорты картинок и стилей.
- `allowArbitraryExtensions` — разрешает импортировать файлы с любым расширением, если для них лежит файл объявлений: для `./data.txt` это `data.txt.d.ts`. С `moduleResolution: bundler` такие импорты работают и без этого поля.
- `skipLibCheck` — не проверять файлы объявлений `.d.ts`, только свой код. Быстрее, и чужие типы не мешают.
- `allowImportingTsExtensions` — разрешает расширения `.ts` и `.tsx` прямо в импорте: `./components/Hero.tsx`. Работает только вместе с `noEmit`: на выходе файлов с такими именами не существует.
- `verbatimModuleSyntax` — оставлять импорты в выводе ровно в том виде, в котором они написаны. Поэтому типы приходится помечать: `import type` или `type` внутри фигурных скобок. Импорт типа без пометки — ошибка TS1484.
- `noEmit` — только проверять, ничего не записывать. JavaScript из TypeScript делает Vite.
- `tsBuildInfoFile` — куда `tsc -b` складывает результат прошлой проверки, чтобы не проверять заново неизменённое.
- `noUnusedLocals`, `noUnusedParameters` — ошибка на неиспользуемую переменную или параметр.
- `noFallthroughCasesInSwitch` — ошибка, если непустая ветка `switch` без `break` проваливается в следующую.
- `erasableSyntaxOnly` — разрешать только тот синтаксис TypeScript, который при сборке просто удаляется: типы, интерфейсы, аннотации. Запрещает то, что превращается в работающий код: `enum`, `namespace`, модификаторы доступа в параметрах конструктора. Тогда сборщику не нужно разбираться в типах: всё, что относится к TypeScript, он просто удаляет, и результат не зависит от того, кто собирает — `tsc` или Vite.

Строгий режим, `strict`, в файле не указан: с TypeScript 6 он включён по умолчанию, в 7-м это не менялось. Это набор проверок, главные из которых — на `null` (`strictNullChecks`) и на неявный `any` (`noImplicitAny`).

`tsconfig.node.json` — конфигурация Vite:

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023"],
    "types": ["node"],
    "skipLibCheck": true,

    /* Bundler mode */
    "module": "nodenext",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts"]
}
```

От `tsconfig.app.json` отличается так:

- `include` — один файл, `vite.config.ts`.
- `lib` — без `DOM`: конфигурация работает в Node, а не в браузере.
- `types: ["node"]` — типы Node: `process`, `node:fs` и так далее. Для них нужен пакет `@types/node`, в шаблоне он уже в `devDependencies`.
- `module: "nodenext"` — модули и поиск импортов, как в Node. Поле `moduleResolution` при нём подстраивается само, поэтому его здесь нет. И, как в Node, файл считается ES-модулем, только если в ближайшем `package.json` стоит `"type": "module"` — в шаблоне и в этом приложении оно есть.
- Нет `jsx` и `allowArbitraryExtensions`: в конфигурации нет ни JSX, ни импортов с необычными расширениями.

Два требования шаблон выполняет сам, поэтому в нём они не видны:

- Файл `vite.config.ts` должен существовать. Иначе `tsc -b` падает с TS18003: у `tsconfig.node.json` не нашлось ни одного файла. Если конфигурация остаётся `vite.config.js`, ссылку на `tsconfig.node.json` убирают из корневого `tsconfig.json`, а сам файл удаляют.
- Пакет `@types/node` должен быть установлен. Иначе — TS2688: `Cannot find type definition file for 'node'`.

Проверка:

```bash
npx tsc -b                                 # оба подпроекта, так делает сборка в шаблоне
npx tsc --noEmit -p tsconfig.app.json      # только приложение
npx tsc --showConfig -p tsconfig.app.json  # итоговые настройки и список файлов проекта
```

#### Часть монорепозитория

В монорепозитории общие настройки уже написаны один раз — в корневом `tsconfig.json`, и каждое приложение и пакет наследует их. Поэтому в `apps/todo` хватает одного файла, `tsconfig.json`:

```json
{
  // Приложение проверяется теми же настройками, что и весь репозиторий
  "extends": "../../tsconfig.json",
  "include": ["src"]
}
```

- `extends` — путь к конфигу, из которого берутся все `compilerOptions`. Путь считается от этого файла. Всё, что приложение допишет в свой `compilerOptions`, перекроет унаследованное: например, `"allowImportingTsExtensions": true` разрешит расширения в импортах для одного этого приложения.
- `include` — тот же `src`, что и в `tsconfig.app.json`. Записать его обязательно: без своего списка файлов приложение наследует список корня, а тот расписан от корня репозитория. В проект тогда попадут все приложения и пакеты сразу, в этом репозитории больше сотни файлов.

Что приложение получает из корня и чем это отличается от шаблона:

| Поле                                                                                                                                                                                                 | Шаблон Vite                      | Корневой `tsconfig.json`                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------- |
| `target`, `lib`                                                                                                                                                                                      | `es2023`, `ES2023` + `DOM`       | `ES2022`, `ES2022` + `DOM` + `DOM.Iterable` |
| `module`, `moduleResolution`, `moduleDetection`, `jsx`, `verbatimModuleSyntax`, `noEmit`, `skipLibCheck`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, `noFallthroughCasesInSwitch` | те же                            | те же                                       |
| `strict`                                                                                                                                                                                             | не записан, включён по умолчанию | `true`                                      |
| `types`                                                                                                                                                                                              | `vite/client`                    | `vite/client`                               |
| `allowImportingTsExtensions`, `allowArbitraryExtensions`                                                                                                                                             | включены                         | нет                                         |
| `tsBuildInfoFile`                                                                                                                                                                                    | есть                             | нет                                         |
| `allowJs`, `checkJs`                                                                                                                                                                                 | нет                              | `true`, `false`                             |
| `useDefineForClassFields`                                                                                                                                                                            | не указано                       | `true`                                      |

- `allowJs` разрешает читать `.js` и `.jsx`: они входят в проект, чтобы типы импортов из них выводились, а `checkJs: false` говорит их не проверять. Так старые демки лекций 1–4 и само это приложение до перевода остаются на JavaScript.
- Без `allowImportingTsExtensions` расширения `.ts` и `.tsx` в импорте не проходят — ошибка TS5097. Поэтому в импортах их не пишут: `./components/Hero`. Запись с `.js` проходит: компилятор подставляет под неё `.ts` или `.tsx`.
- `tsBuildInfoFile` не нужен: в репозитории проверяют командой `tsc --noEmit`, а не `tsc -b`.
- `DOM.Iterable` в TypeScript 6 уже входит в `DOM`, так что в корне это поле теперь лишнее.
- `useDefineForClassFields` — как создавать поля класса: по стандарту JavaScript, через `Object.defineProperty`, а не простым присваиванием. Для `ES2022` и новее это значение по умолчанию, поэтому в шаблоне поля нет.

Три файла, как в отдельном проекте, здесь не нужны. Роль базового конфига играет корневой, а `tsconfig.node.json` не нужен потому, что `vite.config.js` остаётся на JavaScript и в проверку типов не попадает.

Корневой проект сам видит `apps/todo/src`: его `include` перечисляет `apps/*/src` и `packages/*/src`. Поэтому `npm run typecheck` проверяет приложение теми же настройками.

Проверка — из корня репозитория:

```bash
npx tsc --noEmit -p apps/todo     # ошибки типов
npx tsc --showConfig -p apps/todo # настройки после наследования и список файлов
```

Пока проверка молчит: файлов на TypeScript ещё нет, а JavaScript компилятор не проверяет. Редактор уже пользуется этим файлом — для `apps/todo/src` он берёт настройки отсюда.

### 3. Первая проверка

```bash
npx tsc --noEmit -p apps/todo
```

## В отдельном приложении

Если приложение лежит не в монорепозитории, а само по себе, как исходник, шаги те же, кроме четырёх:

- Установка без `-w`: `npm install -D typescript @types/react @types/react-dom @types/node`. Последний нужен `tsconfig.node.json` из шаблона.
- Своему `tsconfig.json` не от чего наследовать настройки. Берут три файла из шаблона Vite (`npm create vite@latest -- --template react-ts`): `tsconfig.json` со ссылками, `tsconfig.app.json` для приложения и `tsconfig.node.json` для `vite.config.ts`. Что в них написано — в шаге 2.
- ESLint надо научить TypeScript: подключить `typescript-eslint`, парсер и плагин для `.ts` и `.tsx`. В репозитории это уже сделано в корневом `eslint.config.js`.
- Проверку типов добавляют в сборку: `"build": "tsc -b && vite build"`. В монорепозитории её делает корневой `npm run typecheck`.

`vite.config.js` при этом переименовывают в `vite.config.ts`: Vite понимает оба расширения, содержимое файла не меняется, а `tsconfig.node.json` из шаблона ищет именно `.ts`. Оставить `.js` можно, но тогда из `tsconfig.json` убирают ссылку на `tsconfig.node.json`. В шаблоне включён `allowImportingTsExtensions`, так что расширения в импортах там разрешены.

## Чем итог отличается от эталонного коммита

- Конфигурация. В эталоне `tsconfig.app.json` взят из шаблона Vite, с `allowImportingTsExtensions`. Поля `strict` в нём нет, потому что с TypeScript 6 строгий режим включён по умолчанию, — проверка там такая же строгая. Поэтому дата изменения исправлена так же, как здесь. На JavaScript `formatDate(task.state.updatedAt)` вызывается и с `null`: у новой задачи, у которой даты изменения ещё нет, вместо неё печатается 1 января 1970 года. Как только у `formatDate` появляется параметр `date: Date`, компилятор находит вызов с `Date | null`, и в `TaskCard` появляется условие.
- Импорты. В эталоне стоят расширения: `./context/TaskProvider.tsx`, `./components/Hero.js`. В корневом `tsconfig.json` поля `allowImportingTsExtensions` нет, поэтому здесь импорты без расширений: `./components/Hero`. Запись с `.js` прошла бы и здесь: компилятор подставляет под неё `.ts` или `.tsx`.
- `main.tsx`. В эталоне `document.getElementById('root')!` — обещание, что элемент есть. Здесь проверка с `throw`, как в остальных приложениях репозитория.
- Тип значения контекста в эталоне записан прямо в `createContext<…>`. Здесь он вынесен в `TasksContextValue` — то же самое, только читается легче.
- Обработчик отправки формы в эталоне типизирован как `EventHandler<SyntheticEvent<unknown>>`, здесь — `SubmitEvent<HTMLFormElement>`: у события сразу есть `target` формы.
- Имена типов совпадают: `Task`, `State`, `StateBase`, `FilterId`, `Stats`, `TaskCardProps`.
