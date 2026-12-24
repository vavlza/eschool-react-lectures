import { Fragment, useEffect, useState } from 'react';
import clsx from 'clsx';
import { LECTURES, resolveRoute } from './lectures';
import DemoBoundary from './ui/DemoBoundary';

const readRoute = () => window.location.hash.slice(1);

function App() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const { lecture, demo, Demo } = resolveRoute(route);

  return (
    <>
      <div className="flex h-screen flex-col bg-slate-50 text-slate-800">
        <header className="flex h-14 shrink-0 items-center gap-8 border-b border-slate-200 bg-white px-5">
          <span className="text-lg font-bold tracking-tight">React · демо</span>
          <nav className="flex gap-1">
            {LECTURES.map((item) => (
              <a
                key={item.id}
                href={`#/${item.id}/${item.demos[0].id}`}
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
          {lecture.slides && (
            <a
              className="ml-auto text-sm text-sky-600 hover:underline"
              href={lecture.slides}
              target="_blank"
              rel="noreferrer"
            >
              Презентация
            </a>
          )}
        </header>

        <div className="flex min-h-0 flex-1">
          <aside className="w-96 shrink-0 overflow-y-auto border-r border-slate-200 bg-white px-3 py-4">
            {lecture.demos.map((item) => {
              const active = item.id === demo.id;
              return (
                <Fragment key={item.id}>
                  {/* Заголовок части — на первом демке части */}
                  {item.part && (
                    <p className="px-3 pt-4 pb-1 text-xs font-semibold tracking-wider text-slate-400 uppercase first:pt-0">
                      {item.part}
                    </p>
                  )}
                  <a
                    href={`#/${lecture.id}/${item.id}`}
                    className={clsx(
                      'flex gap-2 rounded-lg px-3 py-1.5 text-sm leading-5',
                      active
                        ? 'bg-sky-100 font-medium text-sky-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    )}
                  >
                    <span className="w-5 shrink-0 text-right tabular-nums text-slate-400">
                      {item.number}
                    </span>
                    <span className="flex-1">{item.title}</span>
                  </a>
                </Fragment>
              );
            })}
          </aside>

          <main key={route} className="min-w-0 flex-1 overflow-y-auto p-8">
            <h1 className="text-2xl font-bold tracking-tight">
              {demo.number}. {demo.title}
            </h1>
            {demo.note && <p className="mt-2 max-w-3xl text-slate-500">{demo.note}</p>}
            {demo.file && <p className="mt-1 font-mono text-xs text-slate-400">src/{demo.file}</p>}
            <div className="mt-6">
              {/* Файл с пометкой editor показывают в редакторе: в приложении его не открыть */}
              {Demo ? (
                <DemoBoundary key={route}>
                  <Demo />
                </DemoBoundary>
              ) : demo.editor ? (
                <p className="text-slate-500">
                  Этот файл открывают в редакторе: в приложении здесь только пояснение.
                </p>
              ) : (
                <p className="muted">Файл демо не найден</p>
              )}
            </div>
          </main>
        </div>
      </div>
      <div id="modal-root" onClick={() => console.log('click on modal root')} />
      <div id="snackbar-root" />
      <div id="tooltip-root" />
    </>
  );
}

export default App;
