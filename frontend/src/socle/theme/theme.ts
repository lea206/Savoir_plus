// Thème clair ou sombre : attribut data-theme sur <html>, choix gardé dans le navigateur.
export type Theme = 'light' | 'dark';

const CLE = 'savoirplus-theme';

export function lireTheme(): Theme {
  return localStorage.getItem(CLE) === 'dark' ? 'dark' : 'light';
}

export function appliquerTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

export function changerTheme(theme: Theme) {
  localStorage.setItem(CLE, theme);
  appliquerTheme(theme);
}
