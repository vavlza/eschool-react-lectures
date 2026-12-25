import { appConfig } from '@eschool/vite-config';

// Лекция — remote для общего хоста: под своим хедером он показывает './Lecture' — сайдбар и демки,
// а './meta' читает ради ссылки на презентацию. Открытая отдельно, лекция запускается из src/main.tsx
export default appConfig({
  name: 'lecture-4',
  port: 5104,
  exposes: {
    './meta': './src/lecture.ts',
    './Lecture': './src/Lecture.tsx',
  },
});
