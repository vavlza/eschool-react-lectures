import { appConfig } from '@eschool/vite-config';

// Лекция — remote для общего хоста: под своим хедером он показывает './Lecture' — сайдбар и демки,
// а './meta' читает ради ссылки на презентацию. Открытая отдельно, лекция запускается из src/main.tsx.
// А для приложения todo лекция сама хост: его демку последней части она показывает в поле с контентом
export default appConfig({
  name: 'lecture-6',
  port: 5106,
  exposes: {
    './meta': './src/lecture.ts',
    './Lecture': './src/Lecture.tsx',
  },
  remotes: {
    todo: 5201,
  },
});
