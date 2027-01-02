// Module taxonomie : types TypeScript des données échangées avec l'API.

export type Langue = 'FRANCAIS' | 'ANGLAIS';

/** Réponse de l'API : même forme que SystemeDto.Reponse côté serveur. */
export type Systeme = {
  id: number;
  code: string;
  nom: string;
  langue: Langue;
  actif: boolean;
};

/** Ce que le formulaire envoie : un système sans son id. */
export type DemandeSysteme = Omit<Systeme, 'id'>;

export type Cycle = {
  id: number;
  nom: string;
  ordre: number;
  systemeId: number;
  systemeNom: string;
  actif: boolean;
};

/** ordre et systemeId valent null tant que le champ n'est pas rempli. */
export type DemandeCycle = {
  nom: string;
  ordre: number | null;
  systemeId: number | null;
  actif: boolean;
};

export type Classe = {
  id: number;
  nom: string;
  serie: string | null;
  ordre: number;
  cycleId: number;
  cycleNom: string;
  systemeId: number;
  systemeNom: string;
};

export type DemandeClasse = {
  nom: string;
  serie: string | null;
  ordre: number | null;
  cycleId: number | null;
};

export type Matiere = {
  id: number;
  nom: string;
  symbole: string;
  couleur: string;
  classeIds: number[];
};

export type DemandeMatiere = Omit<Matiere, 'id'>;

export type Statut = 'BROUILLON' | 'PUBLIE';

export type Chapitre = {
  id: number;
  titre: string;
  ordre: number;
  statut: Statut;
  classeId: number;
  matiereId: number;
};

export type DemandeChapitre = {
  titre: string;
  ordre: number | null;
  statut: Statut;
  classeId: number | null;
  matiereId: number | null;
};
