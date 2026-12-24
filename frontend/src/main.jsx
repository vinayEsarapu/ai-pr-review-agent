console.log('Main.jsx started');
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
console.log('React imports loaded');


const root = createRoot(document.getElementById('root'));

requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
});