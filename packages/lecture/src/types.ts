// Данные лекции: их записывают в apps/<лекция>/src/lecture.ts

// Страница на чистом HTML: лекция показывает её во фрейме
export type HtmlPage = {
  // Путь относительно public/ лекции: лекция печатает его под заголовком демки
  file: string;
  // Адрес страницы на сервере
  url: string;
};

// Одна строка сайдбара
export type DemoDefinition = {
  id: string;
  title: string;
  // Заголовок части в сайдбаре над этой демкой
  part?: string;
  // Пояснение под заголовком демки
  note?: string;
  // Файл демо относительно src/ лекции
  file?: string;
  // Файл показывают в редакторе: демки в приложении нет, только заголовок с пояснением
  editor?: boolean;
  // Демка из другого приложения, 'имя/модуль': имя объявлено в remotes в vite.config.js лекции
  remote?: string;
  // Демка — страница на чистом HTML из public/ лекции
  html?: HtmlPage;
};

export type Demo = DemoDefinition & {
  // Номер демо — её место в списке
  number: number;
};

export type LectureDefinition = {
  id: string;
  title: string;
  // Презентация лекции
  slides?: string;
  demos: DemoDefinition[];
};
