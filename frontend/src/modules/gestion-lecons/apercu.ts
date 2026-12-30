// Données d'exemple pour voir les écrans quand le serveur ne répond pas (développement seulement).
// Elles reprennent base-de-donnees/donnees/01_taxonomie.sql, 03_gestion_lecons.sql et 07_pilotage.sql,
// mais ce ne sont PAS les lignes de la base : la vraie liste vient de GET /api/admin/lecons.
import type {
	ChapitreItem,
	LeconDetailDto,
	LeconResumeDto,
	ReferentielsLeconsDto,
	StatutLecon,
} from './types';

export const REFERENTIELS_APERCU: ReferentielsLeconsDto = {
	systemes: [
		{ id: 1, code: 'FR', nom: 'Francophone' },
		{ id: 2, code: 'EN', nom: 'Anglophone' },
	],
	cycles: [
		{ id: 1, nom: 'Premier cycle', systemeId: 1 },
		{ id: 2, nom: 'Second cycle', systemeId: 1 },
		{ id: 3, nom: 'First Cycle', systemeId: 2 },
		{ id: 4, nom: 'Second Cycle', systemeId: 2 },
	],
	classes: [
		{ id: 1, nom: '3e', serie: null, libelle: '3e', cycleId: 1 },
		{ id: 2, nom: 'Première', serie: 'Série C', libelle: 'Première C', cycleId: 2 },
		{ id: 3, nom: 'Terminale', serie: 'Série C', libelle: 'Terminale C', cycleId: 2 },
		{ id: 4, nom: 'Terminale', serie: 'Série D', libelle: 'Terminale D', cycleId: 2 },
		{ id: 5, nom: 'Form 5', serie: null, libelle: 'Form 5', cycleId: 3 },
		{ id: 6, nom: 'Upper Sixth', serie: 'Science', libelle: 'Upper Sixth Science', cycleId: 4 },
	],
	matieres: [
		{ id: 1, nom: 'Mathématiques', symbole: '∫', couleur: '#2563EB' },
		{ id: 2, nom: 'Physique-Chimie', symbole: 'λ', couleur: '#7C3AED' },
		{ id: 3, nom: 'SVT', symbole: 'bio', couleur: '#059669' },
		{ id: 4, nom: 'Français', symbole: 'Aa', couleur: '#D97706' },
		{ id: 5, nom: 'Mathematics', symbole: '∑', couleur: '#1D4ED8' },
	],
	classeMatieres: [
		[1, 1], [1, 2], [1, 3], [1, 4], [2, 1], [2, 2], [3, 1], [3, 2], [3, 4], [4, 1], [4, 2], [4, 3], [5, 5], [6, 5],
	].map(([classeId, matiereId]) => ({ classeId, matiereId })),
	chapitres: [
		{ id: 1, titre: 'Calcul algébrique', ordre: 1, classeId: 1, matiereId: 1 },
		{ id: 2, titre: 'Fonctions numériques', ordre: 1, classeId: 3, matiereId: 1 },
		{ id: 3, titre: 'Intégrales et primitives', ordre: 2, classeId: 3, matiereId: 1 },
		{ id: 4, titre: 'Circuits électriques RLC', ordre: 1, classeId: 3, matiereId: 2 },
		{ id: 5, titre: 'Mécanique du point', ordre: 2, classeId: 3, matiereId: 2 },
		{ id: 6, titre: 'Génétique et hérédité', ordre: 1, classeId: 4, matiereId: 3 },
		{ id: 7, titre: 'Quadratic Equations', ordre: 1, classeId: 5, matiereId: 5 },
	] satisfies ChapitreItem[],
	enseignants: [
		{ id: 1, nom: 'M. Tchoumi Jean', fonction: 'Professeur certifié de Mathématiques' },
		{ id: 2, nom: 'Mme Nguema Claire', fonction: 'Professeure certifiée de Physique-Chimie' },
		{ id: 3, nom: 'Dr. Fonkem Paul', fonction: 'Mathematics Senior Teacher' },
	],
};

type Source = {
	id: number;
	titre: string;
	description: string;
	duree: number;
	ordre: number;
	motsCles: string[];
	objectifs: string[];
	statut: StatutLecon;
	reserveeAbonnes: boolean;
	dateCreation: string;
	datePublication: string | null;
	nombreVues: number;
	chapitreId: number;
	enseignantId: number;
};

