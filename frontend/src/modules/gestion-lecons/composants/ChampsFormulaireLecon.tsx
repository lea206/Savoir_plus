import {
	Download,
	FileText,
	Image as ImageIcon,
	Lock,
	Plus,
	Trash2,
	Upload,
	Video,
	X,
} from 'lucide-react';
import { useId, useRef, useState, type DragEvent } from 'react';
import type { Erreurs, ValeursLecon } from '../formulaire';
import type {
	FichierJointDto,
	LeconDetailDto,
	QualiteVideo,
	ReferentielsLeconsDto,
} from '../types';
import { formaterDuree, formaterTaille, LIBELLE_QUALITE } from '../utils';

type ChangeurValeurs = (modif: Partial<ValeursLecon>) => void;

export function ChampsInformations({
	valeurs,
	erreurs,
	referentiels,
	onChange,
}: {
	valeurs: ValeursLecon;
	erreurs: Erreurs;
	referentiels: ReferentielsLeconsDto;
	onChange: ChangeurValeurs;
}) {
	const idListeEnseignants = useId();

	return (
		<div className="form-grid">
			<div className="field full">
				<label className="label" htmlFor="lecon-titre">
					Titre de la leçon <span className="req">*</span>
				</label>
				<input
					id="lecon-titre"
					type="text"
					className={`input${erreurs.titre ? ' is-invalid' : ''}`}
					placeholder="Ex. Limites et continuité — exercices corrigés"
					value={valeurs.titre}
					onChange={(e) => onChange({ titre: e.target.value })}
				/>
				{erreurs.titre && <span className="error-text">{erreurs.titre}</span>}
			</div>

			<div className="field full">
				<label className="label" htmlFor="lecon-description">
					Description
				</label>
				<textarea
					id="lecon-description"
					className="textarea"
					rows={4}
					placeholder="Ce que l'élève va apprendre..."
					value={valeurs.description}
					onChange={(e) => onChange({ description: e.target.value })}
				/>
			</div>

			<div className="field">
				<label className="label" htmlFor="lecon-enseignant">
					Enseignant <span className="req">*</span>
				</label>
				<input
					id="lecon-enseignant"
					type="text"
					list={idListeEnseignants}
					className={`input${erreurs.enseignant ? ' is-invalid' : ''}`}
					placeholder="Ex. M. Ndzana"
					value={valeurs.enseignant}
					onChange={(e) => onChange({ enseignant: e.target.value })}
				/>
				<datalist id={idListeEnseignants}>
					{referentiels.enseignants.map((ens) => (
						<option key={ens.id} value={ens.nom}>
							{ens.fonction}
						</option>
					))}
				</datalist>
				{erreurs.enseignant && <span className="error-text">{erreurs.enseignant}</span>}
			</div>

			<div className="field">
				<label className="label" htmlFor="lecon-mots-cles">
					Mots-clés
				</label>
				<input
					id="lecon-mots-cles"
					type="text"
					className="input"
					placeholder="séparés par des virgules"
					value={valeurs.motsCles}
					onChange={(e) => onChange({ motsCles: e.target.value })}
				/>
			</div>

			<div className="field full">
				<label className="label" htmlFor="lecon-objectifs">
					Objectifs (un par ligne)
				</label>
				<textarea
					id="lecon-objectifs"
					className="textarea"
					rows={3}
					placeholder={"Calculer une limite en l'infini\nLever une forme indéterminée"}
					value={valeurs.objectifs}
					onChange={(e) => onChange({ objectifs: e.target.value })}
				/>
			</div>
		</div>
	);
}

