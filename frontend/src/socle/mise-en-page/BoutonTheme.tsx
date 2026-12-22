// Bouton de changement de thème clair / sombre.
import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { changerTheme, lireTheme } from '../theme/theme';

export default function BoutonTheme() {
  const [theme, setTheme] = useState(lireTheme);
  const suivant = theme === 'dark' ? 'light' : 'dark';

  return (
    <button
      className="btn-icon bordered"
      type="button"
      aria-label={suivant === 'dark' ? 'Passer au thème sombre' : 'Passer au thème clair'}
      onClick={() => {
        changerTheme(suivant);
        setTheme(suivant);
      }}
    >
      {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
    </button>
  );
}
