// Module lecture : Détails d'une leçon, lecture vidéo et interactions.
// Toute nouvelle page du module s'ajoute ici, pas dans App.tsx.
import type { RouteObject } from 'react-router-dom';
import PageDetailsLecon from './pages/PageDetailsLecon';
import PageLectureVideo from './pages/PageLectureVideo';

export const routes: RouteObject[] = [
  { path: '/eleve/lecons/:leconId', element: <PageDetailsLecon /> },
  { path: '/eleve/lecons/:leconId/lecture', element: <PageLectureVideo /> },
];
