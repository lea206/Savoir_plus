import { Lock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { adresseMiniature } from '../../../socle/api/client';
import { couleursMatiere, formaterDuree } from '../utils';

type Props = {
	miniature?: string | null;
	fichierMiniature?: File | null;
	matiereNom?: string | null;
	matiereSymbole?: string | null;
	matiereCouleur?: string | null;
	duree: number;
	reserveeAbonnes?: boolean;
	/** "compact" dans le tableau (écran 31), "apercu" dans la colonne droite (écrans 32 et 33). */
	format?: 'compact' | 'apercu';
};

export default function VignetteLecon({
	miniature,
	fichierMiniature,
	matiereNom,
	matiereSymbole,
	matiereCouleur,
	duree,
	reserveeAbonnes = false,
	format = 'compact',
}: Props) {
	const [imageAbsente, setImageAbsente] = useState(false);
	const [apercuLocal, setApercuLocal] = useState<string | null>(null);

	useEffect(() => {
		setImageAbsente(false);
	}, [miniature, fichierMiniature]);

	useEffect(() => {
		if (!fichierMiniature) {
			setApercuLocal(null);
			return;
		}
		const url = URL.createObjectURL(fichierMiniature);
		setApercuLocal(url);
		return () => URL.revokeObjectURL(url);
	}, [fichierMiniature]);

	const sourceImage = apercuLocal ?? (miniature && !imageAbsente ? adresseMiniature(miniature) : null);
	const symbole = matiereSymbole?.trim() || (matiereNom ? matiereNom.slice(0, 2) : 'S+');
	const estCompact = format === 'compact';

	return (
		<div
			className="thumb t-info"
			style={{
				...couleursMatiere(matiereCouleur),
				...(estCompact
					? { width: 78, height: 50, fontSize: 21, borderRadius: 10 }
					: { width: '100%', height: 172, fontSize: 56, borderRadius: 0 }),
			}}
		>
			{sourceImage ? (
				<img
					src={sourceImage}
					alt=""
					loading="lazy"
					onError={() => setImageAbsente(true)}
					style={{ width: '100%', height: '100%', objectFit: 'cover' }}
				/>
			) : (
				<span className="glyph" aria-hidden="true">
					{symbole}
				</span>
			)}

			{!estCompact && (
				<span className={`lock badge ${reserveeAbonnes ? 'badge-premium' : 'badge-success'}`}>
					{reserveeAbonnes ? (
						<>
							<Lock size={11} aria-hidden="true" /> Abonnés
						</>
					) : (
						'Gratuite'
					)}
				</span>
			)}

			{duree > 0 && (
				<span
					className="dur"
					style={estCompact ? { right: 5, bottom: 4, padding: '1px 5px', fontSize: 10 } : undefined}
				>
					{formaterDuree(duree)}
				</span>
			)}
		</div>
	);
}
