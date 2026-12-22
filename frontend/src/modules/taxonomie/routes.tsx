// Module taxonomie : Gestion des niveaux, matières et chapitres.
// Toute nouvelle page du module s'ajoute ici, pas dans App.tsx.
import type { RouteObject } from 'react-router-dom';
import PageGestionSystemes from './pages/PageGestionSystemes';
import PageGestionCycles from './pages/PageGestionCycles';
import PageGestionClasses from './pages/PageGestionClasses';
import PageGestionMatieres from './pages/PageGestionMatieres';
import PageGestionChapitres from './pages/PageGestionChapitres';

export const routes: RouteObject[] = [
  { path: '/admin/systemes', element: <PageGestionSystemes /> },
  { path: '/admin/cycles', element: <PageGestionCycles /> },
  { path: '/admin/classes', element: <PageGestionClasses /> },
  { path: '/admin/matieres', element: <PageGestionMatieres /> },
  { path: '/admin/chapitres', element: <PageGestionChapitres /> },
];
