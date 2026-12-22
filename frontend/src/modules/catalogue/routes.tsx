// Module catalogue : Parcours système, cycle, classe, matière, chapitre, leçons.
// Toute nouvelle page du module s'ajoute ici, pas dans App.tsx.
import type { RouteObject } from 'react-router-dom';
import PageExploration from './pages/PageExploration';
import PageSystemes from './pages/PageSystemes';
import PageClasses from './pages/PageClasses';
import PageMatieres from './pages/PageMatieres';
import PageChapitres from './pages/PageChapitres';
import PageLeconsChapitre from './pages/PageLeconsChapitre';

export const routes: RouteObject[] = [
  { path: '/eleve/exploration', element: <PageExploration /> },
  { path: '/eleve/systemes', element: <PageSystemes /> },
  { path: '/eleve/systemes/:systemeId/classes', element: <PageClasses /> },
  { path: '/eleve/classes/:classeId/matieres', element: <PageMatieres /> },
  { path: '/eleve/matieres/:matiereId/chapitres', element: <PageChapitres /> },
  { path: '/eleve/chapitres/:chapitreId/lecons', element: <PageLeconsChapitre /> },
];
