import wait from '../../utils/wait';

// Значения формы регистрации. Всё, что приходит из input, — строки: число из поля type="number"
// тоже сначала строка. Чекбокс — boolean
export type Registration = {
  name: string;
  email: string;
  age: string;
  password: string;
  confirm: string;
  agree: boolean;
};

export type ServerResult<T> =
  { ok: true; data: T } | { ok: false; field: 'email'; message: string };

// Фейковый сервер: отвечает через 800 мс. Email на домене taken.ru считает занятым
export const registerUser = async <T extends { email: string }>(
  data: T
): Promise<ServerResult<T>> => {
  await wait(800);

  if (data.email.endsWith('@taken.ru')) {
    return { ok: false, field: 'email', message: 'Этот email уже занят' };
  }
  return { ok: true, data };
};
