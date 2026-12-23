import wait from '../../utils/wait';

// Фейковый сервер: отвечает через 800 мс теми же данными, что пришли. За время ожидания форма
// показывает состояние «отправляю»
export const saveProfile = async <T>(data: T): Promise<T> => {
  await wait(800);
  return data;
};
