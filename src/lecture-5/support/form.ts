import type { Registration } from './server';

export const EMPTY_VALUES: Registration = {
  name: '',
  email: '',
  age: '',
  password: '',
  confirm: '',
  agree: false,
};

export const LABELS: Record<keyof Registration, string> = {
  name: 'Имя',
  email: 'Email',
  age: 'Возраст',
  password: 'Пароль',
  confirm: 'Пароль ещё раз',
  agree: 'Соглашаюсь с условиями',
};

// Текстовые поля формы и типы их input
export const TEXT_FIELDS = ['name', 'email', 'age', 'password', 'confirm'] as const;
export type TextField = (typeof TEXT_FIELDS)[number];

export const INPUT_TYPE: Record<TextField, string> = {
  name: 'text',
  email: 'email',
  age: 'number',
  password: 'password',
  confirm: 'password',
};

// Текст ошибки для каждого поля: undefined — ошибки нет
export type FieldErrors = Partial<Record<keyof Registration, string>>;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
