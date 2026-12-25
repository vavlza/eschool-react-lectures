import { createRoot } from 'react-dom/client';
import App from './App';
import '@eschool/ui/styles.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Нет #root: приложение монтируют в index.html');
}

createRoot(root).render(<App />);
