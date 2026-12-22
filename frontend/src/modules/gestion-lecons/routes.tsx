// Module gestion-lecons : Création, modification et publication des leçons.
// Toute nouvelle page du module s'ajoute ici, pas dans App.tsx.
import type { RouteObject } from 'react-router-dom';
import PageListeLecons from './pages/PageListeLecons';
import PageAjoutLecon from './pages/PageAjoutLecon';
import PageModificationLecon from './pages/PageModificationLecon';

export const routes: RouteObject[] = [
  { path: '/admin/lecons', element: <PageListeLecons /> },
  { path: '/admin/lecons/ajout', element: <PageAjoutLecon /> },
  { path: '/admin/lecons/:leconId/modifier', element: <PageModificationLecon /> },
];
