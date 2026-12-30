// Liens des menus élève et administrateur.
import {
  BarChart3, Bookmark, BookOpen, Compass, CreditCard, FileText, Flag, Globe,
  GraduationCap, House, Layers, Search, Settings, User, Users, Video, type LucideIcon,
} from 'lucide-react';
import type { Langue } from '../langue/langue';

export type Lien = {
  titre: string;
  /** Titre anglais ; sans lui, le titre français est affiché. */
  titreEn?: string;
  vers: string;
  icone: LucideIcon;
  /** Autres débuts d'adresse qui gardent ce lien actif. */
  aussi?: string[];
};
export type GroupeLiens = { titre: string; titreEn?: string; liens: Lien[] };

/** Titre d'un lien ou d'un groupe dans la langue choisie. */
export const titreDans = (langue: Langue, { titre, titreEn }: { titre: string; titreEn?: string }) =>
  (langue === 'en' && titreEn) || titre;

const accueil: Lien = { titre: 'Tableau de bord', titreEn: 'Dashboard', vers: '/eleve', icone: House };
const explorer: Lien = {
  titre: 'Explorer',
  titreEn: 'Explore',
  vers: '/eleve/exploration',
  icone: Compass,
  aussi: ['/eleve/systemes', '/eleve/classes', '/eleve/matieres', '/eleve/chapitres', '/eleve/lecons'],
};
const recherche: Lien = { titre: 'Recherche', titreEn: 'Search', vers: '/eleve/recherche', icone: Search };
const maListe: Lien = { titre: 'Ma liste', titreEn: 'My list', vers: '/eleve/ma-liste', icone: Bookmark };
const profil: Lien = { titre: 'Profil', titreEn: 'Profile', vers: '/eleve/profil', icone: User };

export const liensEleve: GroupeLiens[] = [
  { titre: 'Apprentissage', titreEn: 'Learning', liens: [accueil, explorer, recherche, maListe] },
  {
    titre: 'Mon espace',
    titreEn: 'My space',
    liens: [
      {
        titre: 'Abonnement',
        titreEn: 'Subscription',
        vers: '/eleve/abonnement',
        icone: CreditCard,
        aussi: ['/eleve/paiement', '/eleve/acces-abonnes'],
      },
      profil,
    ],
  },
];

/** Barre du bas sur téléphone. */
export const liensBas: Lien[] = [{ ...accueil, titre: 'Accueil', titreEn: 'Home' }, explorer, recherche, maListe, profil];

export const liensAdmin: GroupeLiens[] = [
  {
    titre: 'Général',
    liens: [
      { titre: 'Tableau de bord', vers: '/admin', icone: House },
      { titre: 'Statistiques', vers: '/admin/statistiques', icone: BarChart3 },
    ],
  },
  {
    titre: 'Contenus pédagogiques',
    liens: [
      { titre: 'Systèmes éducatifs', vers: '/admin/systemes', icone: Globe },
      { titre: 'Cycles', vers: '/admin/cycles', icone: Layers },
      { titre: 'Classes', vers: '/admin/classes', icone: GraduationCap },
      { titre: 'Matières', vers: '/admin/matieres', icone: BookOpen },
      { titre: 'Chapitres', vers: '/admin/chapitres', icone: FileText },
      { titre: 'Leçons et vidéos', vers: '/admin/lecons', icone: Video },
    ],
  },
  {
    titre: 'Utilisateurs',
    liens: [
      { titre: 'Utilisateurs', vers: '/admin/utilisateurs', icone: Users },
      { titre: 'Abonnements', vers: '/admin/abonnements', icone: CreditCard },
      { titre: 'Modération', vers: '/admin/moderation', icone: Flag },
    ],
  },
  { titre: 'Compte', liens: [{ titre: 'Profil et paramètres', vers: '/admin/profil', icone: Settings }] },
];

/** Vrai si le lien correspond à la page affichée. */
export function estActif(lien: Lien, chemin: string) {
  // Les deux tableaux de bord ne sont actifs que sur leur adresse exacte.
  if (lien.vers === '/eleve' || lien.vers === '/admin') return chemin.replace(/\/$/, '') === lien.vers;
  return [lien.vers, ...(lien.aussi ?? [])].some((debut) => chemin === debut || chemin.startsWith(`${debut}/`));
}
