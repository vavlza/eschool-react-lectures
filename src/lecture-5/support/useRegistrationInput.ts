import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { EMPTY_VALUES } from './form';
import type { Registration } from './server';

// Стейт значений формы и один обработчик на все поля: имя поля в разметке совпадает с ключом в стейте.
// Как это работает — в демке «Рукописная controlled-форма»
export const useRegistrationInput = () => {
  const [values, setValues] = useState<Registration>(EMPTY_VALUES);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = event.target;
    const field = event.target.name as keyof Registration;
    const next = event.target.type === 'checkbox' ? checked : value;
    setValues((current) => ({ ...current, [field]: next }));
  };

  return { values, handleChange, setValues };
};
