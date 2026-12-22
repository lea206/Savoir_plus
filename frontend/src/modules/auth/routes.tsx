// Module auth : Connexion, inscription et mot de passe.
// Toute nouvelle page du module s'ajoute ici, pas dans App.tsx.
import type { RouteObject } from 'react-router-dom';
import PageConnexion from './pages/PageConnexion';
import PageInscription from './pages/PageInscription';
import PageMotDePasseOublie from './pages/PageMotDePasseOublie';
import PageReinitialisation from './pages/PageReinitialisation';

export const routes: RouteObject[] = [
  { path: '/connexion', element: <PageConnexion /> },
  { path: '/inscription', element: <PageInscription /> },
  { path: '/mot-de-passe-oublie', element: <PageMotDePasseOublie /> },
  { path: '/reinitialisation', element: <PageReinitialisation /> },
];
