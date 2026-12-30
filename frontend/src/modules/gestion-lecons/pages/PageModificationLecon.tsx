import {
	AlertCircle,
	Check,
	CheckCircle2,
	Eye,
	EyeOff,
	Lock,
	Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ErreurApi } from '../../../socle/api/client';
import {
	ajouterFichierJoint,
	changerStatutLecon,
	modifierLecon,
	obtenirLecon,
	obtenirReferentiels,
	supprimerFichierJoint,
	supprimerLecon,
	telechargerFichierJoint,
	televerserMiniature,
	televerserVideo,
} from '../api';
import { BadgeStatutLecon } from '../composants/BadgesLecon';
import {
	ChampsClassement,
	ChampsInformations,
	ChampsVideoFichiers,
} from '../composants/ChampsFormulaireLecon';
import ModaleSuppressionLecon from '../composants/ModaleSuppressionLecon';
import VignetteLecon from '../composants/VignetteLecon';
import {
	construireRequete,
	erreursClassement,
	erreursInformations,
	erreursVideo,
	valeursDepuis,
	valeursVides,
	type Erreurs,
	type ValeursLecon,
} from '../formulaire';
import type {
	FichierJointDto,
	LeconDetailDto,
	ReferentielsLeconsDto,
	StatutLecon,
} from '../types';
import {
	formaterDateCourte,
	formaterDateLongue,
	formaterMoment,
	lireDuree,
} from '../utils';

