import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './page.css';
import App from './App.jsx';

// main здесь, а не в App: в лекции App попадает внутрь уже готового main
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <main>
      <App />
    </main>
  </StrictMode>
);
