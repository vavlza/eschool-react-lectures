import { lazy, Suspense, useState, type ComponentType } from 'react';
import { DemoBoundary } from '@eschool/ui';
import { loadRemoteModule } from './remote';

// Демка из другого приложения: грузится через Module Federation, когда её открывают в сайдбаре
export function RemoteDemo({ remote }: { remote: string }) {
  // Компонент создаётся один раз на монтирование, иначе демка будет грузиться при каждом рендере
  const [Demo] = useState(() => lazy(() => loadRemoteModule<ComponentType>(remote)));

  return (
    <DemoBoundary
      // Неудачный импорт браузер запоминает до перезагрузки, поэтому кнопка перезагружает страницу
      fallback={
        <div className="rounded-xl border border-red-300 bg-red-50 p-6">
          <p className="font-semibold text-red-700">Демка «{remote}» не загрузилась</p>
          <p className="mt-2 text-sm text-red-800">
            Это модуль из другого приложения. Проверьте, что оно запущено и объявлено в remotes в
            vite.config.js лекции, затем перезагрузите страницу.
          </p>
          <button type="button" className="btn mt-4" onClick={() => window.location.reload()}>
            Перезагрузить страницу
          </button>
        </div>
      }
    >
      <Suspense fallback={<p className="muted">Демка из другого приложения загружается…</p>}>
        <Demo />
      </Suspense>
    </DemoBoundary>
  );
}
