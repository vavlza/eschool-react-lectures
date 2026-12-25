import { appConfig } from '@eschool/vite-config';
import { LECTURES } from './lectures.config.ts';

// Общий хост: сам рисует только хедер с выбором лекций, а лекцию — сайдбар и демки — грузит
// из её приложения. Список лекций и их порты — в lectures.config.ts
export default appConfig({
  name: 'host',
  port: 5173,
  remotes: Object.fromEntries(LECTURES.map(({ id, port }) => [id, port])),
});