export default function PageModificationLecon() {
	const { leconId } = useParams();
	const navigate = useNavigate();
	const id = Number(leconId);

	const [lecon, setLecon] = useState<LeconDetailDto | null>(null);
	const [referentiels, setReferentiels] = useState<ReferentielsLeconsDto | null>(null);
	const [valeurs, setValeurs] = useState<ValeursLecon>(valeursVides);
	const [erreurs, setErreurs] = useState<Erreurs>({});

	const [chargement, setChargement] = useState(true);
	const [enregistrement, setEnregistrement] = useState(false);
	const [actionStatut, setActionStatut] = useState(false);
	const [modaleSuppression, setModaleSuppression] = useState(false);
	const [suppressionEnCours, setSuppressionEnCours] = useState(false);

	const [erreurServeur, setErreurServeur] = useState<string | null>(null);
	const [notification, setNotification] = useState<string | null>(null);

	useEffect(() => {
		if (!Number.isFinite(id) || id <= 0) {
			setErreurServeur('Identifiant de leçon invalide.');
			setChargement(false);
			return;
		}
		let actif = true;
		setChargement(true);
		Promise.all([obtenirLecon(id), obtenirReferentiels()])
			.then(([detail, ref]) => {
				if (!actif) return;
				setLecon(detail);
				setReferentiels(ref);
				setValeurs(valeursDepuis(detail));
				setErreurServeur(null);
			})
			.catch((e) => {
				if (!actif) return;
				setErreurServeur(
					e instanceof ErreurApi ? e.message : 'Impossible de charger cette leçon.',
				);
			})
			.finally(() => {
				if (actif) setChargement(false);
			});
		return () => {
			actif = false;
		};
	}, [id]);

	const modifier = (modif: Partial<ValeursLecon>) => {
		setValeurs((prec) => ({ ...prec, ...modif }));
		setErreurs((prec) => {
			const copie = { ...prec };
			for (const cle of Object.keys(modif) as (keyof ValeursLecon)[]) {
				delete copie[cle];
			}
			return copie;
		});
	};

	const sauvegarder = async () => {
		if (!lecon || !referentiels) return;
		const controles: Erreurs = {
			...erreursInformations(valeurs),
			...erreursClassement(valeurs),
			...erreursVideo(valeurs),
		};
		setErreurs(controles);
		if (Object.keys(controles).length > 0) {
			window.scrollTo({ top: 0, behavior: 'smooth' });
			return;
		}

		setEnregistrement(true);
		setErreurServeur(null);
		setNotification(null);
		try {
			const requete = construireRequete(valeurs, referentiels, lecon.statut);
			let maj = await modifierLecon(lecon.id, requete);
			if (valeurs.video) {
				maj = await televerserVideo(lecon.id, valeurs.video, valeurs.qualite);
			}
			if (valeurs.miniaturePersonnalisee && valeurs.miniature) {
				maj = await televerserMiniature(lecon.id, valeurs.miniature);
			}
			if (valeurs.joints.length > 0) {
				for (const joint of valeurs.joints) {
					await ajouterFichierJoint(lecon.id, joint);
				}
				maj = await obtenirLecon(lecon.id);
			}
			const refMaj = await obtenirReferentiels();
			setLecon(maj);
			setReferentiels(refMaj);
			setValeurs(valeursDepuis(maj));
			setNotification('Les modifications ont bien été enregistrées.');
			window.scrollTo({ top: 0, behavior: 'smooth' });
		} catch (e) {
			setErreurServeur(
				e instanceof ErreurApi ? e.message : "L'enregistrement des modifications a échoué.",
			);
		} finally {
			setEnregistrement(false);
		}
	};

	const basculerStatut = async (cible: StatutLecon) => {
		if (!lecon) return;
		setActionStatut(true);
		setErreurServeur(null);
		try {
			const maj = await changerStatutLecon(lecon.id, cible);
			setLecon(maj);
			setValeurs((prec) => ({ ...prec, statut: maj.statut }));
			setNotification(
				cible === 'MASQUEE'
					? 'La leçon est désormais masquée du catalogue élève.'
					: 'La leçon est désormais publiée dans le catalogue élève.',
			);
		} catch (e) {
			setErreurServeur(
				e instanceof ErreurApi ? e.message : 'Le changement de statut a échoué.',
			);
		} finally {
			setActionStatut(false);
		}
	};

	const surTelechargerFichier = async (fichier: FichierJointDto) => {
		if (!lecon) return;
		try {
			await telechargerFichierJoint(lecon.id, fichier);
		} catch {
			setErreurServeur(`Impossible de télécharger « ${fichier.nom} ».`);
		}
	};

	const surSupprimerFichier = async (fichier: FichierJointDto) => {
		if (!lecon) return;
		try {
			await supprimerFichierJoint(lecon.id, fichier.id);
			setLecon((prec) =>
				prec
					? {
							...prec,
							fichiersJoints: prec.fichiersJoints.filter((f) => f.id !== fichier.id),
						}
					: prec,
			);
			setNotification(`Le fichier « ${fichier.nom} » a été retiré.`);
		} catch (e) {
			setErreurServeur(
				e instanceof ErreurApi ? e.message : 'Impossible de retirer ce fichier joint.',
			);
		}
	};

	const confirmerSuppression = async () => {
		if (!lecon) return;
		setSuppressionEnCours(true);
		try {
			await supprimerLecon(lecon.id);
			navigate('/admin/lecons', {
				state: { message: `La leçon « ${lecon.titre} » a été supprimée.` },
			});
		} catch (e) {
			setErreurServeur(
				e instanceof ErreurApi ? e.message : 'La suppression de la leçon a échoué.',
			);
			setModaleSuppression(false);
		} finally {
			setSuppressionEnCours(false);
		}
	};

	if (chargement) {
		return (
			<div className="card">
				<div className="empty-state">
					<div className="spinner" aria-hidden="true" />
					<p>Chargement de la leçon...</p>
				</div>
			</div>
		);
	}

	if (!lecon || !referentiels) {
		return (
			<div className="card">
				<div className="empty-state">
					<h3>Leçon introuvable</h3>
					<p>{erreurServeur ?? "Cette leçon n'existe pas ou a été supprimée."}</p>
					<Link to="/admin/lecons" className="btn btn-secondary">
						Retour aux leçons
					</Link>
				</div>
			</div>
		);
	}

	const matiereSelectionnee = referentiels.matieres.find((m) => m.id === valeurs.matiereId);

	return (
		<>
			<div className="page-header">
				<div>
					<h1>Modifier la leçon</h1>
					<p className="desc">
						{lecon.titre} · créée le {formaterDateLongue(lecon.dateCreation)} par{' '}
						{lecon.enseignant?.nom ?? 'Administrateur'}
					</p>
				</div>
				<div className="actions">
					<Link to={`/eleve/lecons/${lecon.id}`} className="btn btn-secondary">
						<Eye size={16} aria-hidden="true" /> Aperçu élève
					</Link>
					<button
						type="button"
						className="btn btn-primary"
						disabled={enregistrement}
						onClick={sauvegarder}
					>
						<Check size={16} aria-hidden="true" />
						{enregistrement ? 'Enregistrement...' : 'Enregistrer'}
					</button>
				</div>
			</div>

			{notification && (
				<div className="alert alert-success items-center between">
					<div className="flex items-center gap-2">
						<CheckCircle2 size={18} aria-hidden="true" style={{ color: 'var(--success)' }} />
						<span>{notification}</span>
					</div>
					<button
						type="button"
						className="btn btn-ghost btn-sm"
						onClick={() => setNotification(null)}
					>
						Fermer
					</button>
				</div>
			)}

			{erreurServeur && (
				<div className="alert alert-danger items-center">
					<AlertCircle size={18} aria-hidden="true" style={{ color: 'var(--danger)' }} />
					<span>{erreurServeur}</span>
				</div>
			)}

			<div
				className="grid split"
				style={{
					gridTemplateColumns: 'minmax(0, 1.55fr) minmax(320px, 1fr)',
					alignItems: 'start',
					gap: 24,
				}}
			>
				<div className="col gap-6">
					<div className="card">
						<div className="card-header">
							<h3>Informations</h3>
						</div>
						<div className="card-body">
							<ChampsInformations
								valeurs={valeurs}
								erreurs={erreurs}
								referentiels={referentiels}
								onChange={modifier}
							/>
						</div>
					</div>

					<div className="card">
						<div className="card-header">
							<h3>Vidéo et fichiers</h3>
						</div>
						<div className="card-body">
							<ChampsVideoFichiers
								valeurs={valeurs}
								erreurs={erreurs}
								leconExistante={lecon}
								onChange={modifier}
								onTelechargerExistant={surTelechargerFichier}
								onSupprimerExistant={surSupprimerFichier}
							/>
						</div>
						<div className="card-footer flex items-center between gap-3 wrap">
							<Link to="/admin/lecons" className="btn btn-ghost">
								Annuler
							</Link>
							<button
								type="button"
								className="btn btn-primary"
								disabled={enregistrement}
								onClick={sauvegarder}
							>
								<Check size={16} aria-hidden="true" />
								{enregistrement ? 'Enregistrement...' : 'Enregistrer les modifications'}
							</button>
						</div>
					</div>
				</div>

				<div className="col gap-6">
					<div className="card" style={{ overflow: 'hidden' }}>
						<VignetteLecon
							format="apercu"
							miniature={valeurs.miniaturePersonnalisee ? lecon.miniature : null}
							fichierMiniature={
								valeurs.miniaturePersonnalisee ? valeurs.miniature : null
							}
							matiereNom={matiereSelectionnee?.nom ?? lecon.matiereNom}
							matiereSymbole={matiereSelectionnee?.symbole ?? lecon.matiereSymbole}
							matiereCouleur={matiereSelectionnee?.couleur ?? lecon.matiereCouleur}
							duree={lireDuree(valeurs.duree) ?? lecon.duree}
							reserveeAbonnes={valeurs.reserveeAbonnes}
						/>
						<div className="card-body col gap-3">
							<div className="flex items-center between gap-2">
								<span className="small muted">État</span>
								<BadgeStatutLecon statut={lecon.statut} />
							</div>
							<div className="flex items-center between gap-2">
								<span className="small muted">Vues</span>
								<strong className="small mono">
									{lecon.statut === 'BROUILLON' && lecon.nombreVues === 0
										? '—'
										: lecon.nombreVues.toLocaleString('fr-FR')}
								</strong>
							</div>
							<div className="flex items-center between gap-2">
								<span className="small muted">Dernière modification</span>
								<strong className="small">
									{formaterMoment(
										lecon.derniereModification ??
											lecon.datePublication ??
											lecon.dateCreation,
									)}
								</strong>
							</div>

							<div
								className="field"
								style={{
									borderTop: '1px solid var(--border)',
									paddingTop: 12,
									marginTop: 2,
								}}
							>
								<span className="label">Accès des élèves</span>
								<div
									className="segmented"
									role="radiogroup"
									aria-label="Accès des élèves"
									style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr' }}
								>
									<button
										type="button"
										role="radio"
										aria-checked={!valeurs.reserveeAbonnes}
										className={!valeurs.reserveeAbonnes ? 'active' : undefined}
										onClick={() => modifier({ reserveeAbonnes: false })}
									>
										Gratuite
									</button>
									<button
										type="button"
										role="radio"
										aria-checked={valeurs.reserveeAbonnes}
										className={`flex items-center gap-1 ${valeurs.reserveeAbonnes ? 'active' : ''}`}
										style={{ justifyContent: 'center' }}
										onClick={() => modifier({ reserveeAbonnes: true })}
									>
										<Lock size={13} aria-hidden="true" /> Abonnés
									</button>
								</div>
								<span className="xsmall muted">
									{valeurs.reserveeAbonnes
										? 'Nécessite un abonnement Savoir+ actif.'
										: 'Ouverte gratuitement à tous les élèves.'}
								</span>
							</div>
						</div>
					</div>

					<div className="card">
						<div className="card-header">
							<h3>Classement</h3>
						</div>
						<div className="card-body">
							<ChampsClassement
								valeurs={valeurs}
								erreurs={erreurs}
								referentiels={referentiels}
								compact
								onChange={modifier}
							/>
						</div>
					</div>

					<div className="card">
						<div className="card-header">
							<h3>Historique</h3>
						</div>
						<div className="card-body col gap-3">
							{lecon.historique.map((entree) => (
								<div key={entree.id} className="flex gap-3">
									<span
										aria-hidden="true"
										style={{
											width: 8,
											height: 8,
											borderRadius: '50%',
											background: 'var(--primary)',
											marginTop: 7,
											flexShrink: 0,
										}}
									/>
									<div className="grow">
										<div className="small" style={{ fontWeight: 600 }}>
											{entree.description}
										</div>
										<div className="xsmall muted">
											{formaterMoment(entree.date)} · {entree.adminNom}
										</div>
									</div>
								</div>
							))}

							<div className="flex gap-3">
								<span
									aria-hidden="true"
									style={{
										width: 8,
										height: 8,
										borderRadius: '50%',
										background: 'var(--border-strong)',
										marginTop: 7,
										flexShrink: 0,
									}}
								/>
								<div className="grow">
									<div className="small" style={{ fontWeight: 600 }}>
										Leçon créée
									</div>
									<div className="xsmall muted">
										{formaterDateCourte(lecon.dateCreation)} ·{' '}
										{lecon.enseignant?.nom ?? 'Administrateur'}
									</div>
								</div>
							</div>
						</div>
					</div>

					<div className="card">
						<div className="card-header">
							<h3 style={{ color: 'var(--danger)' }}>Zone sensible</h3>
						</div>
						<div className="card-body col gap-3">
							<p className="small muted">
								Masquer retire la leçon pour les élèves sans la supprimer.
							</p>

							{lecon.statut === 'PUBLIEE' ? (
								<button
									type="button"
									className="btn btn-secondary btn-block"
									disabled={actionStatut}
									onClick={() => basculerStatut('MASQUEE')}
								>
									<EyeOff size={16} aria-hidden="true" />
									{actionStatut ? 'Mise à jour...' : 'Masquer'}
								</button>
							) : (
								<button
									type="button"
									className="btn btn-secondary btn-block"
									disabled={actionStatut}
									onClick={() => basculerStatut('PUBLIEE')}
								>
									<Eye size={16} aria-hidden="true" />
									{actionStatut ? 'Mise à jour...' : 'Publier la leçon'}
								</button>
							)}

							<button
								type="button"
								className="btn btn-danger btn-block"
								onClick={() => setModaleSuppression(true)}
							>
								<Trash2 size={16} aria-hidden="true" /> Supprimer
							</button>
						</div>
					</div>
				</div>
			</div>

			<ModaleSuppressionLecon
				ouverte={modaleSuppression}
				titreLecon={lecon.titre}
				enCours={suppressionEnCours}
				onAnnuler={() => setModaleSuppression(false)}
				onConfirmer={confirmerSuppression}
			/>
		</>
	);
}
