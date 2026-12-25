import { federation } from '@module-federation/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Общие зависимости Module Federation: у всех приложений одна копия, и какой из них хост — неважно.
// '@eschool/ui' — библиотека компонентов из packages/ui, 'react/' и 'react-dom/' — все их подпути,
// например react/jsx-runtime и react-dom/client
const SHARED = {
  react: { singleton: true },
  'react/': { singleton: true },
  'react-dom': { singleton: true },
  'react-dom/': { singleton: true },
  clsx: { singleton: true },
  '@eschool/ui': { singleton: true },
};

// Путь, под которым лежит сайт: '/' или, например, '/eschool-react-lectures/' на GitHub Pages.
// Задаётся переменной BASE_PATH при сборке
const BASE_PATH = (process.env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '');
const BASE = BASE_PATH ? `/${BASE_PATH}/` : '/';

/**
 * Конфигурация приложения из apps/: плагины и Module Federation.
 *
 * @param {object} options
 * @param {string} options.name Имя приложения — папка в apps/. Под ним приложение лежит в сборке,
 *   и им называют exposed-модули те, кто их грузит
 * @param {number} options.port Порт дев-сервера
 * @param {Record<string, string>} [options.exposes] Что приложение отдаёт другим:
 *   ключ — имя модуля, значение — файл внутри приложения
 * @param {Record<string, number>} [options.remotes] Что приложение грузит само, то есть в чём оно хост:
 *   ключ — имя, под которым модуль зовут в loadRemote('имя/модуль'), значение — порт дев-сервера
 *   того приложения. В сборке оно должно лежать в папке apps/<имя>
 */
export function appConfig({ name, port, exposes, remotes = {} }) {
  return defineConfig(({ command }) => {
    const dev = command === 'serve';
    // Приложение с remotes — хост: оно грузит другие приложения
    const isHost = Object.keys(remotes).length > 0;
    return {
      // В dev у каждого приложения свой origin. В сборке общий хост лежит в корне сайта,
      // остальные приложения — в папках со своими именами
      base: dev ? '/' : name === 'host' ? BASE : `${BASE}${name}/`,
      server: {
        port,
        // Порт хоста может быть занят: vite возьмёт следующий, лекции его не используют.
        // А вот порты лекций менять нельзя: по ним их ищет общий хост
        strictPort: name !== 'host',
        origin: `http://localhost:${port}`,
      },
      // По умолчанию плагин выбирает для общих зависимостей самую свежую версию среди хоста и всех
      // remote: для этого он грузит remoteEntry каждого remote при старте и добавляет на них
      // modulepreload. В монорепозитории версии общих зависимостей одинаковые, выбирать не из чего.
      // В режиме loaded-first берётся то, что загрузилось первым, а remote грузятся, когда их
      // запрашивают. modulepreload выключен, иначе браузер загрузит все remoteEntry со страницей
      ...(isHost && { build: { modulePreload: false } }),
      plugins: [
        federation({
          name,
          ...(exposes && { filename: 'remoteEntry.js', exposes }),
          ...(isHost && { shareStrategy: 'loaded-first' }),
          remotes: Object.fromEntries(
            Object.entries(remotes).map(([alias, remotePort]) => [
              alias,
              {
                type: 'module',
                name: alias,
                // В dev приложение отдаёт его дев-сервер, в сборке оно лежит в папке со своим именем
                entry: dev
                  ? `http://localhost:${remotePort}/remoteEntry.js`
                  : `${BASE}${alias}/remoteEntry.js`,
                shareScope: 'default',
              },
            ])
          ),
          shared: SHARED,
          // Типы лекций общий хост берёт из @eschool/lecture: типы из сборок remote не нужны
          dts: false,
          // Правки в коде лекции обновляются и на странице общего хоста
          dev: { remoteHmr: true },
        }),
        react(),
        // Запускает react compiler; закомментировать, если не нужен
        babel({
          presets: [
            // оптимизирует только opt-in компоненты с 'use memo' в начале
            reactCompilerPreset({ compilationMode: 'annotation' }),
            // // оптимизирует всё
            // reactCompilerPreset()
          ],
        }),
        tailwindcss(),
      ],
    };
  });
}
