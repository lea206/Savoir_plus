import { Lock } from 'lucide-react';
import type { StatutLecon } from '../types';

const CONFIG_STATUT: Record<StatutLecon, { libelle: string; classe: string }> = {
	PUBLIEE: { libelle: 'Publiée', classe: 'badge badge-success badge-dot' },
	BROUILLON: { libelle: 'Brouillon', classe: 'badge badge-neutral badge-dot' },
	MASQUEE: { libelle: 'Masquée', classe: 'badge badge-warning badge-dot' },
};

export function BadgeStatutLecon({ statut }: { statut: StatutLecon }) {
	const { libelle, classe } = CONFIG_STATUT[statut];
	return <span className={classe}>{libelle}</span>;
}

export function BadgeAccesLecon({ reserveeAbonnes }: { reserveeAbonnes: boolean }) {
	if (reserveeAbonnes) {
		return (
			<span className="badge badge-premium">
				<Lock size={11} aria-hidden="true" /> Abonnés
			</span>
		);
	}
	return <span className="badge badge-success">Gratuite</span>;
}
