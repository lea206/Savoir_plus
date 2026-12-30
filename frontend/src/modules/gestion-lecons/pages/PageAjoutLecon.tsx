import { AlertCircle, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ErreurApi } from '../../../socle/api/client';
import {
	ajouterFichierJoint,
	creerLecon,
	obtenirReferentiels,
	televerserMiniature,
	televerserVideo,
} from '../api';
import { BadgeStatutLecon } from '../composants/BadgesLecon';
import {
	ChampsAccesLecon,
	ChampsClassement,
	ChampsInformations,
	ChampsVideoFichiers,
} from '../composants/ChampsFormulaireLecon';
import VignetteLecon from '../composants/VignetteLecon';
import {
	construireRequete,
	erreursClassement,
	erreursInformations,
	erreursVideo,
	valeursVides,
	type Erreurs,
	type ValeursLecon,
} from '../formulaire';
import type { ReferentielsLeconsDto, StatutLecon } from '../types';
import { accord, lireDuree } from '../utils';

const ETAPES = [
	'Informations',
	'Classement',
	'Vidéo et fichiers',
	'Accès et publication',
] as const;

export default function PageAjoutLecon() {
	const navigate = useNavigate();

	const [referentiels, setReferentiels] = useState<ReferentielsLeconsDto | null>(null);
	const [chargement, setChargement] = useState(true);
	const [etape, setEtape] = useState(0);
	const [valeurs, setValeurs] = useState<ValeursLecon>(valeursVides);
	const [erreurs, setErreurs] = useState<Erreurs>({});
	const [erreurServeur, setErreurServeur] = useState<string | null>(null);
	const [enregistrement, setEnregistrement] = useState(false);

	useEffect(() => {
		let actif = true;
		obtenirReferentiels()
			.then((ref) => {
				if (!actif) return;
				setReferentiels(ref);
				if (ref.systemes.length === 1) {
					setValeurs((prec) => ({ ...prec, systemeId: ref.systemes[0].id }));
				}
			})
			.catch((e) => {
				if (!actif) return;
				setErreurServeur(
					e instanceof ErreurApi ? e.message : 'Impossible de charger les référentiels.',
				);
			})
			.finally(() => {
				if (actif) setChargement(false);
			});
		return () => {
			actif = false;
		};
	}, []);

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

	const validerEtape = (indice: number): boolean => {
		const controles =
			indice === 0
				? erreursInformations(valeurs)
				: indice === 1
					? erreursClassement(valeurs)
					: indice === 2
						? erreursVideo(valeurs)
						: {};
		setErreurs(controles);
		return Object.keys(controles).length === 0;
	};

	const avancer = () => {
		if (!validerEtape(etape)) return;
		setEtape((e) => Math.min(ETAPES.length - 1, e + 1));
		window.scrollTo({ top: 0, behavior: 'smooth' });
	};

	const reculer = () => {
		setErreurs({});
		setEtape((e) => Math.max(0, e - 1));
		window.scrollTo({ top: 0, behavior: 'smooth' });
	};

	const enregistrer = async (statutCible: StatutLecon) => {
		if (!referentiels) return;
		const e0 = erreursInformations(valeurs);
		if (Object.keys(e0).length > 0) {
			setErreurs(e0);
			setEtape(0);
			return;
		}
		const e1 = erreursClassement(valeurs);
		if (Object.keys(e1).length > 0) {
			setErreurs(e1);
			setEtape(1);
			return;
		}
		const e2 = erreursVideo(valeurs);
		if (Object.keys(e2).length > 0) {
			setErreurs(e2);
			setEtape(2);
			return;
		}

		setEnregistrement(true);
		setErreurServeur(null);
		try {
			const requete = construireRequete(valeurs, referentiels, statutCible);
			const creee = await creerLecon(requete);
			if (valeurs.video) {
				await televerserVideo(creee.id, valeurs.video, valeurs.qualite);
			}
			if (valeurs.miniaturePersonnalisee && valeurs.miniature) {
				await televerserMiniature(creee.id, valeurs.miniature);
			}
			for (const joint of valeurs.joints) {
				await ajouterFichierJoint(creee.id, joint);
			}
			navigate('/admin/lecons', {
				state: {
					message:
						statutCible === 'PUBLIEE'
							? `La leçon « ${creee.titre} » a été créée et publiée.`
							: `Le brouillon « ${creee.titre} » a été enregistré.`,
				},
			});
		} catch (e) {
			setErreurServeur(
				e instanceof ErreurApi ? e.message : "L'enregistrement de la leçon a échoué.",
			);
		} finally {
			setEnregistrement(false);
		}
	};

	const classeChoisie = referentiels?.classes.find((c) => c.id === valeurs.classeId);
	const matiereChoisie = referentiels?.matieres.find((m) => m.id === valeurs.matiereId);
	const chapitreChoisi = referentiels?.chapitres.find((ch) => ch.id === valeurs.chapitreId);

	return (
		<>
			<div className="page-header">
				<div>
					<h1>Ajouter une leçon</h1>
					<p className="desc">
						Renseigne les informations, classe la leçon dans l&apos;arborescence puis envoie la vidéo.
					</p>
				</div>
			</div>

			<ol className="stepper" aria-label="Étapes de création d'une leçon">
				{ETAPES.map((titre, index) => {
					const estCourante = index === etape;
					const estTerminee = index < etape;
					return (
						<li
							key={titre}
							className={estCourante ? 'current' : estTerminee ? 'done' : undefined}
							aria-current={estCourante ? 'step' : undefined}
							style={estTerminee ? { cursor: 'pointer' } : undefined}
							onClick={() => {
								if (estTerminee) {
									setErreurs({});
									setEtape(index);
								}
							}}
						>
							<span className="num">
								{estTerminee ? <Check size={14} aria-hidden="true" /> : index + 1}
							</span>
							<span className="txt">{titre}</span>
						</li>
					);
				})}
			</ol>

			{erreurServeur && (
				<div className="alert alert-danger items-center">
					<AlertCircle size={18} aria-hidden="true" style={{ color: 'var(--danger)' }} />
					<span>{erreurServeur}</span>
				</div>
			)}

			{chargement || !referentiels ? (
				<div className="card">
					<div className="empty-state">
						<div className="spinner" aria-hidden="true" />
						<p>Préparation du formulaire...</p>
					</div>
				</div>
			) : (
				<div className="card">
					<div className="card-header">
						<h3>
							{etape + 1}. {ETAPES[etape]}
						</h3>
						<span className="xsmall muted">
							Étape {etape + 1} sur {ETAPES.length}
						</span>
					</div>

					<div className="card-body">
						{etape === 0 && (
							<ChampsInformations
								valeurs={valeurs}
								erreurs={erreurs}
								referentiels={referentiels}
								onChange={modifier}
							/>
						)}

						{etape === 1 && (
							<ChampsClassement
								valeurs={valeurs}
								erreurs={erreurs}
								referentiels={referentiels}
								onChange={modifier}
							/>
						)}

						{etape === 2 && (
							<ChampsVideoFichiers
								valeurs={valeurs}
								erreurs={erreurs}
								onChange={modifier}
							/>
						)}

						{etape === 3 && (
							<div
								className="grid split"
								style={{
									gridTemplateColumns: 'minmax(0, 1.45fr) minmax(270px, 1fr)',
									alignItems: 'start',
									gap: 24,
								}}
							>
								<div className="col gap-6">
									<div className="field">
										<span className="label">Accès des élèves</span>
										<ChampsAccesLecon
											reserveeAbonnes={valeurs.reserveeAbonnes}
											onChange={(reserveeAbonnes) => modifier({ reserveeAbonnes })}
										/>
									</div>

									<div className="field">
										<span className="label">Statut initial</span>
										<div className="radio-cards">
											<label className="radio-card">
												<input
													type="radio"
													name="statut-initial"
													checked={valeurs.statut === 'PUBLIEE'}
													onChange={() => modifier({ statut: 'PUBLIEE' })}
												/>
												<div className="grow">
													<div className="flex items-center gap-2">
														<strong>Publier immédiatement</strong>
														<BadgeStatutLecon statut="PUBLIEE" />
													</div>
													<div className="small muted mt-1">
														La leçon apparaît tout de suite dans le catalogue de la classe choisie.
													</div>
												</div>
											</label>

											<label className="radio-card">
												<input
													type="radio"
													name="statut-initial"
													checked={valeurs.statut === 'BROUILLON'}
													onChange={() => modifier({ statut: 'BROUILLON' })}
												/>
												<div className="grow">
													<div className="flex items-center gap-2">
														<strong>Enregistrer en brouillon</strong>
														<BadgeStatutLecon statut="BROUILLON" />
													</div>
													<div className="small muted mt-1">
														Visible uniquement dans l&apos;administration tant que tu ne la publies pas.
													</div>
												</div>
											</label>
										</div>
									</div>
								</div>

								<div className="card" style={{ overflow: 'hidden', boxShadow: 'none' }}>
									<VignetteLecon
										format="apercu"
										fichierMiniature={
											valeurs.miniaturePersonnalisee ? valeurs.miniature : null
										}
										matiereNom={matiereChoisie?.nom}
										matiereSymbole={matiereChoisie?.symbole}
										matiereCouleur={matiereChoisie?.couleur}
										duree={lireDuree(valeurs.duree) ?? 0}
										reserveeAbonnes={valeurs.reserveeAbonnes}
									/>
									<div className="card-body col gap-2">
										<span className="xsmall muted">
											{[
												classeChoisie?.libelle,
												matiereChoisie?.nom,
												chapitreChoisi
													? `Ch. ${chapitreChoisi.ordre} · ${chapitreChoisi.titre}`
													: null,
											]
												.filter(Boolean)
												.join(' › ') || 'Classement à définir'}
										</span>
										<h4>{valeurs.titre.trim() || 'Titre de la leçon'}</h4>
										<span className="small muted">
											{valeurs.enseignant.trim() || 'Enseignant'}
										</span>
										<div
											className="small muted mt-2"
											style={{
												borderTop: '1px solid var(--border)',
												paddingTop: 10,
											}}
										>
											{valeurs.video
												? `Vidéo : ${valeurs.video.name}`
												: 'Aucune vidéo jointe pour le moment'}
											{valeurs.joints.length > 0 &&
												` · ${accord(valeurs.joints.length, 'fichier joint', 'fichiers joints')}`}
										</div>
									</div>
								</div>
							</div>
						)}
					</div>

					<div className="card-footer flex items-center between gap-3 wrap">
						<Link to="/admin/lecons" className="btn btn-ghost">
							Annuler
						</Link>

						<div className="flex items-center gap-2 wrap">
							{etape > 0 && (
								<button
									type="button"
									className="btn btn-secondary"
									disabled={enregistrement}
									onClick={reculer}
								>
									<ArrowLeft size={16} aria-hidden="true" /> Précédent
								</button>
							)}

							{etape < ETAPES.length - 1 ? (
								<button type="button" className="btn btn-primary" onClick={avancer}>
									Suivant <ArrowRight size={16} aria-hidden="true" />
								</button>
							) : (
								<button
									type="button"
									className="btn btn-primary"
									disabled={enregistrement}
									onClick={() => enregistrer(valeurs.statut)}
								>
									<Check size={16} aria-hidden="true" />
									{enregistrement
										? 'Enregistrement...'
										: valeurs.statut === 'PUBLIEE'
											? 'Publier la leçon'
											: 'Enregistrer le brouillon'}
								</button>
							)}
						</div>
					</div>
				</div>
			)}
		</>
	);
}
