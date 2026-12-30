import { AlertCircle, CheckCircle2, Eye, Film, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ErreurApi } from '../../../socle/api/client';
import { listerLecons, obtenirReferentiels, supprimerLecon } from '../api';
import { BadgeAccesLecon, BadgeStatutLecon } from '../composants/BadgesLecon';
import ModaleSuppressionLecon from '../composants/ModaleSuppressionLecon';
import VignetteLecon from '../composants/VignetteLecon';
import type { LeconResumeDto, ReferentielsLeconsDto, StatutLecon } from '../types';
import { accord, formaterDateCourte } from '../utils';

type FiltreStatut = 'TOUTES' | StatutLecon;
type FiltreAcces = 'TOUS' | 'GRATUITE' | 'ABONNES';

const PAR_PAGE = 8;

function sousTitreArborescence(lecon: LeconResumeDto): string {
	const morceaux: string[] = [];
	if (lecon.classeNom) morceaux.push(lecon.classeNom);
	if (lecon.matiereNom) morceaux.push(lecon.matiereNom);
	if (lecon.chapitreTitre) {
		morceaux.push(
			lecon.chapitreOrdre ? `Ch. ${lecon.chapitreOrdre} · ${lecon.chapitreTitre}` : lecon.chapitreTitre,
		);
	}
	return morceaux.join(' › ') || lecon.enseignantNom || 'Non classée';
}

