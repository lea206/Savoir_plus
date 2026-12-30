import { AlertTriangle, X } from 'lucide-react';
import { useEffect } from 'react';

type Props = {
	ouverte: boolean;
	titreLecon: string;
	enCours: boolean;
	onAnnuler: () => void;
	onConfirmer: () => void;
};

export default function ModaleSuppressionLecon({
	ouverte,
	titreLecon,
	enCours,
	onAnnuler,
	onConfirmer,
}: Props) {
	useEffect(() => {
		if (!ouverte) return;
		const surTouche = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && !enCours) onAnnuler();
		};
		window.addEventListener('keydown', surTouche);
		return () => window.removeEventListener('keydown', surTouche);
	}, [ouverte, enCours, onAnnuler]);

	if (!ouverte) return null;

	return (
		<div
			className="modal open"
			role="dialog"
			aria-modal="true"
			aria-labelledby="titre-suppression-lecon"
			onClick={(e) => {
				if (e.target === e.currentTarget && !enCours) onAnnuler();
			}}
		>
			<div className="modal-dialog">
				<div className="modal-header">
					<h3 id="titre-suppression-lecon">Supprimer cette leçon ?</h3>
					<button
						type="button"
						className="btn-icon"
						aria-label="Fermer"
						disabled={enCours}
						onClick={onAnnuler}
					>
						<X size={18} />
					</button>
				</div>
				<div className="modal-body">
					<div className="flex items-center gap-3">
						<div className="modal-icon ic-red">
							<AlertTriangle size={24} aria-hidden="true" />
						</div>
						<div className="grow">
							<p>
								La leçon <strong>« {titreLecon} »</strong> ainsi que sa vidéo, ses repères et ses fichiers joints
								seront supprimés définitivement.
							</p>
							<p className="small muted mt-1">
								Si tu souhaites simplement la retirer du catalogue élève, utilise plutôt l&apos;action{' '}
								<strong>Masquer</strong>.
							</p>
						</div>
					</div>
				</div>
				<div className="modal-footer">
					<button type="button" className="btn btn-secondary" disabled={enCours} onClick={onAnnuler}>
						Annuler
					</button>
					<button type="button" className="btn btn-danger" disabled={enCours} onClick={onConfirmer}>
						{enCours ? 'Suppression...' : 'Supprimer définitivement'}
					</button>
				</div>
			</div>
		</div>
	);
}