const SOURCES: Source[] = [
	{ id: 1, titre: 'Limites et continuité', description: "Découvre les notions de limite finie, limite infinie et continuité d'une fonction numérique en un point.", duree: 960, ordre: 1, motsCles: ['limites', 'continuité', 'fonctions', 'terminale'], objectifs: ['Calculer une limite simple', 'Identifier une forme indéterminée', 'Vérifier la continuité en un point'], statut: 'PUBLIEE', reserveeAbonnes: false, dateCreation: '2026-12-02T09:00:00Z', datePublication: '2026-12-03T10:00:00Z', nombreVues: 142, chapitreId: 2, enseignantId: 1 },
	{ id: 2, titre: 'Dérivées et études de fonctions', description: 'Méthode complète pour dériver une fonction composée et dresser son tableau de variations.', duree: 1200, ordre: 2, motsCles: ['dérivée', 'variations', 'tangente', 'bac'], objectifs: ['Appliquer les règles de dérivation', 'Déterminer le signe de la dérivée', 'Tracer la courbe représentative'], statut: 'PUBLIEE', reserveeAbonnes: true, dateCreation: '2026-12-04T09:00:00Z', datePublication: '2026-12-05T10:00:00Z', nombreVues: 98, chapitreId: 2, enseignantId: 1 },
	{ id: 3, titre: 'Primitives usuelles', description: "Tableau des primitives de base et astuces pour reconnaître la forme u'/u.", duree: 840, ordre: 1, motsCles: ['primitives', 'intégrales', 'terminale'], objectifs: ['Mémoriser les primitives usuelles', 'Vérifier une primitive par dérivation'], statut: 'PUBLIEE', reserveeAbonnes: false, dateCreation: '2026-12-06T09:00:00Z', datePublication: '2026-12-07T10:00:00Z', nombreVues: 76, chapitreId: 3, enseignantId: 1 },
	{ id: 4, titre: "Oscillations libres d'un circuit RLC", description: "Équation différentielle, régime pseudo-périodique et conservation de l'énergie dans un circuit RLC.", duree: 1080, ordre: 1, motsCles: ['rlc', 'oscillations', 'électricité', 'physique'], objectifs: ["Établir l'équation différentielle du circuit", 'Distinguer les trois régimes'], statut: 'PUBLIEE', reserveeAbonnes: true, dateCreation: '2026-12-08T09:00:00Z', datePublication: '2026-12-09T10:00:00Z', nombreVues: 64, chapitreId: 4, enseignantId: 2 },
	{ id: 5, titre: 'Équations du premier degré', description: 'Résoudre pas à pas une équation du premier degré à une inconnue avec des exercices corrigés.', duree: 720, ordre: 1, motsCles: ['équation', 'algèbre', '3e', 'bepc'], objectifs: ["Isoler l'inconnue", 'Vérifier la solution trouvée'], statut: 'PUBLIEE', reserveeAbonnes: false, dateCreation: '2026-12-10T09:00:00Z', datePublication: '2026-12-11T10:00:00Z', nombreVues: 115, chapitreId: 1, enseignantId: 1 },
	{ id: 6, titre: "Théorème de l'énergie cinétique", description: "Leçon en préparation sur le travail d'une force et le théorème de l'énergie cinétique.", duree: 900, ordre: 1, motsCles: ['mécanique', 'énergie', 'cinétique'], objectifs: ["Énoncer le théorème de l'énergie cinétique"], statut: 'BROUILLON', reserveeAbonnes: false, dateCreation: '2026-12-15T14:00:00Z', datePublication: null, nombreVues: 0, chapitreId: 5, enseignantId: 2 },
	{ id: 7, titre: 'Factorisation avancée', description: 'Leçon temporairement masquée pour mise à jour des exemples corrigés.', duree: 660, ordre: 2, motsCles: ['factorisation', 'identités remarquables', '3e'], objectifs: ['Utiliser les identités remarquables'], statut: 'MASQUEE', reserveeAbonnes: false, dateCreation: '2026-12-12T11:00:00Z', datePublication: '2026-12-12T15:00:00Z', nombreVues: 19, chapitreId: 1, enseignantId: 1 },
	{ id: 8, titre: 'Solving Quadratic Equations', description: 'Learn how to solve quadratic equations by factoring, completing the square, and using the quadratic formula.', duree: 780, ordre: 1, motsCles: ['quadratic', 'algebra', 'gce', 'form5'], objectifs: ['Use the quadratic formula', 'Check solutions by substitution'], statut: 'PUBLIEE', reserveeAbonnes: false, dateCreation: '2026-12-13T09:00:00Z', datePublication: '2026-12-14T10:00:00Z', nombreVues: 53, chapitreId: 7, enseignantId: 3 },
];

const FICHIERS = [
	{ id: 1, leconId: 1, nom: 'Fiche méthode — Limites et continuité.pdf', type: 'PDF', taille: 245760 },
	{ id: 2, leconId: 2, nom: 'Énoncés des exercices — Dérivées.pdf', type: 'PDF', taille: 389120 },
	{ id: 3, leconId: 4, nom: 'Schémas et formules — Circuit RLC.pdf', type: 'PDF', taille: 512000 },
];

