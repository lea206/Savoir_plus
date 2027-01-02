// Module catalogue : Parcours système, cycle, classe, matière, chapitre, leçons.
// Toute nouvelle page du module s'ajoute ici, pas dans App.tsx.
// App.tsx répartit automatiquement les routes selon leur préfixe (sans le modifier) :
// - /eleve/...   → dans MiseEnPageEleve (menu latéral, session élève requise),
// - /catalogue... → dans MiseEnPagePublique (navigation publique en lecture seule, sans connexion).
import { Navigate, type RouteObject } from 'react-router-dom';
import PageExploration from './pages/PageExploration';
import PageSystemes from './pages/PageSystemes';
import PageClasses from './pages/PageClasses';
import PageMatieres from './pages/PageMatieres';
import PageChapitres from './pages/PageChapitres';
import PageLeconsChapitre from './pages/PageLeconsChapitre';
import './catalogue.css';

export const routes: RouteObject[] = [
  // Espace élève connecté (écrans 07 à 12 sous le menu « Explorer »).
  { path: '/eleve/exploration', element: <PageExploration /> },
  { path: '/eleve/systemes', element: <PageSystemes /> },
  { path: '/eleve/systemes/:systemeId/classes', element: <PageClasses /> },
  { path: '/eleve/classes/:classeId/matieres', element: <PageMatieres /> },
  { path: '/eleve/matieres/:matiereId/chapitres', element: <PageChapitres /> },
  { path: '/eleve/chapitres/:chapitreId/lecons', element: <PageLeconsChapitre /> },

  // Leçons de Mvesso-André contiennent des liens fixes vers /eleve/catalogue : on les renvoie vers l'exploration.
  { path: '/eleve/catalogue', element: <Navigate to="/eleve/exploration" replace /> },

  // Catalogue public (liste des systèmes, cycles et classes accessible sans connexion).
  { path: '/catalogue', element: <Navigate to="/catalogue/exploration" replace /> },
  { path: '/catalogue/exploration', element: <PageExploration /> },
  { path: '/catalogue/systemes', element: <PageSystemes /> },
  { path: '/catalogue/systemes/:systemeId/classes', element: <PageClasses /> },
  { path: '/catalogue/classes/:classeId/matieres', element: <PageMatieres /> },
  { path: '/catalogue/matieres/:matiereId/chapitres', element: <PageChapitres /> },
  { path: '/catalogue/chapitres/:chapitreId/lecons', element: <PageLeconsChapitre /> },
];
