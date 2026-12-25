import { createLecture } from '@eschool/lecture';
import lecture from './lecture';

const demos = import.meta.glob(['./demos/*.jsx', './demos/*.tsx'], {
  eager: true,
  import: 'default',
});

// Сайдбар с демками лекции. В общем хосте этот модуль грузится как './Lecture', без хоста его запускает main.tsx
export default createLecture(lecture, demos);
