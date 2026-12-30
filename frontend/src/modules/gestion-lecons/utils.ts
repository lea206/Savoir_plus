// Petites fonctions de présentation partagées par les trois écrans du module.
import type { CSSProperties } from 'react';

const FUSEAU = 'Africa/Douala';
const deux = (n: number) => String(n).padStart(2, '0');

/** 1040 secondes donnent « 17:20 » ; au-delà d'une heure, « 1:02:03 ». */
export function formaterDuree(secondes: number): string {
	const s = Math.max(0, Math.round(secondes));
	const heures = Math.floor(s / 3600);
	const minutes = Math.floor((s % 3600) / 60);
	return heures ? `${heures}:${deux(minutes)}:${deux(s % 60)}` : `${minutes}:${deux(s % 60)}`;
}

/** « 17:20 » donne 1040 ; « 1:02:03 » donne 3723 ; null si le texte n'est pas une durée. */
export function lireDuree(texte: string): number | null {
	const morceaux = texte.trim().split(':');
	if (morceaux.length < 2 || morceaux.length > 3 || morceaux.some((m) => !/^\d{1,2}$/.test(m))) {
		return null;
	}
	const nombres = morceaux.map(Number);
	const [h, m, s] = nombres.length === 3 ? nombres : [0, nombres[0], nombres[1]];
	if (m > 59 || s > 59) return null;
	const total = h * 3600 + m * 60 + s;
	return total > 0 ? total : null;
}

/** « 11 déc. » */
export function formaterDateCourte(iso: string | null): string {
	if (!iso) return '—';
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return '—';
	return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: FUSEAU });
}

/** « 11 déc. 2026 » */
export function formaterDateLongue(iso: string | null): string {
	if (!iso) return '—';
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return '—';
	return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: FUSEAU });
}

function jourDuFuseau(d: Date): string {
	return d.toLocaleDateString('fr-CA', { timeZone: FUSEAU });
}

/** « Aujourd'hui, 09:12 », « Hier, 16:05 », sinon « 11 déc. ». */
export function formaterMoment(iso: string | null): string {
	if (!iso) return '—';
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return '—';
	const heure = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: FUSEAU });
	const maintenant = new Date();
	if (jourDuFuseau(d) === jourDuFuseau(maintenant)) return `Aujourd'hui, ${heure}`;
	const hier = new Date(maintenant.getTime() - 24 * 3600 * 1000);
	if (jourDuFuseau(d) === jourDuFuseau(hier)) return `Hier, ${heure}`;
	return formaterDateCourte(iso);
}

export function formaterTaille(octets: number): string {
	if (octets < 1024) return `${octets} o`;
	if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} Ko`;
	if (octets < 1024 * 1024 * 1024) return `${(octets / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
	return `${(octets / (1024 * 1024 * 1024)).toFixed(1).replace('.', ',')} Go`;
}

/** Couleurs de la vignette d'une leçon : celles de sa matière, comme dans CarteLecon. */
export function couleursMatiere(couleur: string | null | undefined): CSSProperties | undefined {
	return couleur ? { color: couleur, background: `color-mix(in srgb, ${couleur} 13%, white)` } : undefined;
}

export const accord = (n: number, singulier: string, pluriel: string) => `${n.toLocaleString('fr-FR')} ${n > 1 ? pluriel : singulier}`;

export const LIBELLE_QUALITE = { Q360P: '360p', Q480P: '480p', Q720P: '720p' } as const;
