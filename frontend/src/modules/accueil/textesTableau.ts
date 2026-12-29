// Textes du tableau de bord de l'élève, en français et en anglais.
import type { Langue } from '@/src/socle/langue/langue';

const s = (n: number) => (n > 1 ? 's' : '');

const fr = {
  bonjour: (prenom: string) => `Bonjour ${prenom}`,
  semaine: (vues: number, objectif: number) => {
    const debut = vues ? `Tu as regardé ${vues} leçon${s(vues)} cette semaine.` : "Tu n'as pas encore regardé de leçon cette semaine.";
    if (!objectif) return debut;
    const reste = objectif - vues;
    return `${debut} ${reste > 0 ? `Encore ${reste} pour atteindre ton objectif.` : 'Objectif atteint, bravo !'}`;
  },
  reprendre: 'Reprendre ma leçon',
  explorer: 'Explorer les leçons',
  mesMatieres: 'Mes matières',
  enCours: 'En cours',
  restantes: (minutes: number) => `${minutes} min restante${s(minutes)}`,
  indicateurs: { regardees: 'Leçons regardées', temps: 'Temps de visionnage', plusTard: 'À regarder plus tard', objectif: 'Objectif de la semaine' },
  toutesMatieres: 'Toutes les matières',
  nouveautes: 'Nouveautés de ta classe',
  toutVoir: 'Tout voir',
  aucuneNouveaute: "Aucune leçon n'est encore publiée dans ta classe.",
  continuer: 'Continuer à regarder',
  historique: 'Historique',
  rienEnCours: 'Les leçons que tu commences apparaîtront ici.',
  progression: 'Ma progression',
  detail: 'Voir le détail',
  aucuneProgression: 'Ta progression apparaîtra avec les premières leçons.',
  chargement: 'Chargement du tableau de bord…',
  erreur: "Le tableau de bord n'a pas pu être chargé",
  reessayer: 'Réessayer',
};

const en: typeof fr = {
  bonjour: (prenom) => `Hello ${prenom}`,
  semaine: (vues, objectif) => {
    const debut = vues ? `You watched ${vues} lesson${s(vues)} this week.` : "You haven't watched a lesson this week yet.";
    if (!objectif) return debut;
    const reste = objectif - vues;
    return `${debut} ${reste > 0 ? `${reste} more to reach your goal.` : 'Goal reached, well done!'}`;
  },
  reprendre: 'Resume my lesson',
  explorer: 'Explore lessons',
  mesMatieres: 'My subjects',
  enCours: 'In progress',
  restantes: (minutes) => `${minutes} min left`,
  indicateurs: { regardees: 'Lessons watched', temps: 'Watch time', plusTard: 'Watch later', objectif: 'Weekly goal' },
  toutesMatieres: 'All subjects',
  nouveautes: 'New in your class',
  toutVoir: 'See all',
  aucuneNouveaute: 'No lesson has been published for your class yet.',
  continuer: 'Continue watching',
  historique: 'History',
  rienEnCours: 'Lessons you start will appear here.',
  progression: 'My progress',
  detail: 'See details',
  aucuneProgression: 'Your progress will appear with the first lessons.',
  chargement: 'Loading your dashboard…',
  erreur: 'Your dashboard could not be loaded',
  reessayer: 'Try again',
};

export const textesTableau: Record<Langue, typeof fr> = { fr, en };
