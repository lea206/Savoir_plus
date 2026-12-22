// Module pilotage : Tableau de bord, statistiques et modération.
// Toute nouvelle page du module s'ajoute ici, pas dans App.tsx.
import type { RouteObject } from 'react-router-dom';
import PageTableauDeBordAdmin from './pages/PageTableauDeBordAdmin';
import PageStatistiques from './pages/PageStatistiques';
import PageModeration from './pages/PageModeration';

export const routes: RouteObject[] = [
  { path: '/admin', element: <PageTableauDeBordAdmin /> },
  { path: '/admin/statistiques', element: <PageStatistiques /> },
  { path: '/admin/moderation', element: <PageModeration /> },
];
