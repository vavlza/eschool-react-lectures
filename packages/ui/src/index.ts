// Библиотека компонентов на Tailwind: общая для всех приложений (shared в Module Federation).
// Пакет отдаёт исходники, без сборки: приложения транспилируют его вместе со своим кодом.
// Типы (ButtonProps, CardProps, …) экспортируются отсюда же.

export type { ButtonProps } from './Button';
export { default as Button } from './Button';

export type { CardProps } from './Card';
export { default as Card } from './Card';

export { default as DemoBoundary } from './DemoBoundary';

export { default as FlashingCard } from './FlashingCard';

export type { ModalProps } from './Modal';
export { default as Modal } from './Modal';

export type { RowProps } from './Row';
export { default as Row } from './Row';

export type { SnackbarProps } from './Snackbar';
export { default as Snackbar } from './Snackbar';

export type { StackProps } from './Stack';
export { default as Stack } from './Stack';

export type { TextProps } from './Text';
export { default as Text } from './Text';
