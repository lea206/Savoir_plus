// Valeurs, contrôles et conversion du formulaire d'une leçon, partagés par les écrans 32 (ajout) et 33 (modification).
import type {
	LeconDetailDto,
	LeconRequete,
	QualiteVideo,
	ReferentielsLeconsDto,
	StatutLecon,
} from './types';
import { formaterDuree, lireDuree } from './utils';

export const TAILLE_VIDEO_MAX = 500 * 1024 * 1024;
const EXTENSIONS_VIDEO = ['mp4', 'webm'];
const EXTENSIONS_IMAGE = ['jpg', 'jpeg', 'png', 'webp'];
const EXTENSIONS_FICHIER = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'txt', 'zip', 'png', 'jpg', 'jpeg'];

export type PartieSaisie = { instant: string; titre: string };

export type ValeursLecon = {
	titre: string;
	description: string;
	enseignant: string;
	motsCles: string;
	objectifs: string;
	systemeId: number | '';
	cycleId: number | '';
	classeId: number | '';
	matiereId: number | '';
	chapitreId: number | '';
	position: string;
	duree: string;
	parties: PartieSaisie[];
	video: File | null;
	qualite: QualiteVideo;
	miniaturePersonnalisee: boolean;
	miniature: File | null;
	joints: File[];
	reserveeAbonnes: boolean;
	statut: StatutLecon;
};

export type Erreurs = Partial<Record<keyof ValeursLecon, string>>;

export const valeursVides = (): ValeursLecon => ({
	titre: '',
	description: '',
	enseignant: '',
	motsCles: '',
	objectifs: '',
	systemeId: '',
	cycleId: '',
	classeId: '',
	matiereId: '',
	chapitreId: '',
	position: '',
	duree: '',
	parties: [],
	video: null,
	qualite: 'Q720P',
	miniaturePersonnalisee: false,
	miniature: null,
	joints: [],
	reserveeAbonnes: false,
	statut: 'BROUILLON',
});

export const valeursDepuis = (l: LeconDetailDto): ValeursLecon => ({
	...valeursVides(),
	titre: l.titre,
	description: l.description ?? '',
	enseignant: l.enseignant?.nom ?? '',
	motsCles: l.motsCles.join(', '),
	objectifs: l.objectifs.join('\n'),
	systemeId: l.systemeId ?? '',
	cycleId: l.cycleId ?? '',
	classeId: l.classeId ?? '',
	matiereId: l.matiereId ?? '',
	chapitreId: l.chapitreId,
	position: String(l.ordre),
	duree: formaterDuree(l.duree),
	parties: l.parties.map((p) => ({ instant: formaterDuree(p.instant), titre: p.titre })),
	miniaturePersonnalisee: Boolean(l.miniature),
	reserveeAbonnes: l.reserveeAbonnes,
	statut: l.statut,
});

const extension = (nom: string) => nom.split('.').pop()?.toLowerCase() ?? '';

export function erreursInformations(v: ValeursLecon): Erreurs {
	const e: Erreurs = {};
	if (!v.titre.trim()) e.titre = 'Le titre de la leçon est obligatoire.';
	else if (v.titre.trim().length > 200) e.titre = 'Le titre ne doit pas dépasser 200 caractères.';
	if (!v.enseignant.trim()) e.enseignant = "Indique l'enseignant qui présente la leçon.";
	else if (v.enseignant.trim().length > 150) e.enseignant = 'Le nom ne doit pas dépasser 150 caractères.';
	return e;
}

export function erreursClassement(v: ValeursLecon): Erreurs {
	const e: Erreurs = {};
	if (v.systemeId === '') e.systemeId = 'Choisis un système éducatif.';
	if (v.cycleId === '') e.cycleId = 'Choisis un cycle.';
	if (v.classeId === '') e.classeId = 'Choisis une classe.';
	if (v.matiereId === '') e.matiereId = 'Choisis une matière.';
	if (v.chapitreId === '') e.chapitreId = 'Choisis un chapitre.';
	if (!/^[1-9]\d*$/.test(v.position.trim())) e.position = 'Indique un numéro entier supérieur à 0.';
	return e;
}

export function erreursVideo(v: ValeursLecon): Erreurs {
	const e: Erreurs = {};
	if (lireDuree(v.duree) === null) e.duree = 'Indique la durée sous la forme minutes:secondes, par exemple 17:20.';
	if (v.video) {
		if (!EXTENSIONS_VIDEO.includes(extension(v.video.name))) e.video = 'Format non accepté : choisis un fichier MP4 ou WebM.';
		else if (v.video.size > TAILLE_VIDEO_MAX) e.video = 'Cette vidéo dépasse 500 Mo.';
	}
	if (v.miniaturePersonnalisee && v.miniature && !EXTENSIONS_IMAGE.includes(extension(v.miniature.name))) {
		e.miniature = 'Format non accepté : choisis une image JPG, PNG ou WebP.';
	}
	if (v.joints.some((f) => !EXTENSIONS_FICHIER.includes(extension(f.name)))) {
		e.joints = "Un des fichiers joints n'a pas un format accepté (PDF, Word, PowerPoint, texte, ZIP ou image).";
	}
	if (v.parties.some((p) => p.titre.trim() === '' || lireDuree(p.instant) === null && p.instant.trim() !== '0:00')) {
		e.parties = 'Chaque partie du plan a besoin d\'un instant (minutes:secondes) et d\'un titre.';
	}
	return e;
}

/** Instant d'une partie : « 0:00 » est valide même si lireDuree refuse une durée nulle. */
function instant(texte: string): number {
	return texte.trim() === '0:00' || texte.trim() === '00:00' ? 0 : (lireDuree(texte) ?? 0);
}

export function construireRequete(
	v: ValeursLecon,
	ref: ReferentielsLeconsDto,
	statut: StatutLecon,
): LeconRequete {
	const nom = v.enseignant.trim();
	const connu = ref.enseignants.find((e) => e.nom.toLowerCase() === nom.toLowerCase());
	const parties = [...v.parties]
		.map((p) => ({ instant: instant(p.instant), titre: p.titre.trim() }))
		.sort((a, b) => a.instant - b.instant)
		.map((p, i) => ({ ordre: i + 1, titre: p.titre, instant: p.instant }));
	return {
		titre: v.titre.trim(),
		description: v.description.trim(),
		duree: lireDuree(v.duree) ?? 0,
		ordre: Number(v.position),
		motsCles: v.motsCles.split(',').map((m) => m.trim()).filter(Boolean),
		objectifs: v.objectifs.split('\n').map((o) => o.trim()).filter(Boolean),
		statut,
		reserveeAbonnes: v.reserveeAbonnes,
		chapitreId: Number(v.chapitreId),
		enseignantId: connu?.id ?? null,
		enseignantNom: connu ? undefined : nom,
		enseignantFonction: connu ? undefined : 'Enseignant',
		parties,
	};
}
