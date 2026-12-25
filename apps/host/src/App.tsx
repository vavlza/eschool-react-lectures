import { Suspense, lazy, useEffect, useState } from 'react';
import clsx from 'clsx';
import { DemoBoundary } from '@eschool/ui';
import {
  loadLecture,
  loadLectureMeta,
  parseRoute,
  PortalRoots,
  useHashRoute,
  type LectureDefinition,
} from '@eschool/lecture';
import { LECTURES } from '../lectures.config';

function useLectureMeta(id: string): LectureDefinition | undefined {
  const [loaded, setLoaded] = useState<{ id: string; meta: LectureDefinition } | null>(null);

  useEffect(() => {
    let actual = true;
    loadLectureMeta(id).then(
      (module) => {
        if (actual) {
          setLoaded({ id, meta: module.default });
        }
      },
      // Данные не пришли: хедер обходится без ссылки на презентацию, лекция сообщит об ошибке сама
      () => {}
    );
    return () => {
      actual = false;
    };
  }, [id]);

  return loaded?.id === id ? loaded.meta : undefined;
}

// Лекция грузится из своего приложения. Неудачную загрузку в той же странице не повторить:
// браузер запоминает неудачный импорт модуля до перезагрузки, поэтому её и предлагает кнопка.
// Адрес при перезагрузке сохраняется
function LectureSlot({ id, title }: { id: string; title: string }) {
  const [Lecture] = useState(() => lazy(() => loadLecture(id)));

  return (
    <DemoBoundary
      fallback={
        <main className="min-w-0 flex-1 overflow-y-auto p-8">
          <div className="rounded-xl border border-red-300 bg-red-50 p-6">
            <p className="font-semibold text-red-700">Лекция «{title}» не загрузилась</p>
            {import.meta.env.DEV && (
              <p className="mt-2 text-sm text-red-800">
                В dev у лекции свой дев-сервер. Запустите его командой{' '}
                <code className="font-mono">npm run dev -- {id}</code>, затем перезагрузите
                страницу.
              </p>
            )}
            <button type="button" className="btn mt-4" onClick={() => window.location.reload()}>
              Перезагрузить страницу
            </button>
          </div>
        </main>
      }
    >
      <Suspense fallback={<p className="p-8 text-slate-500">Лекция загружается…</p>}>
        <Lecture />
      </Suspense>
    </DemoBoundary>
  );
}

function App() {
  const route = useHashRoute();
  const { lectureId } = parseRoute(route);
  const lecture = LECTURES.find((item) => item.id === lectureId) ?? LECTURES[0];
  const meta = useLectureMeta(lecture.id);

  return (
    <>
      <div className="flex h-screen flex-col bg-slate-50 text-slate-800">
        <header className="flex h-14 shrink-0 items-center gap-8 border-b border-slate-200 bg-white px-5">
          <span className="text-lg font-bold tracking-tight">React · демо</span>
          <nav className="flex gap-1">
            {/* Адрес без демки открывает первую демку лекции */}
            {LECTURES.map((item) => (
              <a
                key={item.id}
                href={`#/${item.id}`}
                className={clsx(
                  'rounded-lg px-3 py-1.5 text-sm font-medium',
                  item.id === lecture.id
                    ? 'bg-sky-100 text-sky-700'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                )}
              >
                {item.title}
              </a>
            ))}
          </nav>
          {meta?.slides && (
            <a
              className="ml-auto text-sm text-sky-600 hover:underline"
              href={meta.slides}
              target="_blank"
              rel="noreferrer"
            >
              Презентация
            </a>
          )}
        </header>

        <div className="flex min-h-0 flex-1">
          {/* key пересоздаёт лекцию при переключении: у каждой свой lazy */}
          <LectureSlot key={lecture.id} id={lecture.id} title={lecture.title} />
        </div>
      </div>
      <PortalRoots />
    </>
  );
}

export default App;
