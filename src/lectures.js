// Порядок демо в сайдбаре задаётся здесь. Номер демо — её место в списке, он проставляется ниже автоматически.
// file — файл демо, путь указан относительно src/.
// демо на чистом HTML лежат в src/lecture-1/demos/html/ и в сайдбар не входят: их открывают отдельно.

const demos = import.meta.glob(['./lecture-*/demos/*.jsx', './lecture-*/demos/*.tsx'], {
  eager: true,
  import: 'default',
});

const LECTURES = [
  {
    id: 'lecture-1',
    title: 'Лекция 1',
    slides: 'https://docs.google.com/presentation/d/1i5Hr_d6Fr8G7x9cqogbPLd3hLk6WkFfsJl1oko7-bas/',
    demos: [
      {
        id: 'order-form',
        title: 'Та же форма на React',
        file: 'lecture-1/demos/OrderForm.jsx',
        note: 'Всё состояние живёт в OrderForm. Вниз уходят значения и колбэки, а сбрасывать можно всё, раздел или один товар.',
      },
      {
        id: 'jsx-xss',
        title: 'XSS в JSX',
        file: 'lecture-1/demos/JsxXss.jsx',
        note: 'У каждого поля своя кнопка «Вставить опасный пейлоад»: слева пейлоад выведется как текст, справа выполнится скрипт.',
      },
      {
        id: 'children',
        title: 'children',
        file: 'lecture-1/demos/Children.jsx',
        note: 'То, что записано между тегами Card, приходит в компонент как props.children.',
      },
      {
        id: 'rule-no-mutation',
        title: 'Нельзя менять пропсы и стейт напрямую',
        file: 'lecture-1/demos/RuleNoMutation.jsx',
        note: 'Клик по BadCounter не запускает рендер. Кнопка слева запускает компонент, который пишет в пропс: React падает с ошибкой.',
      },
      {
        id: 'rule-no-nested-component',
        title: 'Нельзя объявлять компонент внутри компонента',
        file: 'lecture-1/demos/RuleNoNestedComponent.jsx',
        note: 'Введите текст в оба поля и перерисуйте родителя: во вложенном компоненте текст пропадёт.',
      },
      {
        id: 'purity',
        title: 'Чистота компонентов',
        file: 'lecture-1/demos/Purity.jsx',
        note: 'Нажмите «Перерисовать»: нечистые компоненты меняют результат при тех же пропсах.',
      },
      {
        id: 'unidirectional-flow',
        title: 'Однонаправленный поток данных',
        file: 'lecture-1/demos/UnidirectionalFlow.jsx',
        note: 'Данные идут вниз через пропсы, действия — вверх через колбэки.',
      },
      {
        id: 'lifting-state-up',
        title: 'Поднятие стейта',
        file: 'lecture-1/demos/LiftingStateUp.jsx',
        note: 'Фильтр и список — соседи. Их общий стейт поднят в родителя.',
      },
      {
        id: 'controlled-input',
        title: 'Управляемый и неуправляемый input',
        file: 'lecture-1/demos/ControlledInput.jsx',
        note: '«Заполнить оба поля» меняет стейт и пишет прямо в DOM через ref.',
      },
    ],
  },
  {
    id: 'lecture-2',
    title: 'Лекция 2',
    slides: 'https://docs.google.com/presentation/d/1d3PFhrsmVajiNwFA3OUtbwwlhrk6E9PNzFK-UHsGYig/',
    demos: [
      {
        id: 'lists',
        title: 'Списки: map, filter и Fragment',
        file: 'lecture-2/demos/Lists.jsx',
        note: 'Две части. Переключайте категории: сначала объекты отбираются фильтром, затем каждый превращается в компонент. «Удалить первый»: два соседних <li> на товар собирает Fragment с key.',
      },
      {
        id: 'keys',
        title: 'key: id, index и дубликаты',
        file: 'lecture-2/demos/Keys.jsx',
        note: 'Три части. Положите товары в корзину и нажмите «Развернуть порядок»: с key={index} счётчики остаются на местах, а не у товаров. Нажмите «Перерисовать родителя» в правой карточке: карточка вспыхивает, а с key={Math.random()} строки пересоздаются и счётчики обнуляются. У «Клавиатуры» и «Мыши» одинаковый id: положите их в корзину и нажмите «Удалить первый» — строки задваиваются, счётчики уходят чужим товарам, а React пишет предупреждение в консоль. «Сделать key уникальными» пересоздаёт список.',
      },
      {
        id: 'hooks-rules',
        title: 'Правила хуков',
        file: 'lecture-2/demos/HooksRules.jsx',
        note: 'Нажмите «Скрыть счётчик»: после раннего возврата второй хук не вызывается, и React падает с ошибкой.',
      },
      {
        id: 'state-init-snapshot',
        title: 'Инициализация и снимок стейта',
        file: 'lecture-2/demos/StateInitSnapshot.jsx',
        note: 'Две части. «Перерисовать»: без функции-инициализатора createState вызывается при каждом рендере, с ней — один раз. Три вызова setCount(count + 1) добавят единицу, три updater’а — три, а кнопка с задержкой показывает, что count в обработчике не меняется.',
      },
      {
        id: 'effect-deps-cleanup',
        title: 'Зависимости и cleanup эффекта',
        file: 'lecture-2/demos/EffectDepsCleanup.jsx',
        note: 'Три части. Нажимайте кнопки и смотрите в консоли, какой из трёх эффектов срабатывает. Cleanup выполняется перед новым запуском эффекта и при размонтировании. Важность отписки: меняйте интервал — без cleanup прежние интервалы продолжают тикать, и левый счётчик разгоняется.',
      },
      {
        id: 'effect-reactive-deps',
        title: 'Реактивные значения в зависимостях',
        file: 'lecture-2/demos/EffectReactiveDeps.jsx',
        note: 'Нажмите Count: эффекты с объектом и функцией из компонента выполняются при каждом рендере.',
      },
      {
        id: 'effect-set-state',
        title: 'setState внутри эффекта',
        file: 'lecture-2/demos/EffectSetState.jsx',
        note: 'Нажмите «Запустить» в левой карточке: вложенная карточка вспыхивает на каждом рендере, счётчик доходит до 10 и цепочка гаснет — сработало условие остановки. Запустите правый: условия нет, эффект вызывает рендер, рендер снова вызывает эффект, и так без конца.',
      },
      {
        id: 'memo-value',
        title: 'useMemo: пересчёт значения',
        file: 'lecture-2/demos/MemoValue.jsx',
        note: 'Нажимайте a + 1 и b + 1: без useMemo вычисление выполняется при каждом рендере, useMemo([a, b]) — при изменении a или b, а useMemo([a]) не видит b и держит устаревшее значение. «Перерисовать» меняет только tick: лишний рендер без изменения данных пересчитывает колонку без useMemo.',
      },
      {
        id: 'memo-references',
        title: 'useMemo и ссылочные значения',
        file: 'lecture-2/demos/MemoReferences.jsx',
        note: 'Три части. Откройте консоль: эффект на массиве из тела компонента срабатывает при каждом рендере, включая лишний по tick, а эффект на useMemo-массиве — только при изменении a. Объект и функция из тела компонента получают новую ссылку: мемоизация не работает, помогает вложенный useMemo. Полностью стабильное значение — useRef или useState.',
      },
      {
        id: 'ref-state-prev',
        title: 'ref и state, предыдущее значение',
        file: 'lecture-2/demos/RefStatePrev.jsx',
        note: 'Две части. Нажимайте обе кнопки в первой: ref.current растёт, но на экране его новое значение появляется только после рендера, вызванного setCount. Во второй один и тот же счётчик двумя способами: прошлое значение хранится в ref, обновляемом эффектом, или рядом с текущим в стейте.',
      },
      {
        id: 'ref-dom-forms',
        title: 'ref: DOM и формы',
        file: 'lecture-2/demos/RefDomForms.jsx',
        note: 'Три части. Фокус, выделение и запись в value напрямую в DOM — без стейта и лишних рендеров. В форме значения задаются через defaultValue и defaultChecked, а читаются из ref в момент отправки. Печатайте в оба поля третьей части: управляемый рендерится на каждый символ, неуправляемый — ни разу.',
      },
    ],
  },
  {
    id: 'lecture-3',
    title: 'Лекция 3',
    slides: 'https://docs.google.com/presentation/d/1y1PdAQWRK0-lGcJNX52wqnXOfPoTNJA24DrgNID8pBk/',
    demos: [
      {
        id: 'reconciliation',
        title: 'Согласование: type и key',
        file: 'lecture-3/demos/Reconciliation.jsx',
        note: 'В первых двух карточках проверьте, как React сохраняет состояние при прежних type и key и сбрасывает его при смене type. В третьей состояние сбрасывается только при смене key.',
      },
      {
        id: 'fiber-traversal',
        title: 'Fiber: обход дерева и причины рендера',
        file: 'lecture-3/demos/FiberTraversal.jsx',
        note: 'Откройте консоль. «Перерисовать корень» обходит дерево сверху вниз: Root → Left → Leaf A → Leaf B → Right → Leaf C. При этом вспыхивают все карточки. Кнопка Count в листе меняет только его состояние: в консоли один лог, вспыхивает один лист.',
      },
      {
        id: 'lifecycle',
        title: 'Жизненный цикл: render, commit, effects',
        file: 'lecture-3/demos/Lifecycle.jsx',
        note: 'Нажимайте «count + 1», «Размонтировать» и «Смонтировать», следя за консолью. При монтировании порядок такой: render → useLayoutEffect → useEffect. При обновлении перед эффектами вызываются cleanup, при размонтировании остаются только cleanup.',
      },
      {
        id: 'layout-effect',
        title: 'useLayoutEffect: до отрисовки',
        file: 'lecture-3/demos/LayoutEffect.jsx',
        note: '«Смонтировать заново» перезапускает три примера. Слева useEffect меняет состояние после отрисовки: блок появляется шириной 200px, затем сжимается до 100px. В двух других колонках useLayoutEffect меняет состояние или DOM до отрисовки.',
      },
      {
        id: 'custom-hooks',
        title: 'Кастомные хуки',
        file: 'lecture-3/demos/CustomHooks.jsx',
        note: 'Два вызова useCounter дают независимые состояния, но обновление любого перерисовывает весь компонент. useLimitedCounter расширяет useCounter ограничением, показывая, что хуки можно компоновать. В третьей части проверьте в консоли: тело хука и его эффект входят в рендер и жизненный цикл компонента. В четвёртой useMemo сохраняет ссылку для memo-потомка, но не отменяет рендер.',
      },
      {
        id: 'use-context',
        title: 'useContext: prop drilling и Provider',
        file: 'lecture-3/demos/UseContext.jsx',
        note: 'В первой части сравните prop drilling с useContext: промежуточные компоненты либо передают theme дальше, либо не знают о ней. Без memo смена темы перерисовывает оба поддерева. Во второй части проверьте значение по умолчанию вне Provider и значение Provider внутри него.',
      },
      {
        id: 'react-memo',
        title: 'React.memo: пропсы и useContext',
        file: 'lecture-3/demos/ReactMemo.jsx',
        note: 'Проверьте memo на примитивных, новых и стабильных пропсах: новый объект и новая функция вызывают рендер, ссылки из useMemo и useCallback — нет. Компаратор () => true оставляет прежнее значение. При смене темы prop drilling обновляет все memo-уровни, а useContext — только Leaf. Новый объект в value контекста обновляет потребителя, стабильный из useMemo — нет.',
      },
      {
        id: 'children-as-props',
        title: 'children как пропс',
        file: 'lecture-3/demos/ChildrenAsProps.jsx',
        note: 'children — обычный проп, а React-элемент остаётся объектом, пока не попадёт в дерево. Потомок, переданный через children, не рендерится при изменении состояния владельца; вложенный в его JSX — рендерится. Проверьте, как локальное состояние и состояние выше дерева влияют на вложенные элементы. В конце сравните render-функцию с useMemo и memo на обёртке или потомке.',
      },
      {
        id: 'react-compiler',
        title: 'React Compiler',
        file: 'lecture-3/demos/ReactCompiler.jsx',
        note: 'Сравните две одинаковые колонки. Без директивы «use memo» новые объект и колбэк вызывают рендер memo-потомка. С этой директивой React Compiler мемоизирует их, и потомок обновляется только при монтировании. В коде также показаны директивы для локального включения и отключения компилятора; глобальный режим указан в vite.config.js.',
      },
    ],
  },
  {
    id: 'lecture-4',
    title: 'Лекция 4',
    slides: 'https://docs.google.com/presentation/d/1R0q1AKbPa9GcwVMu3eq51QafDg8R0yoafV1lQ-3Soh8',
    demos: [
      {
        id: 'portals',
        title: 'ReactDOM.createPortal',
        file: 'lecture-4/demos/Portals.jsx',
        note: 'Сравнение подходов к рендеру UI-элементов через React Portals и напрямую в DOM.',
      },
      {
        id: 'modal-setups',
        title: 'Модальные окна на Portals VS стандартные',
        file: 'lecture-4/demos/ModalSetups.jsx',
        note: 'Стандартная модалка — потомок карточки в DOM: fixed inset-0 позиционируется от карточки с transform, а overflow: hidden её обрезает. Портальная рендерится в отдельный слой #modal-root в конце body, вне #root, и занимает весь экран. Во второй части внешняя и внутренняя модалки лежат в одном слое: внутренняя позже в DOM и при равном z-index сверху.',
      },
      {
        id: 'portals-and-context',
        title: 'Совместное использование Portals и ContextAPI',
        file: 'lecture-4/demos/PortalsAndContext.jsx',
        note: 'Тултип внутри модалки: портал меняет DOM-контейнер, но не React-дерево, поэтому тултип читает LayerContext оттуда, где написан, и ставит z = слой + 10. Inline-тултип с захардкоженным z = 10 работает внутри контекста стекинга модалки, а портальный с тем же z уходит под бэкдроп модалки z 50 — поэтому z надо брать из контекста, а не из константы.',
      },
      {
        id: 'error-boundary',
        title: 'ErrorBoundary: ownerStack и границы применимости',
        file: 'lecture-4/demos/ErrorBoundary.jsx',
        note: 'Две кнопки с ошибкой при рендере: без локального boundary ошибку ловит только общий DemoBoundary из App, и падает всё демо; с локальным DemoBoundary и кастомным fallback изолируется одна карточка, а в консоли componentDidCatch печатает ownerStack из React.captureOwnerStack(). Во второй части errorBoundary не срабатывает: ошибка в обработчике события и в setTimeout падают в консоль как uncaught, компонент продолжает жить.',
      },
      {
        id: 'use-transition',
        title: 'useTransition: медленный апдейт каунтера',
        file: 'lecture-4/demos/UseTransition.jsx',
        note: 'Две одинаковые карточки: «count + 1» перерисовывает 80 столбиков, каждый стоит 4 мс. Слева апдейт срочный — React рендерит карточку синхронно, и на ≈320 мс замирает всё: цифра, кнопки, часы под диаграммой. Справа тот же setCount вызван внутри startTransition: сразу показывается isPending, столбики рендерятся в фоне, и «Срочный + 1» отвечает, пока рендер идёт. Нажмите «count + 1» и сразу несколько раз «Срочный + 1». Сам рендер не стал быстрее: цифра появляется через те же ≈320 мс, а каждый срочный клик по дороге перезапускает переход с начала.',
      },
      {
        id: 'nested-transitions',
        title: 'Вложенные startTransition',
        file: 'lecture-4/demos/NestedTransitions.jsx',
        note: 'Три части, в каждой журнал коммитов показывает, что было на экране и через сколько мс после клика. В первой startTransition вызван внутри startTransition: вложенный вызов ничего не добавляет — три апдейта уходят одним переходом и одним коммитом, а isPending обоих хуков гаснет в нём же. Во второй «срочный» setState внутри скобок сам становится переходом: чтобы он попал в первый коммит, его надо вынести за скобки. В третьей — await внутри startTransition: после него область перехода закрыта, апдейт рендерится синхронно и блокирует поток, а isPending ещё висит. Вложенный startTransition после await возвращает переход: срочный клик проходит сразу, а недоделанный рендер перезапускается.',
      },
      {
        id: 'use-deferred-value',
        title: 'useDeferredValue',
        file: 'lecture-4/demos/UseDeferredValue.jsx',
        note: 'Две части. В первой два одинаковых поля поиска и медленный список. Слева поле и список читают один стейт: каждая буква ждёт полного рендера списка. Справа список получает useDeferredValue(query): поле отвечает сразу, список догоняет фоновым рендером, который перезапускается на каждой новой букве. Нажмите «Напечатать «esoft»» в обеих карточках: на пять нажатий слева пять отрисовок списка и задержка ввода ≈400 мс, справа одна отрисовка и ≈1 мс. Во второй части query приходит пропсом: компонент не вызывает setState и открывает переход внутри себя.',
      },
      {
        id: 'use-optimistic',
        title: 'useOptimistic',
        file: 'lecture-4/demos/UseOptimistic.jsx',
        note: 'Две части. В первой отправьте сообщение: оно появится в списке сразу, с пометкой «отправляется…», и станет обычным, когда через 2 с ответит сервер. Поставьте галочку «Сервер вернёт ошибку»: оптимистичное сообщение исчезнет, реальные данные не изменятся, появится ошибка. addOptimistic вызывается внутри startTransition, а setMessages после await — снова внутри startTransition, иначе на один кадр в списке появится дубль. Во второй части addOptimistic вызван прямо в обработчике клика: React пишет в консоль «An optimistic state update occurred outside a transition or action», а значение попадает в список на один коммит и тут же снимается.',
      },
      {
        id: 'ref-targets',
        title: 'Куда указывает ref',
        file: 'lecture-4/demos/RefTargets.jsx',
        note: 'Слева ref висит прямо на input: в ref.current попадает сам DOM-узел, и родителю доступно всё — focus(), select(), чтение и запись value. Справа тот же ref передан компоненту PlainField, внутри которого тоже есть input: функция-компонент — не DOM-узел, поэтому ref.current остаётся null и ни одна кнопка не срабатывает. Компонент мог бы пробросить ref на внутренний input — но тогда родитель снова получил бы всю внутренность. Как показать родителю только нужное — в следующих двух демках.',
      },
      {
        id: 'use-imperative-handle',
        title: 'useImperativeHandle: API для родителя',
        file: 'lecture-4/demos/UseImperativeHandle.jsx',
        note: 'ProfileForm держит поля в собственном стейте, а через useImperativeHandle показывает родителю ровно три метода: focus (ставит фокус на первое незаполненное поле), clear и submit — async-функция, которая возвращает результат родителю и рисует «Сохранено» внутри формы. Кнопки — у родителя, и кнопка «что в ref.current?» печатает только focus, clear, submit: ни значений полей, ни DOM-узлов внутри нет. deps — [name, email]: методы читают значения полей из замыкания, и хэндл пересоздаётся при каждом изменении. В React 19 ref приходит обычным пропсом, forwardRef не нужен.',
      },
      {
        id: 'imperative-handle-deps',
        title: 'useImperativeHandle и deps',
        file: 'lecture-4/demos/UseImperativeHandleDeps.jsx',
        note: 'deps у useImperativeHandle работают как у useMemo. Слева у счётчика deps пустые: хэндл создался один раз и навсегда запомнил count = 0. Накликайте счётчик и нажмите «перечитать ref.current.value» — родитель увидит 0, хотя внутри компонента счётчик растёт. Справа deps [count]: хэндл пересоздаётся при каждом изменении, и родитель видит актуальное значение. Линтер ругается на пропущенный count в левой карточке намеренно — так и задумано.',
      },
    ],
  },
  {
    id: 'lecture-5',
    title: 'Лекция 5',
    slides: 'https://docs.google.com/presentation/d/1B_UNUZV6qq9svYYZS2Ict5NaaXGklOYpag13GA_aEYc/',
    demos: [
      {
        id: 'controlled-form',
        title: 'Рукописная controlled-форма',
        file: 'lecture-5/demos/ControlledForm.tsx',
        note: 'Три части. Печатайте в поля: карточки вспыхивают и счётчик рендеров растёт на каждый символ — значение проходит через стейт. Кнопка «Заполнить» в первой части меняет только стейт, и текст в поле меняется вместе с ним. Во второй части кнопка «Отправить» включается, как только заполнены все поля: производное значение считается прямо в рендере. В третьей отправьте пустую форму — ошибки появятся во всех полях; введите email на taken.ru — сервер ответит ошибкой, и она ляжет в поле email.',
      },
      {
        id: 'uncontrolled-form',
        title: 'Рукописная uncontrolled-форма',
        file: 'lecture-5/demos/UncontrolledForm.tsx',
        note: 'Четыре части. В первой печатайте: карточка не вспыхивает и счётчик не растёт — значения лежат в DOM, а читаются из ref в момент отправки. «Записать в DOM» меняет поле без стейта и рендера. Во второй отправьте форму: new FormData(form) собирает все поля с name; снимите галочку — ключа agree в объекте не будет, а возраст придёт строкой. В третьей отправьте пустую форму: браузер сам покажет сообщения, несовпадение паролей задано через setCustomValidity. Включите noValidate: теперь форму проверяет обработчик через reportValidity(). В четвёртой живая подсказка о паролях требует стейта — карточка вспыхивает на каждый символ.',
      },
      {
        id: 'zod-schema',
        title: 'Zod: схема и safeParse',
        file: 'lecture-5/demos/ZodSchema.tsx',
        note: 'Пять частей. В первой печатайте в поля: safeParse не бросает исключение, а возвращает либо success с обработанными данными, либо список issues — путь до поля, код и сообщение. Нажмите «Заполнить правильно»: в data age станет числом, email — строчными буквами. Во второй — таблица типов z.input и z.output. В третьей наберите пароль: superRefine добавляет несколько ошибок сразу. В четвёртой кнопка переключает язык сообщений по умолчанию через z.config(z.locales.ru()). В пятой pick собирает схему входа из схемы регистрации. Схема — в src/lecture-5/support/registrationSchema.ts.',
      },
      {
        id: 'rhf-zod',
        title: 'React Hook Form + Zod',
        file: 'lecture-5/demos/RhfZod.tsx',
        note: 'Две части. В первой та же форма, но правила заданы zod-схемой: zodResolver сам прогоняет значения через схему и раскладывает ошибки по полям. Печатайте — рендера нет; отправьте пустую форму — ошибки появятся под полями, а фокус встанет на первое невалидное. Кнопки mode переключают момент проверки: onSubmit, onBlur или onChange; смена режима пересоздаёт форму. Введите email на taken.ru — ошибка сервера ляжет в email через setError. Во второй части панель с флагами вынесена в потомка с useFormState: флаги обновляются, а форма не рендерится.',
      },
      {
        id: 'formik-yup',
        title: 'Formik + Yup',
        file: 'lecture-5/demos/FormikYup.tsx',
        note: 'Три части. В первой та же форма на Formik с Yup-схемой: значения живут в стейте Formik, поэтому форма рендерится на каждый символ — сравните со счётчиком в демке про RHF. Отправьте пустую форму: Formik пометит все поля тронутыми и покажет ошибки; email на taken.ru вернёт ошибку сервера в поле через setErrors. Во второй переключите validateOnChange и validateOnBlur: объект errors обновляется по-разному, а показывается ошибка только у тронутых полей. В третьей та же форма с zod-схемой через функцию validate: Formik безразлична библиотека, ей нужен объект «поле: сообщение».',
      },
    ],
  },
];

// Номер демо — её место в списке
for (const lecture of LECTURES) {
  lecture.demos.forEach((demo, index) => {
    demo.number = index + 1;
  });
}

const resolveRoute = (route) => {
  const [lectureId, demoId] = route.split('/').filter(Boolean);
  const lecture = LECTURES.find((item) => item.id === lectureId) ?? LECTURES[0];
  const demo = lecture.demos.find((item) => item.id === demoId) ?? lecture.demos[0];
  const Demo = demos[`./${demo.file}`];
  return { lecture, demo, Demo };
};

export { LECTURES, resolveRoute };
