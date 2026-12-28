// PROVISOIRE : données d'exemple de l'écran 01, en attendant GET /api/vitrine.
// Chiffres des maquettes ; leçons et formules de base-de-donnees/donnees/.
// À supprimer quand la page sera reliée à l'API.
import type { Vitrine } from './types';

const maths = { nom: 'Mathématiques', symbole: '∫', couleur: 'maths' } as const;
const physique = { nom: 'Physique-Chimie', symbole: 'λ', couleur: 'physique' } as const;

export const vitrineExemple: Vitrine = {
  nombreLecons: 1200,
  nombreClasses: 18,
  nombreSystemes: 2,
  lecons: [
    {
      id: 5, titre: 'Équations du premier degré', chapitre: 'Calcul algébrique', matiere: maths,
      enseignant: 'M. Tchoumi Jean', duree: 720, nombreVues: 115, datePublication: '2026-12-11', reserveeAbonnes: false,
    },
    {
      id: 4, titre: "Oscillations libres d'un circuit RLC", chapitre: 'Circuits électriques RLC', matiere: physique,
      enseignant: 'Mme Nguema Claire', duree: 1080, nombreVues: 64, datePublication: '2026-12-09', reserveeAbonnes: true,
    },
    {
      id: 3, titre: 'Primitives usuelles', chapitre: 'Intégrales et primitives', matiere: maths,
      enseignant: 'M. Tchoumi Jean', duree: 840, nombreVues: 76, datePublication: '2026-12-07', reserveeAbonnes: false,
    },
  ],
  formules: [
    {
      id: 1, nom: 'Mensuel', prix: 1500, dureeMois: 1,
      avantages: ['Accès illimité aux leçons réservées', 'Téléchargement des fiches PDF'],
    },
    {
      id: 2, nom: 'Trimestriel', prix: 4000, dureeMois: 3,
      avantages: ['Accès illimité aux leçons réservées', 'Téléchargement des fiches PDF', 'Économie de 500 FCFA'],
    },
    {
      id: 3, nom: 'Annuel', prix: 12000, dureeMois: 12,
      avantages: ["Accès illimité toute l'année", 'Téléchargement des fiches PDF', 'Économie de 6 000 FCFA'],
    },
  ],
};
