package com.savoirplus.gestionlecons.service;

import com.savoirplus.gestionlecons.dto.EnseignantDto;
import com.savoirplus.gestionlecons.dto.FichierJointDto;
import com.savoirplus.gestionlecons.dto.HistoriqueModificationDto;
import com.savoirplus.gestionlecons.dto.LeconDetailDto;
import com.savoirplus.gestionlecons.dto.LeconRequete;
import com.savoirplus.gestionlecons.dto.LeconResumeDto;
import com.savoirplus.gestionlecons.dto.PartieVideoDto;
import com.savoirplus.gestionlecons.dto.PartieVideoRequete;
import com.savoirplus.gestionlecons.dto.ReferentielsLeconsDto;
import com.savoirplus.gestionlecons.dto.ReferentielsLeconsDto.ChapitreItem;
import com.savoirplus.gestionlecons.dto.ReferentielsLeconsDto.ClasseItem;
import com.savoirplus.gestionlecons.dto.ReferentielsLeconsDto.ClasseMatiereItem;
import com.savoirplus.gestionlecons.dto.ReferentielsLeconsDto.CycleItem;
import com.savoirplus.gestionlecons.dto.ReferentielsLeconsDto.MatiereItem;
import com.savoirplus.gestionlecons.dto.ReferentielsLeconsDto.SystemeItem;
import com.savoirplus.gestionlecons.dto.VersionVideoDto;
import com.savoirplus.gestionlecons.depot.EnseignantDepot;
import com.savoirplus.gestionlecons.depot.FichierJointDepot;
import com.savoirplus.gestionlecons.depot.LeconDepot;
import com.savoirplus.gestionlecons.depot.PartieVideoDepot;
import com.savoirplus.gestionlecons.depot.VersionVideoDepot;
import com.savoirplus.gestionlecons.entite.Enseignant;
import com.savoirplus.gestionlecons.entite.FichierJoint;
import com.savoirplus.gestionlecons.entite.Lecon;
import com.savoirplus.gestionlecons.entite.PartieVideo;
import com.savoirplus.gestionlecons.entite.Qualite;
import com.savoirplus.gestionlecons.entite.StatutLecon;
import com.savoirplus.gestionlecons.entite.VersionVideo;
import com.savoirplus.socle.config.DossierMedias;
import com.savoirplus.socle.erreur.ErreurMetier;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.sql.Timestamp;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class GestionLeconsService {

	private static final Set<String> EXTENSIONS_VIDEO = Set.of("mp4", "webm");
	private static final Set<String> EXTENSIONS_IMAGE = Set.of("jpg", "jpeg", "png", "webp");
	private static final Set<String> EXTENSIONS_FICHIER = Set.of(
			"pdf", "doc", "docx", "ppt", "pptx", "txt", "zip", "png", "jpg", "jpeg"
	);

	private final LeconDepot leconDepot;
	private final EnseignantDepot enseignantDepot;
	private final FichierJointDepot fichierJointDepot;
	private final PartieVideoDepot partieVideoDepot;
	private final VersionVideoDepot versionVideoDepot;
	private final DossierMedias dossierMedias;
	private final JdbcTemplate jdbcTemplate;

	public GestionLeconsService(
			LeconDepot leconDepot,
			EnseignantDepot enseignantDepot,
			FichierJointDepot fichierJointDepot,
			PartieVideoDepot partieVideoDepot,
			VersionVideoDepot versionVideoDepot,
			DossierMedias dossierMedias,
			JdbcTemplate jdbcTemplate
	) {
		this.leconDepot = leconDepot;
		this.enseignantDepot = enseignantDepot;
		this.fichierJointDepot = fichierJointDepot;
		this.partieVideoDepot = partieVideoDepot;
		this.versionVideoDepot = versionVideoDepot;
		this.dossierMedias = dossierMedias;
		this.jdbcTemplate = jdbcTemplate;
	}

	@Transactional(readOnly = true)
	public List<LeconResumeDto> listerLecons(
			StatutLecon statut,
			Long classeId,
			Long matiereId,
			Boolean reserveeAbonnes,
			String recherche
	) {
		List<Lecon> lecons = statut != null
				? leconDepot.findByStatutOrderByDatePublicationDesc(statut)
				: leconDepot.findAll();

		Map<Long, InfoChapitre> infosChapitres = chargerInfosChapitres();
		Map<Long, OffsetDateTime> dernieres = chargerDernieresModifications();
		String terme = recherche != null ? recherche.trim().toLowerCase(Locale.ROOT) : "";

		List<LeconResumeDto> resultat = new ArrayList<>();
		for (Lecon lecon : lecons) {
			InfoChapitre info = infosChapitres.get(lecon.getChapitreId());
			if (classeId != null && (info == null || !classeId.equals(info.classeId()))) {
				continue;
			}
			if (matiereId != null && (info == null || !matiereId.equals(info.matiereId()))) {
				continue;
			}
			if (reserveeAbonnes != null && !Boolean.valueOf(Boolean.TRUE.equals(lecon.getReserveeAbonnes())).equals(reserveeAbonnes)) {
				continue;
			}
			if (!terme.isEmpty() && !correspondRecherche(lecon, info, terme)) {
				continue;
			}
			resultat.add(versResumeDto(lecon, info, dernieres.get(lecon.getId())));
		}

		// Les leçons modifiées le plus récemment en premier, comme sur la maquette.
		resultat.sort((a, b) -> {
			if (a.derniereModification() != null && b.derniereModification() != null) {
				int ordre = b.derniereModification().compareTo(a.derniereModification());
				if (ordre != 0) {
					return ordre;
				}
			}
			return Long.compare(b.id(), a.id());
		});
		return resultat;
	}

	@Transactional(readOnly = true)
	public ReferentielsLeconsDto obtenirReferentiels() {
		List<SystemeItem> systemes = new ArrayList<>();
		List<CycleItem> cycles = new ArrayList<>();
		List<ClasseItem> classes = new ArrayList<>();
		List<MatiereItem> matieres = new ArrayList<>();
		List<ChapitreItem> chapitres = new ArrayList<>();
		List<ClasseMatiereItem> classeMatieres = new ArrayList<>();

		if (jdbcTemplate != null) {
			systemes = jdbcTemplate.query(
					"SELECT id, code, nom FROM systeme_educatif WHERE actif = TRUE ORDER BY id",
					(rs, rowNum) -> new SystemeItem(rs.getLong("id"), rs.getString("code"), rs.getString("nom"))
			);
			cycles = jdbcTemplate.query(
					"SELECT id, nom, systeme_educatif_id FROM cycle WHERE actif = TRUE ORDER BY ordre, id",
					(rs, rowNum) -> new CycleItem(
							rs.getLong("id"),
							rs.getString("nom"),
							rs.getLong("systeme_educatif_id")
					)
			);
			classes = jdbcTemplate.query(
					"SELECT id, nom, serie, cycle_id FROM classe ORDER BY ordre, id",
					(rs, rowNum) -> new ClasseItem(
							rs.getLong("id"),
							rs.getString("nom"),
							rs.getString("serie"),
							libelleClasse(rs.getString("nom"), rs.getString("serie")),
							rs.getLong("cycle_id")
					)
			);
			matieres = jdbcTemplate.query(
					"SELECT id, nom, symbole, couleur FROM matiere ORDER BY nom",
					(rs, rowNum) -> new MatiereItem(
							rs.getLong("id"),
							rs.getString("nom"),
							rs.getString("symbole"),
							rs.getString("couleur")
					)
			);
			classeMatieres = jdbcTemplate.query(
					"SELECT classe_id, matiere_id FROM classe_matiere ORDER BY classe_id, matiere_id",
					(rs, rowNum) -> new ClasseMatiereItem(rs.getLong("classe_id"), rs.getLong("matiere_id"))
			);
			chapitres = jdbcTemplate.query(
					"SELECT id, titre, ordre, classe_id, matiere_id FROM chapitre ORDER BY ordre, id",
					(rs, rowNum) -> new ChapitreItem(
							rs.getLong("id"),
							rs.getString("titre"),
							rs.getInt("ordre"),
							rs.getLong("classe_id"),
							rs.getLong("matiere_id")
					)
			);
		}

		List<EnseignantDto> enseignants = enseignantDepot.findAll().stream()
				.map(e -> new EnseignantDto(e.getId(), e.getNom(), e.getFonction()))
				.toList();

		return new ReferentielsLeconsDto(systemes, cycles, classes, matieres, classeMatieres, chapitres, enseignants);
	}

	/** Confirme que cet id est celui d'un administrateur ; renvoie null sinon. */
	@Transactional(readOnly = true)
	public Long identifierAdmin(Long utilisateurId) {
		if (jdbcTemplate == null || utilisateurId == null) {
			return null;
		}
		List<Long> ids = jdbcTemplate.query(
				"SELECT id FROM utilisateur WHERE id = ? AND role = 'ADMIN'",
				(rs, rowNum) -> rs.getLong("id"),
				utilisateurId
		);
		return ids.isEmpty() ? null : ids.get(0);
	}

	/** « Terminale » + « Série C » donnent « Terminale C » ; « Form 5 » reste « Form 5 ». */
	static String libelleClasse(String nom, String serie) {
		if (serie == null || serie.isBlank()) {
			return nom;
		}
		return nom + " " + serie.trim().replaceFirst("(?i)^s[ée]rie\\s+", "");
	}

	@Transactional(readOnly = true)
	public LeconDetailDto obtenirLecon(Long id) {
		Lecon lecon = trouverLeconOuErreur(id);
		return construireDetailDto(lecon);
	}

	@Transactional
	public LeconDetailDto creerLecon(LeconRequete requete, Long adminId) {
		verifierUniciteOrdreDansChapitre(requete.chapitreId(), requete.ordre(), null);
		verifierPartiesVideo(requete.parties());
		Enseignant enseignant = resoudreEnseignant(requete);

		Lecon lecon = new Lecon();
		appliquerChamps(lecon, requete, enseignant);
		lecon.setFichierVideo("");
		lecon.setMiniature("");
		lecon.setAdminId(adminId != null ? adminId : adminParDefaut());
		lecon.setNombreVues(0);
		if (requete.statut() == StatutLecon.PUBLIEE) {
			lecon.setDatePublication(OffsetDateTime.now());
		}

		Lecon enregistree = leconDepot.save(lecon);
		enregistrerParties(enregistree, requete.parties());
		enregistrerHistorique(enregistree.getId(), enregistree.getAdminId(), "Création de la leçon");
		return construireDetailDto(enregistree);
	}

	@Transactional
	public LeconDetailDto modifierLecon(Long id, LeconRequete requete, Long adminId) {
		Lecon lecon = trouverLeconOuErreur(id);
		verifierUniciteOrdreDansChapitre(requete.chapitreId(), requete.ordre(), id);
		verifierPartiesVideo(requete.parties());
		Enseignant enseignant = resoudreEnseignant(requete);

		StatutLecon ancienStatut = lecon.getStatut();
		appliquerChamps(lecon, requete, enseignant);
		if (requete.statut() == StatutLecon.PUBLIEE && lecon.getDatePublication() == null) {
			lecon.setDatePublication(OffsetDateTime.now());
		} else if (ancienStatut != StatutLecon.PUBLIEE && requete.statut() == StatutLecon.PUBLIEE) {
			lecon.setDatePublication(OffsetDateTime.now());
		}

		Lecon enregistree = leconDepot.save(lecon);
		partieVideoDepot.deleteByLeconId(id);
		enregistrerParties(enregistree, requete.parties());
		enregistrerHistorique(id, adminId != null ? adminId : lecon.getAdminId(), "Modification de la leçon");
		return construireDetailDto(enregistree);
	}

	@Transactional
	public LeconDetailDto changerStatut(Long id, StatutLecon nouveauStatut, Long adminId) {
		Lecon lecon = trouverLeconOuErreur(id);
		lecon.setStatut(nouveauStatut);
		if (nouveauStatut == StatutLecon.PUBLIEE && lecon.getDatePublication() == null) {
			lecon.setDatePublication(OffsetDateTime.now());
		}
		Lecon enregistree = leconDepot.save(lecon);
		enregistrerHistorique(
				id,
				adminId != null ? adminId : lecon.getAdminId(),
				"Changement de statut vers " + nouveauStatut.name()
		);
		return construireDetailDto(enregistree);
	}

	@Transactional
	public void supprimerLecon(Long id) {
		Lecon lecon = trouverLeconOuErreur(id);

		supprimerFichierPhysique(dossierMedias.videos(), lecon.getFichierVideo());
		supprimerFichierPhysique(dossierMedias.miniatures(), lecon.getMiniature());

		for (FichierJoint fichier : fichierJointDepot.findByLeconIdOrderByIdAsc(id)) {
			supprimerFichierPhysique(dossierMedias.fichiers(), fichier.getChemin());
		}
		for (VersionVideo version : versionVideoDepot.findByLeconIdOrderByIdAsc(id)) {
			supprimerFichierPhysique(dossierMedias.videos(), version.getChemin());
		}

		partieVideoDepot.deleteByLeconId(id);
		fichierJointDepot.deleteByLeconId(id);
		versionVideoDepot.deleteByLeconId(id);
		leconDepot.delete(lecon);
	}

	@Transactional
	public LeconDetailDto televerserVideo(Long id, MultipartFile fichier, Qualite qualite, Long adminId) {
		Lecon lecon = trouverLeconOuErreur(id);
		String nomOriginal = validerFichier(fichier, EXTENSIONS_VIDEO, "Format vidéo non supporté (MP4 ou WebM requis).");
		String nomStocke = sauvegarderFichier(dossierMedias.videos(), fichier, nomOriginal);

		Qualite qualiteCible = qualite != null ? qualite : Qualite.Q720P;
		List<VersionVideo> existantes = versionVideoDepot.findByLeconIdOrderByIdAsc(id);
		VersionVideo version = existantes.stream()
				.filter(v -> v.getQualite() == qualiteCible)
				.findFirst()
				.orElseGet(VersionVideo::new);

		if (version.getId() != null && version.getChemin() != null) {
			supprimerFichierPhysique(dossierMedias.videos(), version.getChemin());
		}

		version.setLecon(lecon);
		version.setQualite(qualiteCible);
		version.setChemin(nomStocke);
		version.setTaille(fichier.getSize());
		versionVideoDepot.save(version);

		if (lecon.getFichierVideo() == null || lecon.getFichierVideo().isBlank() || qualiteCible == Qualite.Q720P) {
			if (lecon.getFichierVideo() != null && !lecon.getFichierVideo().isBlank()
					&& !lecon.getFichierVideo().equals(version.getChemin())) {
				supprimerFichierPhysique(dossierMedias.videos(), lecon.getFichierVideo());
			}
			lecon.setFichierVideo(nomStocke);
			leconDepot.save(lecon);
		}

		enregistrerHistorique(
				id,
				adminId != null ? adminId : lecon.getAdminId(),
				"Téléversement de la vidéo (" + qualiteCible.name() + ")"
		);
		return construireDetailDto(lecon);
	}

	@Transactional
	public LeconDetailDto televerserMiniature(Long id, MultipartFile fichier, Long adminId) {
		Lecon lecon = trouverLeconOuErreur(id);
		String nomOriginal = validerFichier(
				fichier,
				EXTENSIONS_IMAGE,
				"Format de miniature non supporté (JPG, PNG ou WebP requis)."
		);
		String nomStocke = sauvegarderFichier(dossierMedias.miniatures(), fichier, nomOriginal);
		supprimerFichierPhysique(dossierMedias.miniatures(), lecon.getMiniature());

		lecon.setMiniature(nomStocke);
		leconDepot.save(lecon);
		enregistrerHistorique(id, adminId != null ? adminId : lecon.getAdminId(), "Mise à jour de la miniature");
		return construireDetailDto(lecon);
	}

	@Transactional
	public FichierJointDto ajouterFichierJoint(Long id, MultipartFile fichier, Long adminId) {
		Lecon lecon = trouverLeconOuErreur(id);
		String nomOriginal = validerFichier(
				fichier,
				EXTENSIONS_FICHIER,
				"Format de fichier joint non autorisé."
		);
		String extension = extraireExtension(nomOriginal).toUpperCase(Locale.ROOT);
		String nomStocke = sauvegarderFichier(dossierMedias.fichiers(), fichier, nomOriginal);

		FichierJoint joint = new FichierJoint();
		joint.setLecon(lecon);
		joint.setNom(nomOriginal);
		joint.setType(extension);
		joint.setTaille(fichier.getSize());
		joint.setChemin(nomStocke);

		FichierJoint sauvegarde = fichierJointDepot.save(joint);
		enregistrerHistorique(
				id,
				adminId != null ? adminId : lecon.getAdminId(),
				"Ajout du fichier joint " + nomOriginal
		);
		return new FichierJointDto(
				sauvegarde.getId(),
				sauvegarde.getNom(),
				sauvegarde.getType(),
				sauvegarde.getTaille(),
				sauvegarde.getChemin()
		);
	}

	@Transactional
	public void supprimerFichierJoint(Long leconId, Long fichierId, Long adminId) {
		Lecon lecon = trouverLeconOuErreur(leconId);
		FichierJoint joint = fichierJointDepot.findById(fichierId)
				.orElseThrow(() -> ErreurMetier.introuvable("Fichier joint introuvable."));
		if (!joint.getLecon().getId().equals(leconId)) {
			throw ErreurMetier.invalide("Ce fichier joint n'appartient pas à cette leçon.");
		}
		supprimerFichierPhysique(dossierMedias.fichiers(), joint.getChemin());
		fichierJointDepot.delete(joint);
		enregistrerHistorique(
				leconId,
				adminId != null ? adminId : lecon.getAdminId(),
				"Suppression du fichier joint " + joint.getNom()
		);
	}

	@Transactional(readOnly = true)
	public Resource chargerRessourceVideo(Long leconId) {
		Lecon lecon = trouverLeconOuErreur(leconId);
		if (lecon.getFichierVideo() == null || lecon.getFichierVideo().isBlank()) {
			throw ErreurMetier.introuvable("Aucune vidéo n'est associée à cette leçon.");
		}
		return chargerRessource(dossierMedias.videos(), lecon.getFichierVideo());
	}

	@Transactional(readOnly = true)
	public FichierTelechargement chargerFichierJoint(Long leconId, Long fichierId) {
		trouverLeconOuErreur(leconId);
		FichierJoint joint = fichierJointDepot.findById(fichierId)
				.orElseThrow(() -> ErreurMetier.introuvable("Fichier joint introuvable."));
		if (!joint.getLecon().getId().equals(leconId)) {
			throw ErreurMetier.invalide("Ce fichier joint n'appartient pas à cette leçon.");
		}
		Resource resource = chargerRessource(dossierMedias.fichiers(), joint.getChemin());
		return new FichierTelechargement(joint.getNom(), resource);
	}

	private Lecon trouverLeconOuErreur(Long id) {
		return leconDepot.findById(id)
				.orElseThrow(() -> ErreurMetier.introuvable("Leçon introuvable."));
	}

	private void verifierUniciteOrdreDansChapitre(Long chapitreId, Integer ordre, Long idExclu) {
		List<Lecon> leconsChapitre = leconDepot.findByChapitreIdOrderByOrdreAsc(chapitreId);
		for (Lecon existante : leconsChapitre) {
			if (existante.getOrdre().equals(ordre) && (idExclu == null || !existante.getId().equals(idExclu))) {
				throw ErreurMetier.conflit("Une leçon occupe déjà l'ordre " + ordre + " dans ce chapitre.");
			}
		}
	}

	private void verifierPartiesVideo(List<PartieVideoRequete> parties) {
		if (parties == null || parties.isEmpty()) {
			return;
		}
		Set<Integer> ordres = new HashSet<>();
		for (PartieVideoRequete partie : parties) {
			if (!ordres.add(partie.ordre())) {
				throw ErreurMetier.invalide("Les chapitres vidéo doivent avoir des ordres distincts.");
			}
		}
	}

	private Enseignant resoudreEnseignant(LeconRequete requete) {
		if (requete.enseignantId() != null) {
			return enseignantDepot.findById(requete.enseignantId())
					.orElseThrow(() -> ErreurMetier.introuvable("Enseignant introuvable."));
		}
		if (requete.enseignantNom() != null && !requete.enseignantNom().isBlank()) {
			String nomSaisi = requete.enseignantNom().trim();
			Optional<Enseignant> existant = enseignantDepot.findFirstByNomIgnoreCase(nomSaisi);
			if (existant.isPresent()) {
				return existant.get();
			}
			Enseignant nouveau = new Enseignant();
			nouveau.setNom(nomSaisi);
			String fonction = requete.enseignantFonction();
			nouveau.setFonction(fonction != null && !fonction.isBlank() ? fonction.trim() : "Enseignant");
			return enseignantDepot.save(nouveau);
		}
		throw ErreurMetier.invalide("Veuillez sélectionner ou saisir un enseignant.");
	}

	private void appliquerChamps(Lecon lecon, LeconRequete requete, Enseignant enseignant) {
		lecon.setTitre(requete.titre().trim());
		lecon.setDescription(requete.description() != null ? requete.description().trim() : "");
		lecon.setDuree(requete.duree());
		lecon.setOrdre(requete.ordre());
		lecon.setMotsCles(nettoyerTableau(requete.motsCles()));
		lecon.setObjectifs(nettoyerTableau(requete.objectifs()));
		lecon.setStatut(requete.statut());
		lecon.setReserveeAbonnes(Boolean.TRUE.equals(requete.reserveeAbonnes()));
		lecon.setChapitreId(requete.chapitreId());
		lecon.setEnseignant(enseignant);
	}

	private String[] nettoyerTableau(List<String> valeurs) {
		if (valeurs == null) {
			return new String[0];
		}
		List<String> resultat = new ArrayList<>();
		for (String v : valeurs) {
			if (v != null && !v.isBlank()) {
				resultat.add(v.trim());
			}
		}
		return resultat.toArray(String[]::new);
	}

	private void enregistrerParties(Lecon lecon, List<PartieVideoRequete> parties) {
		if (parties == null || parties.isEmpty()) {
			return;
		}
		for (PartieVideoRequete req : parties) {
			PartieVideo partie = new PartieVideo();
			partie.setLecon(lecon);
			partie.setOrdre(req.ordre());
			partie.setTitre(req.titre().trim());
			partie.setInstant(req.instant());
			partieVideoDepot.save(partie);
		}
	}

	private LeconDetailDto construireDetailDto(Lecon lecon) {
		InfoChapitre info = chargerInfosChapitres().get(lecon.getChapitreId());
		Enseignant enseignant = lecon.getEnseignant();
		EnseignantDto enseignantDto = enseignant != null
				? new EnseignantDto(enseignant.getId(), enseignant.getNom(), enseignant.getFonction())
				: null;

		List<FichierJointDto> fichiers = fichierJointDepot.findByLeconIdOrderByIdAsc(lecon.getId()).stream()
				.map(f -> new FichierJointDto(f.getId(), f.getNom(), f.getType(), f.getTaille(), f.getChemin()))
				.toList();

		List<PartieVideoDto> parties = partieVideoDepot.findByLeconIdOrderByOrdreAsc(lecon.getId()).stream()
				.map(p -> new PartieVideoDto(p.getId(), p.getOrdre(), p.getTitre(), p.getInstant()))
				.toList();

		List<VersionVideoDto> versions = versionVideoDepot.findByLeconIdOrderByIdAsc(lecon.getId()).stream()
				.map(v -> new VersionVideoDto(v.getId(), v.getQualite(), v.getChemin(), v.getTaille()))
				.toList();

		List<HistoriqueModificationDto> historique = chargerHistorique(lecon.getId());
		OffsetDateTime derniereModification = lecon.getDateCreation();
		if (!historique.isEmpty() && historique.get(0).date() != null) {
			derniereModification = plusRecente(derniereModification, historique.get(0).date());
		}

		return new LeconDetailDto(
				lecon.getId(),
				lecon.getTitre(),
				lecon.getDescription(),
				lecon.getFichierVideo(),
				lecon.getMiniature(),
				lecon.getDuree(),
				lecon.getOrdre(),
				lecon.getMotsCles() != null ? Arrays.asList(lecon.getMotsCles()) : List.of(),
				lecon.getObjectifs() != null ? Arrays.asList(lecon.getObjectifs()) : List.of(),
				lecon.getStatut(),
				Boolean.TRUE.equals(lecon.getReserveeAbonnes()),
				lecon.getDateCreation(),
				lecon.getDatePublication(),
				derniereModification,
				lecon.getNombreVues(),
				lecon.getChapitreId(),
				info != null ? info.chapitreTitre() : null,
				info != null ? info.chapitreOrdre() : null,
				info != null ? info.matiereId() : null,
				info != null ? info.matiereNom() : null,
				info != null ? info.matiereSymbole() : null,
				info != null ? info.matiereCouleur() : null,
				info != null ? info.classeId() : null,
				info != null ? info.classeNom() : null,
				info != null ? info.cycleId() : null,
				info != null ? info.cycleNom() : null,
				info != null ? info.systemeId() : null,
				info != null ? info.systemeNom() : null,
				lecon.getAdminId(),
				enseignantDto,
				fichiers,
				parties,
				versions,
				historique
		);
	}

	private LeconResumeDto versResumeDto(Lecon lecon, InfoChapitre info, OffsetDateTime derniereHistorique) {
		return new LeconResumeDto(
				lecon.getId(),
				lecon.getTitre(),
				lecon.getDescription(),
				lecon.getMiniature(),
				lecon.getDuree(),
				lecon.getOrdre(),
				lecon.getStatut(),
				Boolean.TRUE.equals(lecon.getReserveeAbonnes()),
				lecon.getDateCreation(),
				lecon.getDatePublication(),
				plusRecente(lecon.getDateCreation(), derniereHistorique),
				lecon.getNombreVues(),
				lecon.getChapitreId(),
				info != null ? info.chapitreTitre() : null,
				info != null ? info.chapitreOrdre() : null,
				info != null ? info.matiereId() : null,
				info != null ? info.matiereNom() : null,
				info != null ? info.matiereSymbole() : null,
				info != null ? info.matiereCouleur() : null,
				info != null ? info.classeId() : null,
				info != null ? info.classeNom() : null,
				lecon.getEnseignant() != null ? lecon.getEnseignant().getNom() : null
		);
	}

	private static OffsetDateTime plusRecente(OffsetDateTime a, OffsetDateTime b) {
		if (a == null) {
			return b;
		}
		if (b == null) {
			return a;
		}
		return b.isAfter(a) ? b : a;
	}

	private boolean correspondRecherche(Lecon lecon, InfoChapitre info, String terme) {
		if (lecon.getTitre() != null && lecon.getTitre().toLowerCase(Locale.ROOT).contains(terme)) {
			return true;
		}
		if (lecon.getDescription() != null && lecon.getDescription().toLowerCase(Locale.ROOT).contains(terme)) {
			return true;
		}
		if (lecon.getEnseignant() != null && lecon.getEnseignant().getNom() != null
				&& lecon.getEnseignant().getNom().toLowerCase(Locale.ROOT).contains(terme)) {
			return true;
		}
		if (info != null) {
			if (info.chapitreTitre() != null && info.chapitreTitre().toLowerCase(Locale.ROOT).contains(terme)) {
				return true;
			}
			if (info.matiereNom() != null && info.matiereNom().toLowerCase(Locale.ROOT).contains(terme)) {
				return true;
			}
			if (info.classeNom() != null && info.classeNom().toLowerCase(Locale.ROOT).contains(terme)) {
				return true;
			}
		}
		return false;
	}

	private Map<Long, InfoChapitre> chargerInfosChapitres() {
		Map<Long, InfoChapitre> map = new HashMap<>();
		if (jdbcTemplate == null) {
			return map;
		}
		String sql = """
				SELECT c.id AS chapitre_id, c.titre AS chapitre_titre, c.ordre AS chapitre_ordre,
				       m.id AS matiere_id, m.nom AS matiere_nom,
				       m.symbole AS matiere_symbole, m.couleur AS matiere_couleur,
				       cl.id AS classe_id, cl.nom AS classe_nom, cl.serie AS classe_serie,
				       cy.id AS cycle_id, cy.nom AS cycle_nom,
				       se.id AS systeme_id, se.nom AS systeme_nom
				FROM chapitre c
				JOIN matiere m ON m.id = c.matiere_id
				JOIN classe cl ON cl.id = c.classe_id
				JOIN cycle cy ON cy.id = cl.cycle_id
				JOIN systeme_educatif se ON se.id = cy.systeme_educatif_id
				""";
		jdbcTemplate.query(sql, rs -> {
			long id = rs.getLong("chapitre_id");
			map.put(id, new InfoChapitre(
					id,
					rs.getString("chapitre_titre"),
					rs.getInt("chapitre_ordre"),
					rs.getLong("matiere_id"),
					rs.getString("matiere_nom"),
					rs.getString("matiere_symbole"),
					rs.getString("matiere_couleur"),
					rs.getLong("classe_id"),
					libelleClasse(rs.getString("classe_nom"), rs.getString("classe_serie")),
					rs.getLong("cycle_id"),
					rs.getString("cycle_nom"),
					rs.getLong("systeme_id"),
					rs.getString("systeme_nom")
			));
		});
		return map;
	}

	/** Date de la dernière entrée d'historique de chaque leçon. */
	private Map<Long, OffsetDateTime> chargerDernieresModifications() {
		Map<Long, OffsetDateTime> map = new HashMap<>();
		if (jdbcTemplate == null) {
			return map;
		}
		jdbcTemplate.query(
				"SELECT lecon_id, MAX(date_modification) AS derniere FROM historique_modification GROUP BY lecon_id",
				rs -> {
					map.put(rs.getLong("lecon_id"), rs.getObject("derniere", OffsetDateTime.class));
				}
		);
		return map;
	}

	/** Premier administrateur de la base, utilisé si aucune connexion n'identifie l'auteur. */
	private Long adminParDefaut() {
		if (jdbcTemplate != null) {
			List<Long> ids = jdbcTemplate.query(
					"SELECT id FROM utilisateur WHERE role = 'ADMIN' ORDER BY id LIMIT 1",
					(rs, rowNum) -> rs.getLong("id")
			);
			if (!ids.isEmpty()) {
				return ids.get(0);
			}
		}
		throw ErreurMetier.invalide("Aucun administrateur n'est enregistré pour créer cette leçon.");
	}

	private List<HistoriqueModificationDto> chargerHistorique(Long leconId) {
		if (jdbcTemplate == null) {
			return List.of();
		}
		String sql = """
				SELECT h.id, h.date_modification, h.description,
				       COALESCE(NULLIF(TRIM(COALESCE(u.prenom, '') || ' ' || COALESCE(u.nom, '')), ''), 'Administrateur') AS admin_nom
				FROM historique_modification h
				LEFT JOIN utilisateur u ON u.id = h.admin_id
				WHERE h.lecon_id = ?
				ORDER BY h.date_modification DESC, h.id DESC
				""";
		return jdbcTemplate.query(sql, (rs, rowNum) -> {
			Timestamp ts = rs.getTimestamp("date_modification");
			OffsetDateTime date = ts != null ? ts.toInstant().atOffset(ZoneOffset.UTC) : null;
			return new HistoriqueModificationDto(
					rs.getLong("id"),
					date,
					rs.getString("description"),
					rs.getString("admin_nom")
			);
		}, leconId);
	}

	private void enregistrerHistorique(Long leconId, Long adminId, String description) {
		if (jdbcTemplate == null || leconId == null || adminId == null) {
			return;
		}
		jdbcTemplate.update(
				"INSERT INTO historique_modification (lecon_id, admin_id, description) VALUES (?, ?, ?)",
				leconId,
				adminId,
				description
		);
	}

	private String validerFichier(MultipartFile fichier, Set<String> extensionsAutorisees, String messageErreur) {
		if (fichier == null || fichier.isEmpty()) {
			throw ErreurMetier.invalide("Le fichier envoyé est vide.");
		}
		String nomOriginal = fichier.getOriginalFilename();
		if (nomOriginal == null || nomOriginal.isBlank()) {
			throw ErreurMetier.invalide("Le nom du fichier est manquant.");
		}
		String extension = extraireExtension(nomOriginal).toLowerCase(Locale.ROOT);
		if (!extensionsAutorisees.contains(extension)) {
			throw ErreurMetier.invalide(messageErreur);
		}
		return Path.of(nomOriginal).getFileName().toString();
	}

	private String extraireExtension(String nomFichier) {
		int index = nomFichier.lastIndexOf('.');
		if (index < 0 || index == nomFichier.length() - 1) {
			return "";
		}
		return nomFichier.substring(index + 1);
	}

	private String sauvegarderFichier(Path dossier, MultipartFile fichier, String nomOriginal) {
		try {
			Files.createDirectories(dossier);
			String nomNettoye = nomOriginal.replaceAll("[^a-zA-Z0-9._-]", "_");
			String nomUnique = UUID.randomUUID() + "_" + nomNettoye;
			Path destination = dossierMedias.fichier(dossier, nomUnique);
			Files.copy(fichier.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);
			return nomUnique;
		} catch (IOException e) {
			throw new IllegalStateException("Impossible d'enregistrer le fichier média.", e);
		}
	}

	private void supprimerFichierPhysique(Path dossier, String nomFichier) {
		if (nomFichier == null || nomFichier.isBlank()) {
			return;
		}
		try {
			Files.deleteIfExists(dossierMedias.fichier(dossier, nomFichier));
		} catch (IOException | IllegalArgumentException ignored) {
			// On ne bloque pas la suppression logique si le fichier physique n'existe plus,
			// ni si le chemin vient des données de démonstration (« videos/… », hors du dossier).
		}
	}

	private Resource chargerRessource(Path dossier, String nomFichier) {
		try {
			Path chemin = dossierMedias.fichier(dossier, nomFichier);
			Resource resource = new UrlResource(chemin.toUri());
			if (!resource.exists() || !resource.isReadable()) {
				throw ErreurMetier.introuvable("Fichier introuvable sur le serveur.");
			}
			return resource;
		} catch (IOException | IllegalArgumentException e) {
			throw ErreurMetier.introuvable("Fichier introuvable sur le serveur.");
		}
	}

	private record InfoChapitre(
			Long chapitreId,
			String chapitreTitre,
			Integer chapitreOrdre,
			Long matiereId,
			String matiereNom,
			String matiereSymbole,
			String matiereCouleur,
			Long classeId,
			String classeNom,
			Long cycleId,
			String cycleNom,
			Long systemeId,
			String systemeNom
	) {
	}

	public record FichierTelechargement(String nomOriginal, Resource resource) {
	}
}
