// Module pilotage : types TypeScript des données échangées avec l'API.
export type Periode = 7 | 14 | 30 | 365;

export type TableauAdmin = {
  indicateurs: {
    eleves: number;
    nouveauxElevesMois: number;
    leconsPubliees: number;
    publieesSemaine: number;
    abonnesActifs: number;
    revenuMois: number;
    revenuMoisPrecedent: number;
    brouillons: number;
    aModerer: number;
    gratuites: number;
    reservees: number;
    systemes: number;
    classes: number;
    formules: number;
    admins: number;
  };
  activite: { jour: string; lecons: number; eleves: number }[];
  dernieresLecons: {
    id: number;
    titre: string;
    classe: string;
    matiere: string;
    symbole: string | null;
    couleur: string | null;
    statut: 'PUBLIEE' | 'BROUILLON' | 'MASQUEE';
    vues: number;
    modifiee: string;
  }[];
  evenements: { type: 'LECON' | 'SIGNALEMENT' | 'ABONNEMENT' | 'INSCRIPTION'; texte: string; date: string }[];
};

export type Part = { nom: string; valeur: number };

export type Statistiques = {
  chiffres: { leconsSuivies: number; tempsVisionne: number; elevesActifs: number; tauxResiliation: number };
  evolution: { jour: string; lecons: number; inscriptions: number }[];
  vuesParMatiere: Part[];
  plusVues: {
    id: number;
    titre: string;
    matiere: string;
    symbole: string | null;
    couleur: string | null;
    vues: number;
    vueJusquAuBout: number;
  }[];
  elevesParClasse: Part[];
  qualites: Part[];
  appareils: Part[];
};

export type Onglet = 'SIGNALES' | 'MASQUES' | 'TRAITES';

export type CommentaireModere = {
  id: number;
  texte: string;
  statut: 'PUBLIE' | 'EN_ATTENTE' | 'MASQUE';
  date: string;
  auteurId: number;
  auteur: string;
  leconId: number;
  lecon: string;
  matiere: string;
  motif: 'SPAM' | 'PROPOS_DEPLACES' | 'LIEN_EXTERNE' | 'ERREUR_SIGNALEE' | null;
  signalements: number;
};

export type PageModerationDonnees = {
  resume: { aTraiter: number; masques: number; publies: number; traites: number };
  commentaires: CommentaireModere[];
};

export type Regles = {
  seuilSignalements: number;
  bloquerLiensExternes: boolean;
  filtrerNumeros: boolean;
  validerAvantPublication: boolean;
};
