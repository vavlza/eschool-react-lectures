import type { LectureDefinition } from '@eschool/lecture';

const lecture = {
  id: 'lecture-3',
  title: 'Лекция 3',
  slides: 'https://docs.google.com/presentation/d/1y1PdAQWRK0-lGcJNX52wqnXOfPoTNJA24DrgNID8pBk/',
  demos: [
    {
      id: 'reconciliation',
      title: 'Согласование: type и key',
      file: 'demos/Reconciliation.jsx',
      note: 'В первых двух карточках проверьте, как React сохраняет состояние при прежних type и key и сбрасывает его при смене type. В третьей состояние сбрасывается только при смене key.',
    },
    {
      id: 'fiber-traversal',
      title: 'Fiber: обход дерева и причины рендера',
      file: 'demos/FiberTraversal.jsx',
      note: 'Откройте консоль. «Перерисовать корень» обходит дерево сверху вниз: Root → Left → Leaf A → Leaf B → Right → Leaf C. При этом вспыхивают все карточки. Кнопка Count в листе меняет только его состояние: в консоли один лог, вспыхивает один лист.',
    },
    {
      id: 'lifecycle',
      title: 'Жизненный цикл: render, commit, effects',
      file: 'demos/Lifecycle.jsx',
      note: 'Нажимайте «count + 1», «Размонтировать» и «Смонтировать», следя за консолью. При монтировании порядок такой: render → useLayoutEffect → useEffect. При обновлении перед эффектами вызываются cleanup, при размонтировании остаются только cleanup.',
    },
    {
      id: 'layout-effect',
      title: 'useLayoutEffect: до отрисовки',
      file: 'demos/LayoutEffect.jsx',
      note: '«Смонтировать заново» перезапускает три примера. Слева useEffect меняет состояние после отрисовки: блок появляется шириной 200px, затем сжимается до 100px. В двух других колонках useLayoutEffect меняет состояние или DOM до отрисовки.',
    },
    {
      id: 'custom-hooks',
      title: 'Кастомные хуки',
      file: 'demos/CustomHooks.jsx',
      note: 'Два вызова useCounter дают независимые состояния, но обновление любого перерисовывает весь компонент. useLimitedCounter расширяет useCounter ограничением, показывая, что хуки можно компоновать. В третьей части проверьте в консоли: тело хука и его эффект входят в рендер и жизненный цикл компонента. В четвёртой useMemo сохраняет ссылку для memo-потомка, но не отменяет рендер.',
    },
    {
      id: 'use-context',
      title: 'useContext: prop drilling и Provider',
      file: 'demos/UseContext.jsx',
      note: 'В первой части сравните prop drilling с useContext: промежуточные компоненты либо передают theme дальше, либо не знают о ней. Без memo смена темы перерисовывает оба поддерева. Во второй части проверьте значение по умолчанию вне Provider и значение Provider внутри него.',
    },
    {
      id: 'react-memo',
      title: 'React.memo: пропсы и useContext',
      file: 'demos/ReactMemo.jsx',
      note: 'Проверьте memo на примитивных, новых и стабильных пропсах: новый объект и новая функция вызывают рендер, ссылки из useMemo и useCallback — нет. Компаратор () => true оставляет прежнее значение. При смене темы prop drilling обновляет все memo-уровни, а useContext — только Leaf. Новый объект в value контекста обновляет потребителя, стабильный из useMemo — нет.',
    },
    {
      id: 'children-as-props',
      title: 'children как пропс',
      file: 'demos/ChildrenAsProps.jsx',
      note: 'children — обычный проп, а React-элемент остаётся объектом, пока не попадёт в дерево. Потомок, переданный через children, не рендерится при изменении состояния владельца; вложенный в его JSX — рендерится. Проверьте, как локальное состояние и состояние выше дерева влияют на вложенные элементы. В конце сравните render-функцию с useMemo и memo на обёртке или потомке.',
    },
    {
      id: 'react-compiler',
      title: 'React Compiler',
      file: 'demos/ReactCompiler.jsx',
      note: 'Сравните две одинаковые колонки. Без директивы «use memo» новые объект и колбэк вызывают рендер memo-потомка. С этой директивой React Compiler мемоизирует их, и потомок обновляется только при монтировании. В коде также показаны директивы для локального включения и отключения компилятора; глобальный режим указан в packages/vite-config/index.js.',
    },
  ],
} satisfies LectureDefinition;

export default lecture;
