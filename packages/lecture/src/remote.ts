import { loadRemote } from '@module-federation/runtime';
import type { ComponentType } from 'react';
import type { LectureDefinition } from './types';

// Лекция — remote для общего хоста. Он общается с ней через два модуля:
// './meta' — данные лекции, './Lecture' — сама лекция: сайдбар и поле с контентом.
// Имена объявлены в exposes в vite.config.js лекции.

// loadRemote возвращает null, если модуля в контейнере нет: для вызывающего это та же ошибка загрузки
export const loadRemoteModule = async <T>(id: string): Promise<{ default: T }> => {
  const module = await loadRemote<{ default: T }>(id);
  if (!module) {
    throw new Error(`[Module Federation] Модуль ${id} не найден`);
  }
  return module;
};

export const loadLectureMeta = (id: string) => loadRemoteModule<LectureDefinition>(`${id}/meta`);

export const loadLecture = (id: string) => loadRemoteModule<ComponentType>(`${id}/Lecture`);
