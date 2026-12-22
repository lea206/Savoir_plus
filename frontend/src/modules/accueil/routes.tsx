// Module accueil : Page publique et tableau de bord de l'élève.
// Toute nouvelle page du module s'ajoute ici, pas dans App.tsx.
import type { RouteObject } from 'react-router-dom';
import PageAccueilPublic from './pages/PageAccueilPublic';
import PageTableauDeBordEleve from './pages/PageTableauDeBordEleve';

export const routes: RouteObject[] = [
  { path: '/', element: <PageAccueilPublic /> },
  { path: '/eleve', element: <PageTableauDeBordEleve /> },
];
