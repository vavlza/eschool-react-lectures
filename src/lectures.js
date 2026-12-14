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
        note: 'Вставьте вредоносный текст: слева он выведется как текст, справа выполнится скрипт.',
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
