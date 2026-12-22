// Module utilisateurs : Profils et gestion des comptes.
// Toute nouvelle page du module s'ajoute ici, pas dans App.tsx.
import type { RouteObject } from 'react-router-dom';
import PageProfilEleve from './pages/PageProfilEleve';
import PageListeUtilisateurs from './pages/PageListeUtilisateurs';
import PageDetailsUtilisateur from './pages/PageDetailsUtilisateur';
import PageProfilAdmin from './pages/PageProfilAdmin';

export const routes: RouteObject[] = [
  { path: '/eleve/profil', element: <PageProfilEleve /> },
  { path: '/admin/utilisateurs', element: <PageListeUtilisateurs /> },
  { path: '/admin/utilisateurs/:utilisateurId', element: <PageDetailsUtilisateur /> },
  { path: '/admin/profil', element: <PageProfilAdmin /> },
];