const PARTIES = [
	[1, 1, 0, 'Introduction et prérequis'], [1, 2, 135, 'Limite finie en un point'], [1, 3, 400, 'Limites infinies et asymptotes'],
	[1, 4, 665, "Continuité d'une fonction"], [1, 5, 850, 'Exercice bilan corrigé'],
	[4, 1, 0, 'Présentation du dipôle RLC'], [4, 2, 310, 'Mise en équation différentielle'], [4, 3, 720, 'Étude énergétique et synthèse'],
] as const;

const VERSIONS = [
	[1, 'Q360P', 28000000], [1, 'Q480P', 49000000], [1, 'Q720P', 92000000],
	[2, 'Q360P', 35000000], [2, 'Q480P', 61000000], [2, 'Q720P', 115000000],
] as const;

const HISTORIQUE = [
	{ id: 1, leconId: 1, date: '2026-12-03T10:00:00Z', description: 'Publication initiale de la leçon Limites et continuité.' },
	{ id: 2, leconId: 2, date: '2026-12-05T10:00:00Z', description: 'Publication de la leçon Dérivées et études de fonctions (réservée abonnés).' },
];

function detail(s: Source): LeconDetailDto {
	const ref = REFERENTIELS_APERCU;
	const chapitre = ref.chapitres.find((c) => c.id === s.chapitreId)!;
	const classe = ref.classes.find((c) => c.id === chapitre.classeId)!;
	const matiere = ref.matieres.find((m) => m.id === chapitre.matiereId)!;
	const cycle = ref.cycles.find((c) => c.id === classe.cycleId)!;
	const systeme = ref.systemes.find((x) => x.id === cycle.systemeId)!;
	const historique = HISTORIQUE.filter((h) => h.leconId === s.id)
		.map((h) => ({ id: h.id, date: h.date, description: h.description, adminNom: 'SavoirPlus Admin' }))
		.reverse();
	const versions = VERSIONS.filter(([id]) => id === s.id);
	return {
		id: s.id,
		titre: s.titre,
		description: s.description,
		fichierVideo: versions.length || s.statut !== 'BROUILLON' ? `videos/lecon-${s.id}.mp4` : '',
		miniature: null,
		duree: s.duree,
		ordre: s.ordre,
		motsCles: s.motsCles,
		objectifs: s.objectifs,
		statut: s.statut,
		reserveeAbonnes: s.reserveeAbonnes,
		dateCreation: s.dateCreation,
		datePublication: s.datePublication,
		derniereModification: historique[0]?.date ?? s.dateCreation,
		nombreVues: s.nombreVues,
		chapitreId: chapitre.id,
		chapitreTitre: chapitre.titre,
		chapitreOrdre: chapitre.ordre,
		matiereId: matiere.id,
		matiereNom: matiere.nom,
		matiereSymbole: matiere.symbole,
		matiereCouleur: matiere.couleur,
		classeId: classe.id,
		classeNom: classe.libelle,
		cycleId: cycle.id,
		cycleNom: cycle.nom,
		systemeId: systeme.id,
		systemeNom: systeme.nom,
		adminId: 1,
		enseignant: ref.enseignants.find((e) => e.id === s.enseignantId) ?? null,
		fichiersJoints: FICHIERS.filter((f) => f.leconId === s.id).map((f) => ({ id: f.id, nom: f.nom, type: f.type, taille: f.taille, chemin: '' })),
		parties: PARTIES.filter(([id]) => id === s.id).map(([, ordre, instant, titre], i) => ({ id: i + 1, ordre, titre, instant })),
		versions: versions.map(([, qualite, taille], i) => ({ id: i + 1, qualite, chemin: '', taille })),
		historique,
	};
}

export const detailsApercu = (): LeconDetailDto[] => SOURCES.map(detail);

export function resumesApercu(): LeconResumeDto[] {
	return detailsApercu()
		.map((l): LeconResumeDto => ({
			id: l.id,
			titre: l.titre,
			description: l.description,
			miniature: l.miniature,
			duree: l.duree,
			ordre: l.ordre,
			statut: l.statut,
			reserveeAbonnes: l.reserveeAbonnes,
			dateCreation: l.dateCreation,
			datePublication: l.datePublication,
			derniereModification: l.derniereModification,
			nombreVues: l.nombreVues,
			chapitreId: l.chapitreId,
			chapitreTitre: l.chapitreTitre,
			chapitreOrdre: l.chapitreOrdre,
			matiereId: l.matiereId,
			matiereNom: l.matiereNom,
			matiereSymbole: l.matiereSymbole,
			matiereCouleur: l.matiereCouleur,
			classeId: l.classeId,
			classeNom: l.classeNom,
			enseignantNom: l.enseignant?.nom ?? null,
		}))
		.sort((a, b) => (b.derniereModification ?? '').localeCompare(a.derniereModification ?? ''));
}
