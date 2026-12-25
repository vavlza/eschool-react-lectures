import { createElement, type ComponentType } from 'react';
import { Lecture } from './Lecture';
import type { LectureDefinition } from './types';

// Лекция с подставленными данными и демками: компонент без пропсов. Его приложение отдаёт
// общему хосту как './Lecture', а без хоста монтирует через mountLecture
export const createLecture = (
  lecture: LectureDefinition,
  demos: Record<string, unknown>
): ComponentType => {
  function BoundLecture() {
    return createElement(Lecture, { lecture, demos });
  }

  return BoundLecture;
};
