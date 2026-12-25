import type { LectureDefinition } from '@eschool/lecture';

const lecture = {
  id: 'lecture-4',
  title: 'Лекция 4',
  slides: 'https://docs.google.com/presentation/d/1R0q1AKbPa9GcwVMu3eq51QafDg8R0yoafV1lQ-3Soh8',
  demos: [
    {
      id: 'portals',
      title: 'ReactDOM.createPortal',
      file: 'demos/Portals.jsx',
      note: 'Сравнение подходов к рендеру UI-элементов через React Portals и напрямую в DOM.',
    },
    {
      id: 'modal-setups',
      title: 'Модальные окна на Portals VS стандартные',
      file: 'demos/ModalSetups.jsx',
      note: 'Стандартная модалка — потомок карточки в DOM: fixed inset-0 позиционируется от карточки с transform, а overflow: hidden её обрезает. Портальная рендерится в отдельный слой #modal-root в конце body, вне #root, и занимает весь экран. Во второй части внешняя и внутренняя модалки лежат в одном слое: внутренняя позже в DOM и при равном z-index сверху.',
    },
    {
      id: 'portals-and-context',
      title: 'Совместное использование Portals и ContextAPI',
      file: 'demos/PortalsAndContext.jsx',
      note: 'Тултип внутри модалки: портал меняет DOM-контейнер, но не React-дерево, поэтому тултип читает LayerContext оттуда, где написан, и ставит z = слой + 10. Inline-тултип с захардкоженным z = 10 работает внутри контекста стекинга модалки, а портальный с тем же z уходит под бэкдроп модалки z 50 — поэтому z надо брать из контекста, а не из константы.',
    },
    {
      id: 'error-boundary',
      title: 'ErrorBoundary: ownerStack и границы применимости',
      file: 'demos/ErrorBoundary.jsx',
      note: 'Две кнопки с ошибкой при рендере: без локального boundary ошибку ловит только общий DemoBoundary из каркаса лекции, и падает всё демо; с локальным DemoBoundary и кастомным fallback изолируется одна карточка, а в консоли componentDidCatch печатает ownerStack из React.captureOwnerStack(). Во второй части errorBoundary не срабатывает: ошибка в обработчике события и в setTimeout падают в консоль как uncaught, компонент продолжает жить.',
    },
    {
      id: 'use-transition',
      title: 'useTransition: медленный апдейт каунтера',
      file: 'demos/UseTransition.jsx',
      note: 'Две одинаковые карточки: «count + 1» перерисовывает 80 столбиков, каждый стоит 4 мс. Слева апдейт срочный — React рендерит карточку синхронно, и на ≈320 мс замирает всё: цифра, кнопки, часы под диаграммой. Справа тот же setCount вызван внутри startTransition: сразу показывается isPending, столбики рендерятся в фоне, и «Срочный + 1» отвечает, пока рендер идёт. Нажмите «count + 1» и сразу несколько раз «Срочный + 1». Сам рендер не стал быстрее: цифра появляется через те же ≈320 мс, а каждый срочный клик по дороге перезапускает переход с начала.',
    },
    {
      id: 'nested-transitions',
      title: 'Вложенные startTransition',
      file: 'demos/NestedTransitions.jsx',
      note: 'Три части, в каждой журнал коммитов показывает, что было на экране и через сколько мс после клика. В первой startTransition вызван внутри startTransition: вложенный вызов ничего не добавляет — три апдейта уходят одним переходом и одним коммитом, а isPending обоих хуков гаснет в нём же. Во второй «срочный» setState внутри скобок сам становится переходом: чтобы он попал в первый коммит, его надо вынести за скобки. В третьей — await внутри startTransition: после него область перехода закрыта, апдейт рендерится синхронно и блокирует поток, а isPending ещё висит. Вложенный startTransition после await возвращает переход: срочный клик проходит сразу, а недоделанный рендер перезапускается.',
    },
    {
      id: 'use-deferred-value',
      title: 'useDeferredValue',
      file: 'demos/UseDeferredValue.jsx',
      note: 'Две части. В первой два одинаковых поля поиска и медленный список. Слева поле и список читают один стейт: каждая буква ждёт полного рендера списка. Справа список получает useDeferredValue(query): поле отвечает сразу, список догоняет фоновым рендером, который перезапускается на каждой новой букве. Нажмите «Напечатать «esoft»» в обеих карточках: на пять нажатий слева пять отрисовок списка и задержка ввода ≈400 мс, справа одна отрисовка и ≈1 мс. Во второй части query приходит пропсом: компонент не вызывает setState и открывает переход внутри себя.',
    },
    {
      id: 'use-optimistic',
      title: 'useOptimistic',
      file: 'demos/UseOptimistic.jsx',
      note: 'Две части. В первой отправьте сообщение: оно появится в списке сразу, с пометкой «отправляется…», и станет обычным, когда через 2 с ответит сервер. Поставьте галочку «Сервер вернёт ошибку»: оптимистичное сообщение исчезнет, реальные данные не изменятся, появится ошибка. addOptimistic вызывается внутри startTransition, а setMessages после await — снова внутри startTransition, иначе на один кадр в списке появится дубль. Во второй части addOptimistic вызван прямо в обработчике клика: React пишет в консоль «An optimistic state update occurred outside a transition or action», а значение попадает в список на один коммит и тут же снимается.',
    },
    {
      id: 'ref-targets',
      title: 'Куда указывает ref',
      file: 'demos/RefTargets.jsx',
      note: 'Слева ref висит прямо на input: в ref.current попадает сам DOM-узел, и родителю доступно всё — focus(), select(), чтение и запись value. Справа тот же ref передан компоненту PlainField, внутри которого тоже есть input: функция-компонент — не DOM-узел, поэтому ref.current остаётся null и ни одна кнопка не срабатывает. Компонент мог бы пробросить ref на внутренний input — но тогда родитель снова получил бы всю внутренность. Как показать родителю только нужное — в следующих двух демках.',
    },
    {
      id: 'use-imperative-handle',
      title: 'useImperativeHandle: API для родителя',
      file: 'demos/UseImperativeHandle.jsx',
      note: 'ProfileForm держит поля в собственном стейте, а через useImperativeHandle показывает родителю ровно три метода: focus (ставит фокус на первое незаполненное поле), clear и submit — async-функция, которая возвращает результат родителю и рисует «Сохранено» внутри формы. Кнопки — у родителя, и кнопка «что в ref.current?» печатает только focus, clear, submit: ни значений полей, ни DOM-узлов внутри нет. deps — [name, email]: методы читают значения полей из замыкания, и хэндл пересоздаётся при каждом изменении. В React 19 ref приходит обычным пропсом, forwardRef не нужен.',
    },
    {
      id: 'imperative-handle-deps',
      title: 'useImperativeHandle и deps',
      file: 'demos/UseImperativeHandleDeps.jsx',
      note: 'deps у useImperativeHandle работают как у useMemo. Слева у счётчика deps пустые: хэндл создался один раз и навсегда запомнил count = 0. Накликайте счётчик и нажмите «перечитать ref.current.value» — родитель увидит 0, хотя внутри компонента счётчик растёт. Справа deps [count]: хэндл пересоздаётся при каждом изменении, и родитель видит актуальное значение. Линтер ругается на пропущенный count в левой карточке намеренно — так и задумано.',
    },
  ],
} satisfies LectureDefinition;

export default lecture;