export function ChampsClassement({
	valeurs,
	erreurs,
	referentiels,
	compact = false,
	onChange,
}: {
	valeurs: ValeursLecon;
	erreurs: Erreurs;
	referentiels: ReferentielsLeconsDto;
	compact?: boolean;
	onChange: ChangeurValeurs;
}) {
	const cyclesFiltres = referentiels.cycles.filter(
		(c) => valeurs.systemeId === '' || c.systemeId === valeurs.systemeId,
	);
	const classesFiltrees = referentiels.classes.filter(
		(cl) => valeurs.cycleId === '' || cl.cycleId === valeurs.cycleId,
	);

	const matieresAutorisees =
		valeurs.classeId === ''
			? null
			: new Set(
					referentiels.classeMatieres
						.filter((cm) => cm.classeId === valeurs.classeId)
						.map((cm) => cm.matiereId),
				);
	const matieresFiltrees = referentiels.matieres.filter((m) =>
		matieresAutorisees ? matieresAutorisees.has(m.id) : true,
	);

	const chapitresFiltres = referentiels.chapitres.filter(
		(ch) =>
			(valeurs.classeId === '' || ch.classeId === valeurs.classeId) &&
			(valeurs.matiereId === '' || ch.matiereId === valeurs.matiereId),
	);

	return (
		<div className="form-grid">
			<div className="field">
				<label className="label" htmlFor="lecon-systeme">
					Système éducatif <span className="req">*</span>
				</label>
				<select
					id="lecon-systeme"
					className={`select${erreurs.systemeId ? ' is-invalid' : ''}`}
					value={valeurs.systemeId}
					onChange={(e) => {
						const systemeId = e.target.value ? Number(e.target.value) : '';
						onChange({
							systemeId,
							cycleId: '',
							classeId: '',
							matiereId: '',
							chapitreId: '',
						});
					}}
				>
					<option value="">Sélectionner un système...</option>
					{referentiels.systemes.map((s) => (
						<option key={s.id} value={s.id}>
							{s.nom}
						</option>
					))}
				</select>
				{erreurs.systemeId && <span className="error-text">{erreurs.systemeId}</span>}
			</div>

			<div className="field">
				<label className="label" htmlFor="lecon-cycle">
					Cycle <span className="req">*</span>
				</label>
				<select
					id="lecon-cycle"
					className={`select${erreurs.cycleId ? ' is-invalid' : ''}`}
					value={valeurs.cycleId}
					disabled={valeurs.systemeId === ''}
					onChange={(e) => {
						const cycleId = e.target.value ? Number(e.target.value) : '';
						onChange({
							cycleId,
							classeId: '',
							matiereId: '',
							chapitreId: '',
						});
					}}
				>
					<option value="">Sélectionner un cycle...</option>
					{cyclesFiltres.map((c) => (
						<option key={c.id} value={c.id}>
							{c.nom}
						</option>
					))}
				</select>
				{erreurs.cycleId && <span className="error-text">{erreurs.cycleId}</span>}
			</div>

			<div className="field">
				<label className="label" htmlFor="lecon-classe">
					Classe <span className="req">*</span>
				</label>
				<select
					id="lecon-classe"
					className={`select${erreurs.classeId ? ' is-invalid' : ''}`}
					value={valeurs.classeId}
					disabled={valeurs.cycleId === ''}
					onChange={(e) => {
						const classeId = e.target.value ? Number(e.target.value) : '';
						onChange({
							classeId,
							matiereId: '',
							chapitreId: '',
						});
					}}
				>
					<option value="">Sélectionner une classe...</option>
					{classesFiltrees.map((cl) => (
						<option key={cl.id} value={cl.id}>
							{cl.libelle}
						</option>
					))}
				</select>
				{erreurs.classeId && <span className="error-text">{erreurs.classeId}</span>}
			</div>

			<div className="field">
				<label className="label" htmlFor="lecon-matiere">
					Matière <span className="req">*</span>
				</label>
				<select
					id="lecon-matiere"
					className={`select${erreurs.matiereId ? ' is-invalid' : ''}`}
					value={valeurs.matiereId}
					disabled={valeurs.classeId === ''}
					onChange={(e) => {
						const matiereId = e.target.value ? Number(e.target.value) : '';
						onChange({
							matiereId,
							chapitreId: '',
						});
					}}
				>
					<option value="">Sélectionner une matière...</option>
					{matieresFiltrees.map((m) => (
						<option key={m.id} value={m.id}>
							{m.nom}
						</option>
					))}
				</select>
				{erreurs.matiereId && <span className="error-text">{erreurs.matiereId}</span>}
			</div>

			<div
				className={compact ? 'full grid' : 'full form-grid'}
				style={compact ? { gridTemplateColumns: 'minmax(0, 1fr) 108px', gap: 12 } : undefined}
			>
				<div className="field">
					<label className="label" htmlFor="lecon-chapitre">
						Chapitre <span className="req">*</span>
					</label>
					<select
						id="lecon-chapitre"
						className={`select${erreurs.chapitreId ? ' is-invalid' : ''}`}
						value={valeurs.chapitreId}
						disabled={valeurs.classeId === '' || valeurs.matiereId === ''}
						onChange={(e) => {
							const chapitreId = e.target.value ? Number(e.target.value) : '';
							onChange({
								chapitreId,
								...(valeurs.position.trim() === '' && chapitreId !== '' ? { position: '1' } : {}),
							});
						}}
					>
						<option value="">Sélectionner un chapitre...</option>
						{chapitresFiltres.map((ch) => (
							<option key={ch.id} value={ch.id}>
								Ch. {ch.ordre} — {ch.titre}
							</option>
						))}
					</select>
					{erreurs.chapitreId && <span className="error-text">{erreurs.chapitreId}</span>}
				</div>

				<div className="field">
					<label className="label" htmlFor="lecon-position">
						{compact ? 'Position' : 'Position dans le chapitre'} <span className="req">*</span>
					</label>
					<input
						id="lecon-position"
						type="number"
						min={1}
						className={`input mono${erreurs.position ? ' is-invalid' : ''}`}
						placeholder="Ex. 1"
						value={valeurs.position}
						onChange={(e) => onChange({ position: e.target.value })}
					/>
					{erreurs.position && <span className="error-text">{erreurs.position}</span>}
				</div>
			</div>
		</div>
	);
}

