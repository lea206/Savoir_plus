export type StatutLecon = 'BROUILLON' | 'PUBLIEE' | 'MASQUEE';
export type QualiteVideo = 'Q360P' | 'Q480P' | 'Q720P';

export interface EnseignantDto {
	id: number;
	nom: string;
	fonction: string;
}

export interface PartieVideoDto {
	id: number;
	ordre: number;
	titre: string;
	instant: number;
}

export interface PartieVideoRequete {
	ordre: number;
	titre: string;
	instant: number;
}

export interface FichierJointDto {
	id: number;
	nom: string;
	type: string;
	taille: number;
	chemin: string;
}

export interface VersionVideoDto {
	id: number;
	qualite: QualiteVideo;
	chemin: string;
	taille: number;
}

export interface HistoriqueModificationDto {
	id: number;
	date: string | null;
	description: string;
	adminNom: string;
}

export interface LeconResumeDto {
	id: number;
	titre: string;
	description: string;
	miniature: string | null;
	duree: number;
	ordre: number;
	statut: StatutLecon;
	reserveeAbonnes: boolean;
	dateCreation: string | null;
	datePublication: string | null;
	derniereModification: string | null;
	nombreVues: number;
	chapitreId: number;
	chapitreTitre: string | null;
	chapitreOrdre: number | null;
	matiereId: number | null;
	matiereNom: string | null;
	matiereSymbole: string | null;
	matiereCouleur: string | null;
	classeId: number | null;
	classeNom: string | null;
	enseignantNom: string | null;
}

export interface LeconDetailDto {
	id: number;
	titre: string;
	description: string;
	fichierVideo: string;
	miniature: string | null;
	duree: number;
	ordre: number;
	motsCles: string[];
	objectifs: string[];
	statut: StatutLecon;
	reserveeAbonnes: boolean;
	dateCreation: string | null;
	datePublication: string | null;
	derniereModification: string | null;
	nombreVues: number;
	chapitreId: number;
	chapitreTitre: string | null;
	chapitreOrdre: number | null;
	matiereId: number | null;
	matiereNom: string | null;
	matiereSymbole: string | null;
	matiereCouleur: string | null;
	classeId: number | null;
	classeNom: string | null;
	cycleId: number | null;
	cycleNom: string | null;
	systemeId: number | null;
	systemeNom: string | null;
	adminId: number;
	enseignant: EnseignantDto | null;
	fichiersJoints: FichierJointDto[];
	parties: PartieVideoDto[];
	versions: VersionVideoDto[];
	historique: HistoriqueModificationDto[];
}

export interface LeconRequete {
	titre: string;
	description: string;
	duree: number;
	ordre: number;
	motsCles: string[];
	objectifs: string[];
	statut: StatutLecon;
	reserveeAbonnes: boolean;
	chapitreId: number;
	enseignantId?: number | null;
	enseignantNom?: string;
	enseignantFonction?: string;
	parties: PartieVideoRequete[];
}

export interface SystemeItem {
	id: number;
	code: string;
	nom: string;
}

export interface CycleItem {
	id: number;
	nom: string;
	systemeId: number;
}

export interface ClasseItem {
	id: number;
	nom: string;
	serie: string | null;
	/** Nom lisible : « Terminale C », « Form 5 ». */
	libelle: string;
	cycleId: number;
}

export interface MatiereItem {
	id: number;
	nom: string;
	symbole: string | null;
	couleur: string | null;
}

export interface ClasseMatiereItem {
	classeId: number;
	matiereId: number;
}

export interface ChapitreItem {
	id: number;
	titre: string;
	ordre: number;
	classeId: number;
	matiereId: number;
}

export interface ReferentielsLeconsDto {
	systemes: SystemeItem[];
	cycles: CycleItem[];
	classes: ClasseItem[];
	matieres: MatiereItem[];
	classeMatieres: ClasseMatiereItem[];
	chapitres: ChapitreItem[];
	enseignants: EnseignantDto[];
}
