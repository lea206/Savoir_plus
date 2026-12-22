import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { appliquerTheme, lireTheme } from './socle/theme/theme';

// Le thème est appliqué avant l'affichage pour éviter un flash clair.
appliquerTheme(lireTheme());

createRoot(document.getElementById('root')!).render(<App />);
