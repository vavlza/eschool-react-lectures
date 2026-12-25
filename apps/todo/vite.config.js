import { appConfig } from '@eschool/vite-config';

// Приложение с демкой для лекции 6: она грузит './App' и показывает его в поле с контентом.
// Открытое отдельно, приложение запускается из src/main.jsx
export default appConfig({
  name: 'todo',
  port: 5201,
  exposes: {
    './App': './src/App.jsx',
  },
});
