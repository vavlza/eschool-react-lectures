import { Fragment, type ComponentType } from 'react';
import clsx from 'clsx';
import { DemoBoundary } from '@eschool/ui';
import { HtmlDemo } from './HtmlDemo';
import { RemoteDemo } from './RemoteDemo';
import { readDemoId, routeHash, useHashRoute } from './route';
import type { Demo, LectureDefinition } from './types';
import './styles.css';

type LectureProps = {
  lecture: LectureDefinition;
  // Карта из import.meta.glob: ключ — './demos/Файл.jsx', значение — компонент демки
  demos: Record<string, unknown>;
};

// Лекция: сайдбар со списком демок и поле с контентом. Какую демку показать, лекция читает
// из адреса страницы
export function Lecture({ lecture, demos }: LectureProps) {
  const route = useHashRoute();
  const items: Demo[] = lecture.demos.map((demo, index) => ({ ...demo, number: index + 1 }));
  const demo = items.find((item) => item.id === readDemoId(route, lecture.id)) ?? items[0];
  if (!demo) {
    return null;
  }
  const Demo = demo.file ? (demos[`./${demo.file}`] as ComponentType | undefined) : undefined;
  // Страница на чистом HTML занимает всё поле с контентом по высоте
  const isPage = Boolean(demo.html);

  return (
    <>
      <aside className="w-96 shrink-0 overflow-y-auto border-r border-slate-200 bg-white px-3 py-4">
        {items.map((item) => {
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
                href={routeHash(lecture.id, item.id)}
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

      <main
        key={demo.id}
        className={clsx('min-w-0 flex-1 overflow-y-auto p-8', isPage && 'flex flex-col')}
      >
        <h1 className="text-2xl font-bold tracking-tight">
          {demo.number}. {demo.title}
        </h1>
        {demo.note && <p className="mt-2 max-w-3xl text-slate-500">{demo.note}</p>}
        {demo.file && (
          <p className="mt-1 font-mono text-xs text-slate-400">
            apps/{lecture.id}/src/{demo.file}
          </p>
        )}
        {demo.html && (
          <p className="mt-1 font-mono text-xs text-slate-400">
            apps/{lecture.id}/public/{demo.html.file}
            <a
              href={demo.html.url}
              target="_blank"
              rel="noreferrer"
              className="ml-4 font-sans text-sky-600 hover:underline"
            >
              Открыть отдельно
            </a>
          </p>
        )}
        {demo.remote && <p className="mt-1 font-mono text-xs text-slate-400">{demo.remote}</p>}
        <div className={clsx('mt-6', isPage && 'flex flex-1 flex-col')}>
          {demo.html ? (
            <HtmlDemo title={demo.title} url={demo.html.url} />
          ) : demo.remote ? (
            <RemoteDemo remote={demo.remote} />
          ) : Demo ? (
            <DemoBoundary>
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
    </>
  );
}
