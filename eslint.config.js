import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  // apps/*/public — статические файлы (демо лекции 1 на чистом HTML): vite копирует их в сборку
  // как есть. Линтер их не проверяет
  globalIgnores(['**/dist', 'apps/*/public/**']),
  {
    files: ['**/*.{js,jsx,mjs}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
  // TypeScript-файлы: парсер и правила из typescript-eslint, остальные правила те же
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
  // Скрипты и конфигурация сборки выполняются в Node, а не в браузере
  {
    files: ['**/*.mjs', '**/vite.config.{js,ts}', 'packages/vite-config/**', 'eslint.config.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
  // Файлы лекции 6 для показа в редакторе: результат примера дальше по коду не используется,
  // ошибки в строках под @ts-expect-error намеренные, тип {} в примерах показывают нарочно, а let
  // без перезаписи показывает, как литерал расширяется до string
  {
    files: ['apps/lecture-6/src/basics/**/*.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-expect-error': false }],
      'prefer-const': 'off',
      'no-useless-assignment': 'off',
    },
  },
]);
