// Le module est monté deux fois par routes.tsx sans toucher à App.tsx :
// - sous /eleve/... (dans MiseEnPageEleve, avec menu latéral et protection par session),
// - sous /catalogue/... (dans MiseEnPagePublique, accessible sans connexion).
// Tous les liens internes du catalogue utilisent le préfixe de la page courante.
import { useLocation } from 'react-router-dom';

export function prefixePourChemin(chemin: string): '/eleve' | '/catalogue' {
  return chemin.startsWith('/eleve') ? '/eleve' : '/catalogue';
}

export function usePrefixeCatalogue(): '/eleve' | '/catalogue' {
  return prefixePourChemin(useLocation().pathname);
}

/** Lien vers les chapitres d'une matière dans une classe précise (un chapitre dépend des deux). */
export function lienChapitres(prefixe: string, matiereId: number, classeId?: number): string {
  const base = `${prefixe}/matieres/${matiereId}/chapitres`;
  return classeId ? `${base}?classe=${classeId}` : base;
}

/** Convertit un paramètre d'URL en identifiant positif, ou undefined s'il est absent/invalide. */
export function idPositif(brut: string | null | undefined): number | undefined {
  if (!brut) return undefined;
  const n = Number(brut);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}
