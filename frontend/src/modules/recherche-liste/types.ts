// Module recherche-liste : types TypeScript des données échangées avec l'API.
// export {};

export interface PlusTardLecon {
  leconId: number;
  titre: string;
  miniature: string | null;
  statut: string;
  reserveeAbonnes: boolean;
  chapitreId: number;
  chapitreTitre: string;
  matiereNom: string;
  symbole: string | null;
  couleur: string | null;
  dateAjout: string;
}

export interface Criteres {
  q: string;
  matiere?: number;
  chapitre?: number;
  page: number;
}

export interface ResultatRecherche {
  leconId: number;
  titre: string;
  miniature: string | null;
  statut: string;
  reserveeAbonnes: boolean;
  duree: number;
  chapitreId: number;
  chapitreTitre: string;
  matiereId: number;
  matiereNom: string;
  symbole: string | null;
  couleur: string | null;
}

export interface ReponseRecherche {
  resultats: ResultatRecherche[];
  page: number;
  taille: number;
  total: number;
  totalPages: number;
}

export interface FiltreChapitre {
  chapitreId: number;
  chapitreTitre: string;
  classeNom: string;
  matiereId: number;
  matiereNom: string;
}

/** Leçon déjà regardée ; progression de 0 à 100. */
export interface LeconVue {
  leconId: number;
  titre: string;
  chapitre: string;
  matiere: string;
  symbole: string | null;
  couleur: string | null;
  miniature: string | null;
  duree: number;
  reserveeAbonnes: boolean;
  progression: number;
  terminee: boolean;
  date: string;
}
