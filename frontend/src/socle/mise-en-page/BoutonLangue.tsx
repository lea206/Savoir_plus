// Bouton FR / EN : la langue active est mise en valeur.
import { Globe } from 'lucide-react';
import { changerLangue, useLangue } from '../langue/langue';

export default function BoutonLangue() {
  const langue = useLangue();
  return (
    <button
      className="lang-btn"
      type="button"
      aria-label={langue === 'fr' ? 'FR / EN : passer en anglais' : 'FR / EN: switch to French'}
      onClick={() => changerLangue(langue === 'fr' ? 'en' : 'fr')}
    >
      <Globe size={16} aria-hidden="true" />
      <span className={langue === 'fr' ? 'active' : ''}>FR</span>
      <span className="separateur" aria-hidden="true">/</span>
      <span className={langue === 'en' ? 'active' : ''}>EN</span>
    </button>
  );
}
