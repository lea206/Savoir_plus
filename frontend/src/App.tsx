// Assemble les routes des modules. Ne pas modifier pour ajouter une page :
// passer par le fichier routes.tsx du module concerné.
import { createBrowserRouter, RouterProvider, type RouteObject } from 'react-router-dom';
import MiseEnPageAdmin from './socle/mise-en-page/MiseEnPageAdmin';
import MiseEnPageEleve from './socle/mise-en-page/MiseEnPageEleve';
import MiseEnPagePublique from './socle/mise-en-page/MiseEnPagePublique';
import PageAccesRefuse from './socle/pages/PageAccesRefuse';
import PageIntrouvable from './socle/pages/PageIntrouvable';
import { routes as auth } from './modules/auth/routes';
import { routes as accueil } from './modules/accueil/routes';
import { routes as catalogue } from './modules/catalogue/routes';
import { routes as lecture } from './modules/lecture/routes';
import { routes as rechercheListe } from './modules/recherche-liste/routes';
import { routes as abonnements } from './modules/abonnements/routes';
import { routes as utilisateurs } from './modules/utilisateurs/routes';
import { routes as taxonomie } from './modules/taxonomie/routes';
import { routes as gestionLecons } from './modules/gestion-lecons/routes';
import { routes as pilotage } from './modules/pilotage/routes';
import { Suspense } from 'react';
import ErreurRoute from './socle/pages/ErreurRoute';
import EtatChargement from './socle/composants/EtatChargement';
import BandeauHorsConnexion from './socle/composants/BandeauHorsConnexion';
import BarreChargement from './socle/composants/BarreChargement';

const toutes: RouteObject[] = [
  ...auth,
  ...accueil,
  ...catalogue,
  ...lecture,
  ...rechercheListe,
  ...abonnements,
  ...utilisateurs,
  ...taxonomie,
  ...gestionLecons,
  ...pilotage,
];

const estAdmin = (r: RouteObject) => r.path!.startsWith('/admin');
const estEleve = (r: RouteObject) => r.path!.startsWith('/eleve');

// const routeur = createBrowserRouter([
//   { element: <MiseEnPageEleve />, children: toutes.filter(estEleve) },
//   { element: <MiseEnPageAdmin />, children: toutes.filter(estAdmin) },
//   {
//     element: <MiseEnPagePublique />,
//     children: [
//       ...toutes.filter((r) => !estEleve(r) && !estAdmin(r)),
//       { path: '/acces-refuse', element: <PageAccesRefuse /> },
//       { path: '*', element: <PageIntrouvable /> },
//     ],
//   },
// ]);
// export default function App() {
//   return <RouterProvider router={routeur} />;
// }

const routeur = createBrowserRouter([
  { element: <MiseEnPageEleve />, errorElement: <ErreurRoute />, children: toutes.filter(estEleve) },
  { element: <MiseEnPageAdmin />, errorElement: <ErreurRoute />, children: toutes.filter(estAdmin) },
  {
    element: <MiseEnPagePublique />,
    errorElement: <ErreurRoute />,
    children: [
      ...toutes.filter((r) => !estEleve(r) && !estAdmin(r)),
      { path: '/acces-refuse', element: <PageAccesRefuse /> },
      { path: '*', element: <PageIntrouvable /> },
    ],
  },
]);

export default function App() {
  return (
    <>
      <BandeauHorsConnexion />
      <BarreChargement />
      <Suspense fallback={<EtatChargement ecranComplet />}>
        <RouterProvider router={routeur} />
      </Suspense>
    </>
  );
}


