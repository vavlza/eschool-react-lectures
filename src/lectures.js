// Порядок демо в сайдбаре задаётся здесь. Номер демо — её место в списке, он проставляется ниже автоматически.
// file — файл демо, путь указан относительно src/.
// демо на чистом HTML лежат в src/lecture-1/demos/html/ и в сайдбар не входят: их открывают отдельно.

const demos = import.meta.glob('./lecture-*/demos/*.jsx', { eager: true, import: 'default' });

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
