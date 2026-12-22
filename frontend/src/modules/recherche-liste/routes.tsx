// Module recherche-liste : Recherche, « À regarder plus tard » et historique.
// Toute nouvelle page du module s'ajoute ici, pas dans App.tsx.
import type { RouteObject } from 'react-router-dom';
import PageRecherche from './pages/PageRecherche';
import PageMaListe from './pages/PageMaListe';

export const routes: RouteObject[] = [
  { path: '/eleve/recherche', element: <PageRecherche /> },
  { path: '/eleve/ma-liste', element: <PageMaListe /> },
];
