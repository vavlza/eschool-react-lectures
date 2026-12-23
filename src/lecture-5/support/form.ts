// Анкета из демо лекции 5. Общее у демок только начальные значения и их тип. Подписи полей,
// варианты пола и правила появления зависимых полей записаны отдельно в каждой демке

export type ProfileValues = {
  firstName: string;
  lastName: string;
  middleName: string;
  noMiddleName: boolean;
  // Всё, что приходит из input, — строки: число из поля type="number" тоже сначала строка
  age: string;
  // Пол — один из вариантов или пустая строка, пока ничего не выбрано
  gender: 'male' | 'female' | '';
  armyServed: boolean;
  workingPensioner: boolean;
  employer: string;
};

export const EMPTY_VALUES: ProfileValues = {
  firstName: '',
  lastName: '',
  middleName: '',
  noMiddleName: false,
  age: '',
  gender: '',
  armyServed: false,
  workingPensioner: false,
  employer: '',
};
