import { ErreurApi, api } from '../../socle/api/client';
import { obtenirSession } from '../../socle/session/session';
import { REFERENTIELS_APERCU, detailsApercu, resumesApercu } from './apercu';
import type {
	FichierJointDto,
	LeconDetailDto,
	LeconRequete,
	LeconResumeDto,
	QualiteVideo,
	ReferentielsLeconsDto,
	StatutLecon,
} from './types';

const ADRESSE_API = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api').replace(/\/$/, '');

// En développement, si le serveur est éteint, les écrans de lecture affichent les données d'exemple
// (voir apercu.ts). Un refus du serveur (401, 403...) n'est jamais masqué.
async function lire<T>(appel: () => Promise<T>, apercu: () => T): Promise<T> {
	try {
		return await appel();
	} catch (e) {
		if (import.meta.env.DEV && e instanceof ErreurApi && e.statut === 0) {
			return apercu();
		}
		throw e;
	}
}

export const listerLecons = () =>
	lire(() => api.get<LeconResumeDto[]>('/admin/lecons'), resumesApercu);

export const obtenirReferentiels = () =>
	lire(() => api.get<ReferentielsLeconsDto>('/admin/lecons/referentiels'), () => REFERENTIELS_APERCU);

export const obtenirLecon = (id: number) =>
	lire(
		() => api.get<LeconDetailDto>(`/admin/lecons/${id}`),
		() => detailsApercu().find((l) => l.id === id) ?? detailsApercu()[0],
	);

export const creerLecon = (requete: LeconRequete) => api.post<LeconDetailDto>('/admin/lecons', requete);

export const modifierLecon = (id: number, requete: LeconRequete) =>
	api.put<LeconDetailDto>(`/admin/lecons/${id}`, requete);

export const changerStatutLecon = (id: number, statut: StatutLecon) =>
	api.patch<LeconDetailDto>(`/admin/lecons/${id}/statut`, { statut });

export const supprimerLecon = (id: number) => api.delete<void>(`/admin/lecons/${id}`);

function formulaire(fichier: File) {
	const donnees = new FormData();
	donnees.append('fichier', fichier);
	return donnees;
}

export const televerserVideo = (id: number, fichier: File, qualite: QualiteVideo) =>
	api.post<LeconDetailDto>(`/admin/lecons/${id}/video?qualite=${qualite}`, formulaire(fichier));

export const televerserMiniature = (id: number, fichier: File) =>
	api.post<LeconDetailDto>(`/admin/lecons/${id}/miniature`, formulaire(fichier));

export const ajouterFichierJoint = (id: number, fichier: File) =>
	api.post<FichierJointDto>(`/admin/lecons/${id}/fichiers`, formulaire(fichier));

export const supprimerFichierJoint = (leconId: number, fichierId: number) =>
	api.delete<void>(`/admin/lecons/${leconId}/fichiers/${fichierId}`);

/** Un lien <a href> ne peut pas envoyer le jeton de connexion : on télécharge avec fetch puis on enregistre. */
export async function telechargerFichierJoint(leconId: number, fichier: FichierJointDto): Promise<void> {
	const jeton = obtenirSession()?.jeton;
	const reponse = await fetch(`${ADRESSE_API}/admin/lecons/${leconId}/fichiers/${fichier.id}/telechargement`, {
		headers: jeton ? { Authorization: `Bearer ${jeton}` } : {},
	});
	if (!reponse.ok) throw new Error('Le téléchargement a échoué.');
	const adresse = URL.createObjectURL(await reponse.blob());
	const lien = document.createElement('a');
	lien.href = adresse;
	lien.download = fichier.nom;
	lien.click();
	URL.revokeObjectURL(adresse);
}