function detecterDureeFichierVideo(fichier: File, surDuree: (texte: string) => void) {
	const url = URL.createObjectURL(fichier);
	const video = document.createElement('video');
	video.preload = 'metadata';
	video.onloadedmetadata = () => {
		if (Number.isFinite(video.duration) && video.duration > 0) {
			surDuree(formaterDuree(Math.round(video.duration)));
		}
		URL.revokeObjectURL(url);
	};
	video.onerror = () => URL.revokeObjectURL(url);
	video.src = url;
}

export function ChampsVideoFichiers({
	valeurs,
	erreurs,
	leconExistante,
	onChange,
	onTelechargerExistant,
	onSupprimerExistant,
}: {
	valeurs: ValeursLecon;
	erreurs: Erreurs;
	leconExistante?: LeconDetailDto | null;
	onChange: ChangeurValeurs;
	onTelechargerExistant?: (fichier: FichierJointDto) => void;
	onSupprimerExistant?: (fichier: FichierJointDto) => void;
}) {
	const [survol, setSurvol] = useState(false);
	const inputVideoRef = useRef<HTMLInputElement>(null);
	const inputMiniatureRef = useRef<HTMLInputElement>(null);
	const inputJointsRef = useRef<HTMLInputElement>(null);

	const choisirVideo = (fichier: File | undefined) => {
		if (!fichier) return;
		onChange({ video: fichier });
		detecterDureeFichierVideo(fichier, (dureeDetectee) => {
			onChange({ duree: dureeDetectee });
		});
	};

	const surDepotVideo = (e: DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		setSurvol(false);
		choisirVideo(e.dataTransfer.files?.[0]);
	};

	const nomVideoActuelle = leconExistante?.fichierVideo
		? leconExistante.fichierVideo.split('/').pop() ?? leconExistante.fichierVideo
		: null;

	const versionsExistantes =
		leconExistante && leconExistante.versions.length > 0
			? leconExistante.versions
					.map((v) => `${LIBELLE_QUALITE[v.qualite]} (${formaterTaille(v.taille)})`)
					.join(' · ')
			: null;

	return (
		<div className="col gap-4">
			<div>
				<input
					ref={inputVideoRef}
					type="file"
					accept=".mp4,.webm,video/mp4,video/webm"
					className="hidden"
					onChange={(e) => {
						choisirVideo(e.target.files?.[0]);
						e.target.value = '';
					}}
				/>
				<div
					role="button"
					tabIndex={0}
					className={`dropzone${survol ? ' drag' : ''}`}
					onClick={() => inputVideoRef.current?.click()}
					onKeyDown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							inputVideoRef.current?.click();
						}
					}}
					onDragOver={(e) => {
						e.preventDefault();
						setSurvol(true);
					}}
					onDragLeave={() => setSurvol(false)}
					onDrop={surDepotVideo}
				>
					<Upload size={26} aria-hidden="true" style={{ color: 'var(--primary)' }} />
					<strong style={{ color: 'var(--text)' }}>
						Glisse la vidéo ici ou clique pour parcourir
					</strong>
					<span className="small muted">
						MP4 ou WebM · 720p maximum conseillé · 500 Mo maximum
					</span>
				</div>
				{erreurs.video && <span className="error-text mt-1">{erreurs.video}</span>}
			</div>

			{valeurs.video ? (
				<div
					className="card"
					style={{ background: 'var(--surface-2)', boxShadow: 'none', padding: '14px 16px' }}
				>
					<div className="flex items-center between gap-3 wrap">
						<div className="flex items-center gap-3 grow">
							<Video size={18} aria-hidden="true" style={{ color: 'var(--primary)' }} />
							<div className="grow">
								<div className="flex items-center between gap-2">
									<strong className="small">{valeurs.video.name}</strong>
									<span className="xsmall muted">
										Prête à envoyer · {formaterTaille(valeurs.video.size)}
									</span>
								</div>
								<div className="progress thin mt-2">
									<span style={{ width: '100%' }} />
								</div>
							</div>
						</div>
						<div className="flex items-center gap-2">
							<select
								aria-label="Qualité de la vidéo"
								className="select"
								style={{ height: 36, width: 'auto', paddingRight: 34, fontSize: 13 }}
								value={valeurs.qualite}
								onChange={(e) => onChange({ qualite: e.target.value as QualiteVideo })}
							>
								<option value="Q720P">720p (HD)</option>
								<option value="Q480P">480p (SD)</option>
								<option value="Q360P">360p (Éco)</option>
							</select>
							<button
								type="button"
								className="btn-icon"
								title="Retirer la vidéo sélectionnée"
								onClick={() => onChange({ video: null })}
							>
								<X size={16} />
							</button>
						</div>
					</div>
				</div>
			) : (
				nomVideoActuelle && (
					<div
						className="card"
						style={{ background: 'var(--surface-2)', boxShadow: 'none', padding: '14px 16px' }}
					>
						<div className="flex items-center gap-3">
							<Video size={18} aria-hidden="true" style={{ color: 'var(--primary)' }} />
							<div className="grow">
								<div className="flex items-center between gap-2">
									<strong className="small">{nomVideoActuelle}</strong>
									<span className="xsmall" style={{ color: 'var(--success)', fontWeight: 600 }}>
										Envoyée
									</span>
								</div>
								<div className="progress thin mt-2">
									<span style={{ width: '100%' }} />
								</div>
								<div className="xsmall muted mt-1">
									{versionsExistantes
										? `Versions générées : ${versionsExistantes}`
										: 'Flux vidéo principal enregistré sur la plateforme'}
								</div>
							</div>
						</div>
					</div>
				)
			)}

			<div className="form-grid">
				<div className="field">
					<label className="label" htmlFor="lecon-duree">
						Durée <span className="req">*</span>
					</label>
					<input
						id="lecon-duree"
						type="text"
						className={`input mono${erreurs.duree ? ' is-invalid' : ''}`}
						placeholder="17:20"
						value={valeurs.duree}
						onChange={(e) => onChange({ duree: e.target.value })}
					/>
					{erreurs.duree ? (
						<span className="error-text">{erreurs.duree}</span>
					) : (
						<span className="hint">Format minutes:secondes (ex. 17:20).</span>
					)}
				</div>

				<div className="field">
					<label className="label" htmlFor="lecon-mode-miniature">
						Miniature
					</label>
					<select
						id="lecon-mode-miniature"
						className="select"
						value={valeurs.miniaturePersonnalisee ? 'personnalisee' : 'matiere'}
						onChange={(e) => {
							const personnalisee = e.target.value === 'personnalisee';
							onChange({
								miniaturePersonnalisee: personnalisee,
								...(personnalisee ? {} : { miniature: null }),
							});
						}}
					>
						<option value="matiere">Vignette de la matière (par défaut)</option>
						<option value="personnalisee">Image personnalisée (JPG, PNG, WebP)</option>
					</select>

					{valeurs.miniaturePersonnalisee && (
						<div className="flex items-center gap-2 mt-1">
							<input
								ref={inputMiniatureRef}
								type="file"
								accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
								className="hidden"
								onChange={(e) => {
									const f = e.target.files?.[0];
									if (f) onChange({ miniature: f });
									e.target.value = '';
								}}
							/>
							<button
								type="button"
								className="btn btn-secondary btn-sm"
								onClick={() => inputMiniatureRef.current?.click()}
							>
								<ImageIcon size={15} aria-hidden="true" /> Choisir une image
							</button>
							<span className="xsmall muted grow" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
								{valeurs.miniature
									? valeurs.miniature.name
									: leconExistante?.miniature
										? leconExistante.miniature.split('/').pop()
										: 'Aucune image choisie'}
							</span>
						</div>
					)}
					{erreurs.miniature && <span className="error-text">{erreurs.miniature}</span>}
				</div>
			</div>

			<div className="field">
				<span className="label">Fichiers joints</span>

				{leconExistante && leconExistante.fichiersJoints.length > 0 && (
					<div className="col gap-2">
						{leconExistante.fichiersJoints.map((fj) => (
							<div
								key={fj.id}
								className="flex items-center between gap-3"
								style={{
									padding: '10px 14px',
									borderRadius: 'var(--r)',
									border: '1px solid var(--border)',
									background: 'var(--surface-2)',
								}}
							>
								<div className="flex items-center gap-3 grow" style={{ minWidth: 0 }}>
									<FileText size={17} aria-hidden="true" style={{ color: 'var(--primary)' }} />
									<div className="grow" style={{ minWidth: 0 }}>
										<div
											className="small"
											style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis' }}
										>
											{fj.nom}
										</div>
										<div className="xsmall muted">{formaterTaille(fj.taille)}</div>
									</div>
								</div>
								<div className="flex items-center gap-1">
									{onTelechargerExistant && (
										<button
											type="button"
											className="btn-icon"
											title="Télécharger ce fichier"
											onClick={() => onTelechargerExistant(fj)}
										>
											<Download size={16} />
										</button>
									)}
									{onSupprimerExistant && (
										<button
											type="button"
											className="btn-icon"
											style={{ color: 'var(--danger)' }}
											title="Retirer ce fichier"
											onClick={() => onSupprimerExistant(fj)}
										>
											<Trash2 size={16} />
										</button>
									)}
								</div>
							</div>
						))}
					</div>
				)}

				{valeurs.joints.length > 0 && (
					<div className="col gap-2">
						{valeurs.joints.map((fj, index) => (
							<div
								key={`${fj.name}-${index}`}
								className="flex items-center between gap-3"
								style={{
									padding: '10px 14px',
									borderRadius: 'var(--r)',
									border: '1px solid var(--primary-100)',
									background: 'var(--primary-50)',
								}}
							>
								<div className="flex items-center gap-3 grow" style={{ minWidth: 0 }}>
									<FileText size={17} aria-hidden="true" style={{ color: 'var(--primary)' }} />
									<div className="grow" style={{ minWidth: 0 }}>
										<div className="small" style={{ fontWeight: 600 }}>
											{fj.name}
										</div>
										<div className="xsmall muted">
											À envoyer à l&apos;enregistrement · {formaterTaille(fj.size)}
										</div>
									</div>
								</div>
								<button
									type="button"
									className="btn-icon"
									title="Retirer"
									onClick={() =>
										onChange({ joints: valeurs.joints.filter((_, i) => i !== index) })
									}
								>
									<X size={16} />
								</button>
							</div>
						))}
					</div>
				)}

				<input
					ref={inputJointsRef}
					type="file"
					multiple
					accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.zip,.png,.jpg,.jpeg"
					className="hidden"
					onChange={(e) => {
						const nouveaux = Array.from(e.target.files ?? []);
						if (nouveaux.length > 0) {
							onChange({ joints: [...valeurs.joints, ...nouveaux] });
						}
						e.target.value = '';
					}}
				/>
				<button
					type="button"
					className="btn btn-secondary btn-block"
					style={{ borderStyle: 'dashed' }}
					onClick={() => inputJointsRef.current?.click()}
				>
					<FileText size={16} aria-hidden="true" /> Ajouter un PDF (énoncés, fiche méthode)
				</button>
				{erreurs.joints && <span className="error-text">{erreurs.joints}</span>}
			</div>

			<div className="field">
				<div className="flex items-center between gap-2">
					<span className="label">Plan de la vidéo (repères temporels)</span>
					<button
						type="button"
						className="btn btn-ghost btn-sm"
						onClick={() =>
							onChange({
								parties: [
									...valeurs.parties,
									{ instant: valeurs.parties.length === 0 ? '0:00' : '', titre: '' },
								],
							})
						}
					>
						<Plus size={15} aria-hidden="true" /> Ajouter une partie
					</button>
				</div>

				{valeurs.parties.length === 0 ? (
					<span className="hint">
						Facultatif : découpe la vidéo en parties (ex. 0:00 Introduction, 4:30 Exercice d&apos;application)
						pour faciliter la navigation de l&apos;élève.
					</span>
				) : (
					<div className="col gap-2">
						{valeurs.parties.map((partie, index) => (
							<div key={index} className="flex items-center gap-2">
								<input
									type="text"
									aria-label={`Instant de la partie ${index + 1}`}
									className="input mono"
									style={{ width: 96, height: 40 }}
									placeholder="0:00"
									value={partie.instant}
									onChange={(e) => {
										const copie = [...valeurs.parties];
										copie[index] = { ...copie[index], instant: e.target.value };
										onChange({ parties: copie });
									}}
								/>
								<input
									type="text"
									aria-label={`Titre de la partie ${index + 1}`}
									className="input grow"
									style={{ height: 40 }}
									placeholder={`Titre de la partie ${index + 1}`}
									value={partie.titre}
									onChange={(e) => {
										const copie = [...valeurs.parties];
										copie[index] = { ...copie[index], titre: e.target.value };
										onChange({ parties: copie });
									}}
								/>
								<button
									type="button"
									className="btn-icon"
									style={{ color: 'var(--danger)' }}
									title="Supprimer cette partie"
									onClick={() =>
										onChange({ parties: valeurs.parties.filter((_, i) => i !== index) })
									}
								>
									<Trash2 size={16} />
								</button>
							</div>
						))}
					</div>
				)}
				{erreurs.parties && <span className="error-text">{erreurs.parties}</span>}
			</div>
		</div>
	);
}

