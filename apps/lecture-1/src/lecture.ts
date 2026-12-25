import type { HtmlPage, LectureDefinition } from '@eschool/lecture';

// Страница на чистом HTML лежит в public/demos/html: vite не обрабатывает её и копирует в сборку
// как есть. Адрес считается от этого модуля, а не от страницы: в dev страницу отдаёт дев-сервер
// лекции, даже когда лекцию показывает общий хост на другом порту
const page = (file: string): HtmlPage => ({
  file: `demos/html/${file}`,
  url: new URL(`${import.meta.env.BASE_URL}demos/html/${file}`, import.meta.url).href,
});

const lecture = {
  id: 'lecture-1',
  title: 'Лекция 1',
  slides: 'https://docs.google.com/presentation/d/1i5Hr_d6Fr8G7x9cqogbPLd3hLk6WkFfsJl1oko7-bas/',
  demos: [
    {
      id: 'html-counter',
      title: 'Счётчик: где хранить состояние',
      html: page('1-simple.html'),
      note: 'Состояние живёт в переменной, и после каждого изменения render() нужно вызывать самому. Второй вариант, где состоянием владеет сам DOM, лежит в файле под комментарием.',
    },
    {
      id: 'html-xss',
      title: 'XSS через innerHTML',
      html: page('2-xss.html'),
      note: 'Одна и та же строка попадает на страницу двумя способами: через innerHTML выполняется скрипт, через textContent выводится текст.',
    },
    {
      id: 'html-order-form',
      title: 'Форма заказа: чистый HTML',
      html: page('3-complex.html'),
      note: '«Компоненты» создают свои узлы один раз, а после каждого изменения состояния сами обновляют их. Второй способ — собрать форму в строку и вставить через innerHTML — лежит в файле под комментарием.',
    },
    {
      id: 'order-form',
      title: 'Та же форма на React',
      file: 'demos/OrderForm.jsx',
      note: 'Всё состояние живёт в OrderForm. Вниз уходят значения и колбэки, а сбрасывать можно всё, раздел или один товар.',
    },
    {
      id: 'jsx-xss',
      title: 'XSS в JSX',
      file: 'demos/JsxXss.jsx',
      note: 'У каждого поля своя кнопка «Вставить опасный пейлоад»: слева пейлоад выведется как текст, справа выполнится скрипт.',
    },
    {
      id: 'children',
      title: 'children',
      file: 'demos/Children.jsx',
      note: 'То, что записано между тегами Card, приходит в компонент как props.children.',
    },
    {
      id: 'rule-no-mutation',
      title: 'Нельзя менять пропсы и стейт напрямую',
      file: 'demos/RuleNoMutation.jsx',
      note: 'Клик по BadCounter не запускает рендер. Кнопка слева запускает компонент, который пишет в пропс: React падает с ошибкой.',
    },
    {
      id: 'rule-no-nested-component',
      title: 'Нельзя объявлять компонент внутри компонента',
      file: 'demos/RuleNoNestedComponent.jsx',
      note: 'Введите текст в оба поля и перерисуйте родителя: во вложенном компоненте текст пропадёт.',
    },
    {
      id: 'purity',
      title: 'Чистота компонентов',
      file: 'demos/Purity.jsx',
      note: 'Нажмите «Перерисовать»: нечистые компоненты меняют результат при тех же пропсах.',
    },
    {
      id: 'unidirectional-flow',
      title: 'Однонаправленный поток данных',
      file: 'demos/UnidirectionalFlow.jsx',
      note: 'Данные идут вниз через пропсы, действия — вверх через колбэки.',
    },
    {
      id: 'lifting-state-up',
      title: 'Поднятие стейта',
      file: 'demos/LiftingStateUp.jsx',
      note: 'Фильтр и список — соседи. Их общий стейт поднят в родителя.',
    },
    {
      id: 'controlled-input',
      title: 'Управляемый и неуправляемый input',
      file: 'demos/ControlledInput.jsx',
      note: '«Заполнить оба поля» меняет стейт и пишет прямо в DOM через ref.',
    },
  ],
} satisfies LectureDefinition;

export default lecture;
