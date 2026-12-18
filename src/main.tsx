import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './lib/catalog';
import App from './App';
import './styles.css';

registerSW({ immediate: true });
// demande au navigateur de ne pas effacer la base locale
navigator.storage?.persist?.().catch(() => {});

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