export function ChampsAccesLecon({
	reserveeAbonnes,
	onChange,
}: {
	reserveeAbonnes: boolean;
	onChange: (reservee: boolean) => void;
}) {
	return (
		<div className="radio-cards">
			<label className="radio-card">
				<input
					type="radio"
					name="acces-lecon"
					checked={!reserveeAbonnes}
					onChange={() => onChange(false)}
				/>
				<div className="grow">
					<div className="flex items-center gap-2">
						<strong>Leçon gratuite</strong>
						<span className="badge badge-success">Gratuite</span>
					</div>
					<div className="small muted mt-1">
						Accessible librement à tous les élèves inscrits pour découvrir le cours.
					</div>
				</div>
			</label>

			<label className="radio-card">
				<input
					type="radio"
					name="acces-lecon"
					checked={reserveeAbonnes}
					onChange={() => onChange(true)}
				/>
				<div className="grow">
					<div className="flex items-center gap-2">
						<strong>Réservée aux abonnés</strong>
						<span className="badge badge-premium">
							<Lock size={11} aria-hidden="true" /> Abonnés
						</span>
					</div>
					<div className="small muted mt-1">
						Nécessite un abonnement Savoir+ actif pour visionner la vidéo complète et télécharger les fiches.
					</div>
				</div>
			</label>
		</div>
	);
}
