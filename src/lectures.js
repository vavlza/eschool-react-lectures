// Порядок демо в сайдбаре задаётся здесь. Номер демо — её место в списке, он проставляется ниже автоматически.
// file — файл демо, путь указан относительно src/.
// демо на чистом HTML лежат в src/lecture-1/demos/html/ и в сайдбар не входят: их открывают отдельно.

const demos = import.meta.glob('./lecture-*/demos/*.jsx', { eager: true, import: 'default' });

const LECTURES = [
  {
    id: 'lecture-1',
    title: 'Лекция 1',
    slides: '',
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
    slides: '',
    demos: [
      {
        id: 'list-map',
        title: 'Ручная разметка и .map()',
        file: 'lecture-2/demos/ListMap.jsx',
        note: 'Нажмите «Добавить фрукт»: правый список следует за данными, левый расписан руками и останется прежним.',
      },
      {
        id: 'list-filter',
        title: 'Список объектов: filter().map()',
        file: 'lecture-2/demos/ListFilter.jsx',
        note: 'Переключайте категории: сначала объекты отбираются фильтром, затем каждый превращается в компонент.',
      },
      {
        id: 'fragment-key',
        title: 'Несколько элементов на пункт списка',
        file: 'lecture-2/demos/FragmentKey.jsx',
        note: 'Один товар — два соседних <li>. Собрать их помогает Fragment с key.',
      },
      {
        id: 'key-index',
        title: 'key: id или index',
        file: 'lecture-2/demos/KeyIndex.jsx',
        note: 'Положите товары в корзину и нажмите «Развернуть порядок»: с key={index} счётчики остаются на местах, а не у товаров.',
      },
      {
        id: 'key-random',
        title: 'key: Math.random()',
        file: 'lecture-2/demos/KeyRandom.jsx',
        note: 'Положите товары в корзину и перерисуйте родителя: с key={Math.random()} элементы пересоздаются и счётчики обнуляются.',
      },
      {
        id: 'key-duplicate',
        title: 'Дубликаты key',
        file: 'lecture-2/demos/KeyDuplicate.jsx',
        note: 'У «Клавиатуры» и «Мыши» одинаковый id. Положите их в корзину и нажмите «Удалить первый»: строки задваиваются, счётчики уходят чужим товарам, а React пишет предупреждение в консоль. «Сделать key уникальными» пересоздаёт список.',
      },
      {
        id: 'key-is-not-prop',
        title: 'key не приходит в пропсы',
        file: 'lecture-2/demos/KeyIsNotProp.jsx',
        note: 'props.key всегда undefined, а React предупреждает в консоли. Если id нужен внутри компонента, передайте его отдельным пропсом.',
      },
      {
        id: 'hooks-rules',
        title: 'Правила хуков',
        file: 'lecture-2/demos/HooksRules.jsx',
        note: 'Нажмите «Скрыть счётчик»: после раннего возврата второй хук не вызывается, и React падает с ошибкой.',
      },
      {
        id: 'state-init',
        title: 'Инициализация стейта',
        file: 'lecture-2/demos/StateInit.jsx',
        note: 'Нажмите «Перерисовать»: без функции-инициализатора createId вызывается при каждом рендере, с ней — один раз.',
      },
      {
        id: 'state-snapshot',
        title: 'Стейт — снимок',
        file: 'lecture-2/demos/StateSnapshot.jsx',
        note: 'Три вызова setCount(count + 1) добавят единицу, три updater’а — три. Кнопка с задержкой показывает, что count в обработчике не меняется.',
      },
      {
        id: 'state-batching',
        title: 'Пакетное обновление',
        file: 'lecture-2/demos/StateBatching.jsx',
        note: 'Каждая строка в консоли — один рендер. Три вызова setColor в одном обработчике дают одну строку. Значения затирают друг друга, updater’ы применяются по очереди.',
      },
      {
        id: 'effect-deps',
        title: 'Зависимости эффекта',
        file: 'lecture-2/demos/EffectDeps.jsx',
        note: 'Нажимайте кнопки и смотрите, какой из трёх эффектов срабатывает.',
      },
      {
        id: 'effect-cleanup',
        title: 'Cleanup',
        file: 'lecture-2/demos/EffectCleanup.jsx',
        note: 'Cleanup выполняется перед новым запуском эффекта и при размонтировании.',
      },
      {
        id: 'effect-subscription',
        title: 'Подписка на внешнюю систему',
        file: 'lecture-2/demos/EffectSubscription.jsx',
        note: 'Меняйте интервал: без cleanup прежние интервалы продолжают тикать, и левый счётчик разгоняется.',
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
        note: 'Слева счётчик останавливается на 10. Запустите правый: эффект вызывает рендер, рендер снова вызывает эффект, и так без конца.',
      },
      {
        id: 'effect-derived-values',
        title: 'Производные значения без useEffect',
        file: 'lecture-2/demos/EffectDerivedValues.jsx',
        note: 'На каждое нажатие левый компонент рендерится дважды, правый — один раз.',
      },
      {
        id: 'effect-sync-props',
        title: 'Синхронизация стейта с пропсами',
        file: 'lecture-2/demos/EffectSyncProps.jsx',
        note: 'Нажмите «Счётчик» в каждом столбце, затем смените пользователя. Результат одинаковый, а рендеров на него разное количество: смотрите в консоли.',
      },
      {
        id: 'ref-vs-state',
        title: 'ref и state',
        file: 'lecture-2/demos/RefVsState.jsx',
        note: 'Нажимайте обе кнопки: ref.current растёт, но на экране его новое значение появляется только после рендера, вызванного setCount.',
      },
      {
        id: 'ref-dom',
        title: 'ref для работы с DOM',
        file: 'lecture-2/demos/RefDom.jsx',
        note: 'Фокус, выделение и запись в value напрямую в DOM — без стейта и лишних рендеров.',
      },
      {
        id: 'ref-prev-value',
        title: 'Предыдущее значение',
        file: 'lecture-2/demos/RefPrevValue.jsx',
        note: 'Один и тот же счётчик двумя способами. Прошлое значение хранится в ref, обновляемом эффектом, или рядом с текущим в стейте.',
      },
      {
        id: 'ref-uncontrolled-form',
        title: 'Неуправляемая форма',
        file: 'lecture-2/demos/RefUncontrolledForm.jsx',
        note: 'Значения задаются через defaultValue и defaultChecked, а читаются из ref в момент отправки.',
      },
      {
        id: 'controlled-vs-uncontrolled',
        title: 'Управляемый и неуправляемый input',
        file: 'lecture-2/demos/ControlledVsUncontrolled.jsx',
        note: 'Печатайте в оба поля: управляемый рендерится на каждый символ, неуправляемый — ни разу.',
      },
      {
        id: 'state-stable-value',
        title: 'Стабильное значение через useState',
        file: 'lecture-2/demos/StateStableValue.jsx',
        note: 'Нажмите «Перерисовать»: id меняется только в левом столбце, а лишние вызовы nextValue считает и средний.',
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
