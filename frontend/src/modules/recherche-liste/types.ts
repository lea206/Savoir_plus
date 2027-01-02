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