export default function PageListeLecons() {
	const location = useLocation();
	const messageNavigation = (location.state as { message?: string } | null)?.message ?? null;

	const [lecons, setLecons] = useState<LeconResumeDto[]>([]);
	const [referentiels, setReferentiels] = useState<ReferentielsLeconsDto | null>(null);
	const [chargement, setChargement] = useState(true);
	const [erreur, setErreur] = useState<string | null>(null);
	const [notification, setNotification] = useState<string | null>(messageNavigation);

	const [filtreStatut, setFiltreStatut] = useState<FiltreStatut>('TOUTES');
	const [recherche, setRecherche] = useState('');
	const [classeId, setClasseId] = useState<number | ''>('');
	const [matiereId, setMatiereId] = useState<number | ''>('');
	const [filtreAcces, setFiltreAcces] = useState<FiltreAcces>('TOUS');
	const [page, setPage] = useState(1);

	const [cibleSuppression, setCibleSuppression] = useState<LeconResumeDto | null>(null);
	const [suppressionEnCours, setSuppressionEnCours] = useState(false);

	useEffect(() => {
		let actif = true;
		setChargement(true);
		Promise.all([listerLecons(), obtenirReferentiels()])
			.then(([liste, ref]) => {
				if (!actif) return;
				setLecons(liste);
				setReferentiels(ref);
				setErreur(null);
			})
			.catch((e) => {
				if (!actif) return;
				setErreur(e instanceof ErreurApi ? e.message : 'Impossible de charger les leçons.');
			})
			.finally(() => {
				if (actif) setChargement(false);
			});
		return () => {
			actif = false;
		};
	}, []);

	const compteurs = useMemo(() => {
		let publiees = 0;
		let brouillons = 0;
		let masquees = 0;
		for (const l of lecons) {
			if (l.statut === 'PUBLIEE') publiees += 1;
			else if (l.statut === 'BROUILLON') brouillons += 1;
			else if (l.statut === 'MASQUEE') masquees += 1;
		}
		return { publiees, brouillons, masquees };
	}, [lecons]);

	const leconsFiltrees = useMemo(() => {
		const terme = recherche.trim().toLowerCase();
		return lecons.filter((l) => {
			if (filtreStatut !== 'TOUTES' && l.statut !== filtreStatut) return false;
			if (classeId !== '' && l.classeId !== classeId) return false;
			if (matiereId !== '' && l.matiereId !== matiereId) return false;
			if (filtreAcces === 'GRATUITE' && l.reserveeAbonnes) return false;
			if (filtreAcces === 'ABONNES' && !l.reserveeAbonnes) return false;
			if (terme) {
				const texte = [
					l.titre,
					l.chapitreTitre ?? '',
					l.matiereNom ?? '',
					l.classeNom ?? '',
					l.enseignantNom ?? '',
				]
					.join(' ')
					.toLowerCase();
				if (!texte.includes(terme)) return false;
			}
			return true;
		});
	}, [lecons, filtreStatut, classeId, matiereId, filtreAcces, recherche]);

	const nbPages = Math.max(1, Math.ceil(leconsFiltrees.length / PAR_PAGE));
	const pageCourante = Math.min(page, nbPages);
	const indexDebut = (pageCourante - 1) * PAR_PAGE;
	const leconsPage = leconsFiltrees.slice(indexDebut, indexDebut + PAR_PAGE);

	const confirmerSuppression = async () => {
		if (!cibleSuppression) return;
		setSuppressionEnCours(true);
		try {
			await supprimerLecon(cibleSuppression.id);
			setLecons((prec) => prec.filter((l) => l.id !== cibleSuppression.id));
			setNotification(`La leçon « ${cibleSuppression.titre} » a été supprimée.`);
			setCibleSuppression(null);
		} catch (e) {
			setErreur(e instanceof ErreurApi ? e.message : 'La suppression a échoué.');
			setCibleSuppression(null);
		} finally {
			setSuppressionEnCours(false);
		}
	};

	const pucesStatut: { cle: FiltreStatut; libelle: string }[] = [
		{ cle: 'TOUTES', libelle: 'Toutes' },
		{ cle: 'PUBLIEE', libelle: 'Publiées' },
		{ cle: 'BROUILLON', libelle: 'Brouillons' },
		{ cle: 'MASQUEE', libelle: 'Masquées' },
	];

	return (
		<>
			<div className="page-header">
				<div>
					<h1>Leçons et vidéos</h1>
					<p className="desc">
						{chargement
							? 'Chargement du catalogue...'
							: `${accord(compteurs.publiees, 'leçon publiée', 'leçons publiées')} · ${accord(compteurs.brouillons, 'brouillon', 'brouillons')} · ${accord(compteurs.masquees, 'masquée', 'masquées')}.`}
					</p>
				</div>
				<div className="actions">
					<Link to="/admin/lecons/ajout" className="btn btn-primary">
						<Plus size={18} aria-hidden="true" /> Ajouter une leçon
					</Link>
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

			{erreur && (
				<div className="alert alert-danger items-center">
					<AlertCircle size={18} aria-hidden="true" style={{ color: 'var(--danger)' }} />
					<span>{erreur}</span>
				</div>
			)}

			<div className="chips" role="group" aria-label="Filtrer par statut">
				{pucesStatut.map((p) => (
					<button
						key={p.cle}
						type="button"
						className={`chip${filtreStatut === p.cle ? ' active' : ''}`}
						onClick={() => {
							setFiltreStatut(p.cle);
							setPage(1);
						}}
					>
						{p.libelle}
					</button>
				))}
			</div>

			<div className="card">
				<div className="toolbar">
					<div className="input-icon">
						<Search size={18} aria-hidden="true" />
						<input
							type="search"
							className="input"
							aria-label="Rechercher une leçon"
							placeholder="Rechercher une leçon..."
							value={recherche}
							onChange={(e) => {
								setRecherche(e.target.value);
								setPage(1);
							}}
						/>
					</div>

					<select
						aria-label="Filtrer par classe"
						className="select"
						value={classeId}
						onChange={(e) => {
							setClasseId(e.target.value ? Number(e.target.value) : '');
							setPage(1);
						}}
					>
						<option value="">Toutes les classes</option>
						{referentiels?.classes.map((cl) => (
							<option key={cl.id} value={cl.id}>
								{cl.libelle}
							</option>
						))}
					</select>

					<select
						aria-label="Filtrer par matière"
						className="select"
						value={matiereId}
						onChange={(e) => {
							setMatiereId(e.target.value ? Number(e.target.value) : '');
							setPage(1);
						}}
					>
						<option value="">Toutes les matières</option>
						{referentiels?.matieres.map((m) => (
							<option key={m.id} value={m.id}>
								{m.nom}
							</option>
						))}
					</select>

					<select
						aria-label="Filtrer par type d'accès"
						className="select"
						value={filtreAcces}
						onChange={(e) => {
							setFiltreAcces(e.target.value as FiltreAcces);
							setPage(1);
						}}
					>
						<option value="TOUS">Tous les accès</option>
						<option value="GRATUITE">Gratuites</option>
						<option value="ABONNES">Abonnés</option>
					</select>
				</div>

				{chargement ? (
					<div className="empty-state">
						<div className="spinner" aria-hidden="true" />
						<p>Chargement des leçons...</p>
					</div>
				) : leconsFiltrees.length === 0 ? (
					<div className="empty-state">
						<div className="art">
							<Film size={34} aria-hidden="true" />
						</div>
						<h3>Aucune leçon trouvée</h3>
						<p>
							Aucune leçon ne correspond aux filtres sélectionnés. Modifie ta recherche ou ajoute une nouvelle
							leçon au catalogue.
						</p>
						{lecons.length > 0 ? (
							<button
								type="button"
								className="btn btn-secondary"
								onClick={() => {
									setFiltreStatut('TOUTES');
									setRecherche('');
									setClasseId('');
									setMatiereId('');
									setFiltreAcces('TOUS');
									setPage(1);
								}}
							>
								Réinitialiser les filtres
							</button>
						) : (
							<Link to="/admin/lecons/ajout" className="btn btn-primary">
								<Plus size={18} aria-hidden="true" /> Ajouter une leçon
							</Link>
						)}
					</div>
				) : (
					<>
						<div className="table-wrap">
							<table className="table">
								<thead>
									<tr>
										<th>Leçon</th>
										<th>Accès</th>
										<th>Statut</th>
										<th className="num hide-sm">Vues</th>
										<th className="hide-sm">Mise à jour</th>
										<th aria-label="Actions" />
									</tr>
								</thead>
								<tbody>
									{leconsPage.map((lecon) => (
										<tr key={lecon.id}>
											<td>
												<div className="cell-main">
													<VignetteLecon
														format="compact"
														miniature={lecon.miniature}
														matiereNom={lecon.matiereNom}
														matiereSymbole={lecon.matiereSymbole}
														matiereCouleur={lecon.matiereCouleur}
														duree={lecon.duree}
													/>
													<div style={{ minWidth: 0 }}>
														<strong>
															<Link
																to={`/admin/lecons/${lecon.id}/modifier`}
																style={{ color: 'inherit' }}
															>
																{lecon.titre}
															</Link>
														</strong>
														<span className="sub">{sousTitreArborescence(lecon)}</span>
													</div>
												</div>
											</td>
											<td>
												<BadgeAccesLecon reserveeAbonnes={lecon.reserveeAbonnes} />
											</td>
											<td>
												<BadgeStatutLecon statut={lecon.statut} />
											</td>
											<td className="num hide-sm">
												{lecon.statut === 'BROUILLON' && lecon.nombreVues === 0
													? '—'
													: lecon.nombreVues.toLocaleString('fr-FR')}
											</td>
											<td className="muted small hide-sm">
												{formaterDateCourte(
													lecon.derniereModification ??
														lecon.datePublication ??
														lecon.dateCreation,
												)}
											</td>
											<td>
												<div className="actions">
													<Link
														to={`/eleve/lecons/${lecon.id}`}
														className="btn-icon"
														title="Aperçu élève"
														aria-label={`Aperçu élève de ${lecon.titre}`}
													>
														<Eye size={17} />
													</Link>
													<Link
														to={`/admin/lecons/${lecon.id}/modifier`}
														className="btn-icon"
														title="Modifier"
														aria-label={`Modifier ${lecon.titre}`}
													>
														<Pencil size={17} />
													</Link>
													<button
														type="button"
														className="btn-icon"
														style={{ color: 'var(--danger)' }}
														title="Supprimer"
														aria-label={`Supprimer ${lecon.titre}`}
														onClick={() => setCibleSuppression(lecon)}
													>
														<Trash2 size={17} />
													</button>
												</div>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>

						<div className="pagination">
							<span>
								Affichage de {indexDebut + 1} à{' '}
								{Math.min(indexDebut + PAR_PAGE, leconsFiltrees.length)} sur{' '}
								{leconsFiltrees.length}
							</span>
							<div className="pages">
								<button
									type="button"
									aria-label="Page précédente"
									disabled={pageCourante <= 1}
									onClick={() => setPage((p) => Math.max(1, p - 1))}
								>
									‹
								</button>
								{Array.from({ length: nbPages }, (_, i) => i + 1).map((numero) => (
									<button
										key={numero}
										type="button"
										className={numero === pageCourante ? 'active' : undefined}
										aria-current={numero === pageCourante ? 'page' : undefined}
										onClick={() => setPage(numero)}
									>
										{numero}
									</button>
								))}
								<button
									type="button"
									aria-label="Page suivante"
									disabled={pageCourante >= nbPages}
									onClick={() => setPage((p) => Math.min(nbPages, p + 1))}
								>
									›
								</button>
							</div>
						</div>
					</>
				)}
			</div>

			<ModaleSuppressionLecon
				ouverte={cibleSuppression !== null}
				titreLecon={cibleSuppression?.titre ?? ''}
				enCours={suppressionEnCours}
				onAnnuler={() => setCibleSuppression(null)}
				onConfirmer={confirmerSuppression}
			/>
		</>
	);
}
