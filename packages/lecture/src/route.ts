import { useEffect, useState } from 'react';

// Адрес внутри страницы — то, что в URL после #: '/lecture-1/order-form'. Общий хост и лекция читают
// его из одного места, поэтому лекция ничего не знает о хосте и в обоих режимах работает одинаково.

const readRoute = () => window.location.hash.slice(1);

export function useHashRoute(): string {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}

export const parseRoute = (route: string) => {
  const [lectureId, demoId] = route.split('/').filter(Boolean);
  return { lectureId, demoId };
};

// В общем хосте адрес '#/lecture-1/demo'. Лекция, открытая отдельно, принимает его же,
// чтобы адрес из общего хоста открывал ту же демку, и короткий '#/demo'
export const readDemoId = (route: string, lectureId: string): string | undefined => {
  const [first, second] = route.split('/').filter(Boolean);
  return first === lectureId ? second : first;
};

// Ссылка на демку: одна и та же для общего хоста и для отдельной лекции
export const routeHash = (lectureId: string, demoId: string) => `#/${lectureId}/${demoId}`;
