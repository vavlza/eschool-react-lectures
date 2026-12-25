import { createRoot } from 'react-dom/client';
import type { ComponentType } from 'react';
import { PortalRoots } from './PortalRoots';
import type { LectureDefinition } from './types';
import './styles.css';

// Лекция, открытая отдельно от общего хоста: тот же сайдбар и поле с контентом, а вместо выбора
// лекций — заголовок с названием и ссылкой на презентацию. Адреса демок те же, что в общем хосте
export const mountLecture = (lecture: LectureDefinition, Lecture: ComponentType) => {
  const root = document.getElementById('root');
  if (!root) {
    throw new Error('Нет #root: лекцию монтируют в index.html приложения');
  }

  createRoot(root).render(
    <>
      <div className="flex h-screen flex-col bg-slate-50 text-slate-800">
        <header className="flex h-14 shrink-0 items-center gap-8 border-b border-slate-200 bg-white px-5">
          <span className="text-lg font-bold tracking-tight">React · демо</span>
          <span className="text-sm text-slate-500">{lecture.title}</span>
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
          <Lecture />
        </div>
      </div>
      <PortalRoots />
    </>
  );
};
