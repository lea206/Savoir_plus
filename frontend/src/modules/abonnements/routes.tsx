// Module abonnements : Formules, souscription, paiement simulé et gestion.
// Toute nouvelle page du module s'ajoute ici, pas dans App.tsx.
import type { RouteObject } from 'react-router-dom';
import PageAbonnement from './pages/PageAbonnement';
import PagePaiement from './pages/PagePaiement';
import PageLeconReservee from './pages/PageLeconReservee';
import PageGestionAbonnements from './pages/PageGestionAbonnements';

export const routes: RouteObject[] = [
  { path: '/eleve/abonnement', element: <PageAbonnement /> },
  { path: '/eleve/paiement', element: <PagePaiement /> },
  { path: '/eleve/acces-abonnes', element: <PageLeconReservee /> },
  { path: '/admin/abonnements', element: <PageGestionAbonnements /> },
];
