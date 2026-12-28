// Langue de l'interface : français par défaut, choix gardé dans le navigateur.
// Dans un composant : const langue = useLangue(); puis textes[langue].
import { useSyncExternalStore } from 'react';

export type Langue = 'fr' | 'en';

const CLE = 'savoirplus-langue';
const abonnes = new Set<() => void>();

export function lireLangue(): Langue {
  return localStorage.getItem(CLE) === 'en' ? 'en' : 'fr';
}

export function appliquerLangue(langue: Langue) {
  document.documentElement.lang = langue;
}

export function changerLangue(langue: Langue) {
  localStorage.setItem(CLE, langue);
  appliquerLangue(langue);
  abonnes.forEach((prevenir) => prevenir());
}

function abonner(prevenir: () => void) {
  abonnes.add(prevenir);
  return () => {
    abonnes.delete(prevenir);
  };
}

export const useLangue = () => useSyncExternalStore(abonner, lireLangue);

/** Code régional pour les nombres et les dates. */
export const region = (langue: Langue) => (langue === 'en' ? 'en-GB' : 'fr-FR');
