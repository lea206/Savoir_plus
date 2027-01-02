package com.savoirplus.catalogue.service;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.catalogue.dto.CatalogueDtos.ChapitreItem;
import com.savoirplus.catalogue.dto.CatalogueDtos.ChapitresReponse;
import com.savoirplus.catalogue.dto.CatalogueDtos.ClassesSystemeReponse;
import com.savoirplus.catalogue.dto.CatalogueDtos.ClasseInfo;
import com.savoirplus.catalogue.dto.CatalogueDtos.CycleItem;
import com.savoirplus.catalogue.dto.CatalogueDtos.ExplorationReponse;
import com.savoirplus.catalogue.dto.CatalogueDtos.LeconCarte;
import com.savoirplus.catalogue.dto.CatalogueDtos.LeconsChapitreReponse;
import com.savoirplus.catalogue.dto.CatalogueDtos.MatiereClasse;
import com.savoirplus.catalogue.dto.CatalogueDtos.MatiereInfo;
import com.savoirplus.catalogue.dto.CatalogueDtos.MatiereResume;
import com.savoirplus.catalogue.dto.CatalogueDtos.MatieresClasseReponse;
import com.savoirplus.catalogue.dto.CatalogueDtos.SystemeItem;
import com.savoirplus.lecture.service.LectureService;
import com.savoirplus.socle.erreur.ErreurMetier;

/**
 * Module catalogue (Fonkeu) : règles de lecture, écrans 07 à 12.
 * <br>- Aucune entité Java propre au catalogue.
 * <br>- Comme AccueilService (Kenne), les niveaux et les leçons sont lus en SQL direct avec JdbcClient :
 *   le service de Fokou (TaxonomieService) est encore vide, et cela évite de dépendre de ses entités.
 * <br>- Seules les leçons PUBLIEE dans des chapitres PUBLIE, des classes de cycles actifs
 *   et des systèmes actifs sont montrées (RG-6).
 * <br>- La progression d'un chapitre est demandée au service de Mvesso-André (LectureService).
 */
@Service
public class CatalogueService {

	private static final int MATIERES_POPULAIRES = 4;
	private static final int LECONS_PLUS_VUES = 8;

	/** Règle de visibilité identique à AccueilService.LECONS_VISIBLES, avec l'avancement de l'élève. */
	private static final String LECONS_VISIBLES = """
			FROM lecon l
			JOIN chapitre ch ON ch.id = l.chapitre_id AND ch.statut = 'PUBLIE' AND l.statut = 'PUBLIEE'
			JOIN matiere m ON m.id = ch.matiere_id
			JOIN classe c ON c.id = ch.classe_id
			JOIN cycle cy ON cy.id = c.cycle_id AND cy.actif
			JOIN systeme_educatif s ON s.id = cy.systeme_educatif_id AND s.actif
			LEFT JOIN enseignant e ON e.id = l.enseignant_id
			LEFT JOIN progression p ON p.lecon_id = l.id AND p.utilisateur_id = :eleve
			""";

	private static final String COLONNES_LECON = """
			SELECT l.id, l.titre, ch.titre AS chapitre, m.nom AS matiere, m.symbole, m.couleur,
			       e.nom AS enseignant, l.duree, l.ordre, l.nombre_vues, l.date_publication,
			       l.reservee_abonnes, l.miniature,
			       CASE WHEN p.lecon_id IS NULL THEN NULL
			            WHEN p.terminee THEN 100
			            WHEN l.duree > 0 THEN LEAST(100, FLOOR(100.0 * p.derniere_position / l.duree)::int)
			            ELSE 0 END AS progression
			""";

	/**
	 * Classes situées dans un cycle actif et un système actif.
	 * nombre_lecons compte uniquement les leçons publiées des chapitres publiés de la classe.
	 */
	private static final String CLASSES_ACTIVES = """
			SELECT c.id, c.nom AS nom_classe, c.serie,
			       CONCAT_WS(' ', c.nom, REPLACE(c.serie, 'Série ', '')) AS nom_affiche,
			       cy.id AS cycle_id, cy.nom AS cycle_nom,
			       s.id AS systeme_id, s.nom AS systeme_nom, s.code AS systeme_code,
			       (SELECT COUNT(*) FROM classe_matiere cm WHERE cm.classe_id = c.id) AS nombre_matieres,
			       COALESCE(st.nombre_lecons, 0) AS nombre_lecons
			FROM classe c
			JOIN cycle cy ON cy.id = c.cycle_id AND cy.actif
			JOIN systeme_educatif s ON s.id = cy.systeme_educatif_id AND s.actif
			LEFT JOIN (
			    SELECT ch.classe_id, COUNT(l.id) AS nombre_lecons
			    FROM chapitre ch
			    LEFT JOIN lecon l ON l.chapitre_id = ch.id AND l.statut = 'PUBLIEE'
			    WHERE ch.statut = 'PUBLIE'
			    GROUP BY ch.classe_id
			) st ON st.classe_id = c.id
			""";

	private static final String SYSTEMES_ACTIFS = """
			SELECT s.id, s.code, s.nom, s.langue,
			       (SELECT COUNT(*) FROM cycle cy WHERE cy.systeme_educatif_id = s.id AND cy.actif) AS nombre_cycles,
			       (SELECT COUNT(*) FROM classe c JOIN cycle cy ON cy.id = c.cycle_id
			         WHERE cy.systeme_educatif_id = s.id AND cy.actif) AS nombre_classes,
			       COALESCE(st.nombre_lecons, 0) AS nombre_lecons
			FROM systeme_educatif s
			LEFT JOIN (
			    SELECT cy.systeme_educatif_id AS systeme_id, COUNT(l.id) AS nombre_lecons
			    FROM lecon l
			    JOIN chapitre ch ON ch.id = l.chapitre_id AND ch.statut = 'PUBLIE'
			    JOIN classe c ON c.id = ch.classe_id
			    JOIN cycle cy ON cy.id = c.cycle_id AND cy.actif
			    WHERE l.statut = 'PUBLIEE'
			    GROUP BY cy.systeme_educatif_id
			) st ON st.systeme_id = s.id
			WHERE s.actif
			""";

	private static final String MATIERES_DE_CLASSE_SQL = """
			SELECT m.id, m.nom, m.symbole, m.couleur,
			       COALESCE(cpt.nombre_chapitres, 0) AS nombre_chapitres,
			       COALESCE(cpt.nombre_lecons, 0) AS nombre_lecons
			FROM classe_matiere cm
			JOIN matiere m ON m.id = cm.matiere_id
			LEFT JOIN (
			    SELECT ch.matiere_id,
			           COUNT(DISTINCT ch.id) AS nombre_chapitres,
			           COUNT(l.id) AS nombre_lecons
			    FROM chapitre ch
			    LEFT JOIN lecon l ON l.chapitre_id = ch.id AND l.statut = 'PUBLIEE'
			    WHERE ch.classe_id = :classe AND ch.statut = 'PUBLIE'
			    GROUP BY ch.matiere_id
			) cpt ON cpt.matiere_id = m.id
			""";

	private final JdbcClient jdbc;
	private final LectureService lectureService;

	public CatalogueService(JdbcClient jdbc, LectureService lectureService) {
		this.jdbc = jdbc;
		this.lectureService = lectureService;
	}

	/** Classe et système d'un élève actif ; null si personne n'est connecté (ou si ce n'est pas un élève). */
	record ProfilEleve(long classeId, long systemeId) {
	}

	// ---------------------------------------------------------------------
	// Écran 07 : Exploration
	// ---------------------------------------------------------------------

	@Transactional(readOnly = true)
	public ExplorationReponse exploration(Long utilisateurId) {
		ProfilEleve profil = profilEleve(utilisateurId);
		long classeEleve = profil != null ? profil.classeId() : -1L;

		// La carte « Ma classe » n'apparaît que si la classe de l'élève est dans un cycle et un système actifs.
		ClasseInfo maClasse = classeEleve > 0 ? chercherClasse(classeEleve, classeEleve) : null;

		List<MatiereClasse> populaires;
		if (maClasse != null) {
			populaires = listerMatieresDeClasse(maClasse.id(), utilisateurId).stream()
					.filter(m -> m.nombreLecons() > 0)
					.sorted(Comparator.comparing(MatiereClasse::nombreLecons).reversed()
							.thenComparing(MatiereClasse::nom))
					.limit(MATIERES_POPULAIRES)
					.toList();
		} else {
			// Visiteur sans classe : les matières qui ont le plus de leçons publiées dans tout le catalogue.
			populaires = jdbc.sql("""
					SELECT m.id, m.nom, m.symbole, m.couleur,
					       COUNT(DISTINCT ch.id) AS nombre_chapitres,
					       COUNT(l.id) AS nombre_lecons
					FROM matiere m
					JOIN chapitre ch ON ch.matiere_id = m.id AND ch.statut = 'PUBLIE'
					JOIN classe c ON c.id = ch.classe_id
					JOIN cycle cy ON cy.id = c.cycle_id AND cy.actif
					JOIN systeme_educatif s ON s.id = cy.systeme_educatif_id AND s.actif
					JOIN lecon l ON l.chapitre_id = ch.id AND l.statut = 'PUBLIEE'
					GROUP BY m.id
					ORDER BY COUNT(l.id) DESC, m.nom
					LIMIT :limite
					""")
					.param("limite", MATIERES_POPULAIRES)
					.query((ligne, numero) -> new MatiereClasse(
							ligne.getLong("id"), ligne.getString("nom"), ligne.getString("symbole"), ligne.getString("couleur"),
							ligne.getInt("nombre_chapitres"), ligne.getInt("nombre_lecons"), 0))
					.list();
		}

		List<LeconCarte> plusVues = jdbc.sql(
				COLONNES_LECON + LECONS_VISIBLES + " ORDER BY l.nombre_vues DESC, l.id ASC LIMIT :limite")
				.param("eleve", paramEleve(utilisateurId))
				.param("limite", LECONS_PLUS_VUES)
				.query(CatalogueService::lireLecon)
				.list();

		return new ExplorationReponse(utilisateurId != null, maClasse, populaires, plusVues);
	}

	// ---------------------------------------------------------------------
	// Écran 08 : Systèmes éducatifs (public) et listes publiques pour l'inscription
	// ---------------------------------------------------------------------

	@Transactional(readOnly = true)
	public List<SystemeItem> systemes(Long utilisateurId) {
		ProfilEleve profil = profilEleve(utilisateurId);
		long systemeEleve = profil != null ? profil.systemeId() : -1L;
		return jdbc.sql(SYSTEMES_ACTIFS + " ORDER BY s.id")
				.query((ligne, numero) -> lireSysteme(ligne, systemeEleve))
				.list();
	}

	@Transactional(readOnly = true)
	public List<CycleItem> cyclesDuSysteme(long systemeId) {
		exigerSystemeActif(systemeId, -1L);
		return lireCyclesActifs(systemeId);
	}

	/** Classes actives d'un cycle actif rattaché à un système actif (liste publique pour l'inscription). */
	@Transactional(readOnly = true)
	public List<ClasseInfo> classesDuCycle(long cycleId) {
		exigerCycleActif(cycleId);
		return jdbc.sql(CLASSES_ACTIVES + """
				 WHERE cy.id = :cycle
				 ORDER BY c.ordre, c.serie NULLS FIRST, c.id
				""")
				.param("cycle", cycleId)
				.query((ligne, numero) -> lireClasse(ligne, -1L))
				.list();
	}

	@Transactional(readOnly = true)
	public ClassesSystemeReponse classesDuSysteme(long systemeId, Long utilisateurId) {
		ProfilEleve profil = profilEleve(utilisateurId);
		long classeEleve = profil != null ? profil.classeId() : -1L;
		long systemeEleve = profil != null ? profil.systemeId() : -1L;
		SystemeItem systeme = exigerSystemeActif(systemeId, systemeEleve);
		List<CycleItem> cycles = lireCyclesActifs(systemeId);
		List<ClasseInfo> classes = jdbc.sql(CLASSES_ACTIVES + """
				 WHERE cy.systeme_educatif_id = :systeme
				 ORDER BY cy.ordre, c.ordre, c.id
				""")
				.param("systeme", systemeId)
				.query((ligne, numero) -> lireClasse(ligne, classeEleve))
				.list();
		return new ClassesSystemeReponse(systeme, cycles, classes);
	}

	/** Toutes les classes des cycles et systèmes actifs : liste publique pour le formulaire d'inscription. */
	@Transactional(readOnly = true)
	public List<ClasseInfo> toutesLesClasses() {
		return jdbc.sql(CLASSES_ACTIVES + " ORDER BY s.id, cy.ordre, c.ordre, c.serie NULLS FIRST, c.id")
				.query((ligne, numero) -> lireClasse(ligne, -1L))
				.list();
	}

	// ---------------------------------------------------------------------
	// Écran 10 : Matières d'une classe
	// ---------------------------------------------------------------------

	@Transactional(readOnly = true)
	public MatieresClasseReponse matieresDeClasse(long classeId, Long utilisateurId) {
		ProfilEleve profil = profilEleve(utilisateurId);
		ClasseInfo classe = exigerClasseActive(classeId, profil != null ? profil.classeId() : -1L);
		List<MatiereClasse> matieres = listerMatieresDeClasse(classeId, utilisateurId);
		long nombreLecons = matieres.stream().mapToLong(MatiereClasse::nombreLecons).sum();
		return new MatieresClasseReponse(classe, utilisateurId != null, nombreLecons, matieres);
	}

	// ---------------------------------------------------------------------
	// Écran 11 : Chapitres publiés d'une matière dans une classe
	// ---------------------------------------------------------------------

	@Transactional(readOnly = true)
	public ChapitresReponse chapitresDeMatiere(long matiereId, Long classeParam, Long utilisateurId) {
		MatiereInfo matiere = jdbc.sql("SELECT id, nom, symbole, couleur FROM matiere WHERE id = :matiere")
				.param("matiere", matiereId)
				.query((ligne, numero) -> new MatiereInfo(
						ligne.getLong("id"), ligne.getString("nom"),
						ligne.getString("symbole"), ligne.getString("couleur")))
				.optional()
				.orElseThrow(() -> ErreurMetier.introuvable("Matière introuvable."));

		ProfilEleve profil = profilEleve(utilisateurId);
		long classeEleve = profil != null ? profil.classeId() : -1L;

		// Un chapitre appartient à un couple (classe, matière) : il faut donc connaître la classe visée.
		ClasseInfo classe = resoudreClassePourMatiere(matiereId, classeParam, classeEleve);

		List<ChapitreItem> chapitres = jdbc.sql("""
				SELECT ch.id, ch.titre, ch.ordre, COUNT(l.id) AS nombre_lecons
				FROM chapitre ch
				LEFT JOIN lecon l ON l.chapitre_id = ch.id AND l.statut = 'PUBLIEE'
				WHERE ch.classe_id = :classe AND ch.matiere_id = :matiere AND ch.statut = 'PUBLIE'
				GROUP BY ch.id, ch.titre, ch.ordre
				ORDER BY ch.ordre, ch.id
				""")
				.param("classe", classe.id())
				.param("matiere", matiereId)
				.query((ligne, numero) -> {
					long chapitreId = ligne.getLong("id");
					int total = ligne.getInt("nombre_lecons");
					return construireChapitre(chapitreId, ligne.getString("titre"), ligne.getInt("ordre"), total, utilisateurId);
				})
				.list();

		long totalLecons = chapitres.stream().mapToLong(ChapitreItem::nombreLecons).sum();
		long totalTerminees = chapitres.stream().mapToLong(ChapitreItem::terminees).sum();
		int progression = totalLecons > 0 ? (int) Math.round(100.0 * totalTerminees / totalLecons) : 0;
		return new ChapitresReponse(matiere, classe, utilisateurId != null, totalLecons, progression, chapitres);
	}

	// ---------------------------------------------------------------------
	// Écran 12 : Leçons publiées d'un chapitre
	// ---------------------------------------------------------------------

	@Transactional(readOnly = true)
	public LeconsChapitreReponse leconsDuChapitre(long chapitreId, Long utilisateurId) {
		// Le chapitre doit être publié et appartenir à un cycle et un système actifs, sinon 404.
		record ContexteChapitre(long classeId, String titre, int ordre, MatiereInfo matiere) {
		}
		ContexteChapitre contexte = jdbc.sql("""
				SELECT ch.classe_id, ch.titre, ch.ordre,
				       m.id AS matiere_id, m.nom AS matiere_nom, m.symbole AS matiere_symbole, m.couleur AS matiere_couleur
				FROM chapitre ch
				JOIN matiere m ON m.id = ch.matiere_id
				JOIN classe c ON c.id = ch.classe_id
				JOIN cycle cy ON cy.id = c.cycle_id AND cy.actif
				JOIN systeme_educatif s ON s.id = cy.systeme_educatif_id AND s.actif
				WHERE ch.id = :chapitre AND ch.statut = 'PUBLIE'
				""")
				.param("chapitre", chapitreId)
				.query((ligne, numero) -> new ContexteChapitre(
						ligne.getLong("classe_id"),
						ligne.getString("titre"),
						ligne.getInt("ordre"),
						new MatiereInfo(ligne.getLong("matiere_id"), ligne.getString("matiere_nom"),
								ligne.getString("matiere_symbole"), ligne.getString("matiere_couleur"))))
				.optional()
				.orElseThrow(() -> ErreurMetier.introuvable("Chapitre introuvable ou non publié."));

		ProfilEleve profil = profilEleve(utilisateurId);
		ClasseInfo classe = exigerClasseActive(contexte.classeId(), profil != null ? profil.classeId() : -1L);

		List<LeconCarte> lecons = jdbc.sql(COLONNES_LECON + LECONS_VISIBLES
				+ " WHERE ch.id = :chapitre ORDER BY l.ordre, l.id")
				.param("eleve", paramEleve(utilisateurId))
				.param("chapitre", chapitreId)
				.query(CatalogueService::lireLecon)
				.list();

		int gratuites = (int) lecons.stream().filter(l -> !l.reserveeAbonnes()).count();
		int abonnes = lecons.size() - gratuites;
		long dureeTotale = lecons.stream().mapToLong(LeconCarte::duree).sum();
		Long premiereLeconId = lecons.isEmpty() ? null : lecons.get(0).id();

		return new LeconsChapitreReponse(
				contexte.matiere(), classe, chapitreId, contexte.titre(), contexte.ordre(),
				lecons.size(), gratuites, abonnes, dureeTotale, premiereLeconId, lecons);
	}

	// ---------------------------------------------------------------------
	// Méthodes privées de lecture et de construction
	// ---------------------------------------------------------------------

	private ProfilEleve profilEleve(Long utilisateurId) {
		if (utilisateurId == null) {
			return null;
		}
		return jdbc.sql("""
				SELECT c.id AS classe_id, cy.systeme_educatif_id AS systeme_id
				FROM utilisateur u
				JOIN classe c ON c.id = u.classe_id
				JOIN cycle cy ON cy.id = c.cycle_id
				WHERE u.id = :utilisateur AND u.role = 'ELEVE' AND u.actif
				""")
				.param("utilisateur", utilisateurId)
				.query((ligne, numero) -> new ProfilEleve(ligne.getLong("classe_id"), ligne.getLong("systeme_id")))
				.optional()
				.orElse(null);
	}

	/** En SQL, utiliser -1 (id jamais attribué par BIGSERIAL) plutôt que NULL simplifie les comparaisons. */
	private static long paramEleve(Long utilisateurId) {
		return utilisateurId != null ? utilisateurId : -1L;
	}

	private SystemeItem exigerSystemeActif(long systemeId, long systemeEleve) {
		return jdbc.sql(SYSTEMES_ACTIFS + " AND s.id = :systeme")
				.param("systeme", systemeId)
				.query((ligne, numero) -> lireSysteme(ligne, systemeEleve))
				.optional()
				.orElseThrow(() -> ErreurMetier.introuvable("Système éducatif introuvable."));
	}

	private void exigerCycleActif(long cycleId) {
		Long trouve = jdbc.sql("""
				SELECT cy.id
				FROM cycle cy
				JOIN systeme_educatif s ON s.id = cy.systeme_educatif_id AND s.actif
				WHERE cy.id = :cycle AND cy.actif
				""")
				.param("cycle", cycleId)
				.query(Long.class)
				.optional()
				.orElse(null);
		if (trouve == null) {
			throw ErreurMetier.introuvable("Cycle introuvable.");
		}
	}

	private List<CycleItem> lireCyclesActifs(long systemeId) {
		return jdbc.sql("""
				SELECT cy.id, cy.nom, cy.ordre, cy.systeme_educatif_id,
				       (SELECT COUNT(*) FROM classe c WHERE c.cycle_id = cy.id) AS nombre_classes,
				       COALESCE(st.nombre_lecons, 0) AS nombre_lecons
				FROM cycle cy
				LEFT JOIN (
				    SELECT c.cycle_id, COUNT(l.id) AS nombre_lecons
				    FROM lecon l
				    JOIN chapitre ch ON ch.id = l.chapitre_id AND ch.statut = 'PUBLIE' AND l.statut = 'PUBLIEE'
				    JOIN classe c ON c.id = ch.classe_id
				    GROUP BY c.cycle_id
				) st ON st.cycle_id = cy.id
				WHERE cy.systeme_educatif_id = :systeme AND cy.actif
				ORDER BY cy.ordre, cy.id
				""")
				.param("systeme", systemeId)
				.query((ligne, numero) -> new CycleItem(
						ligne.getLong("id"), ligne.getString("nom"), ligne.getInt("ordre"),
						ligne.getLong("systeme_educatif_id"), ligne.getInt("nombre_classes"),
						ligne.getLong("nombre_lecons")))
				.list();
	}

	private ClasseInfo chercherClasse(long classeId, long classeEleve) {
		return jdbc.sql(CLASSES_ACTIVES + " WHERE c.id = :classe")
				.param("classe", classeId)
				.query((ligne, numero) -> lireClasse(ligne, classeEleve))
				.optional()
				.orElse(null);
	}

	private ClasseInfo exigerClasseActive(long classeId, long classeEleve) {
		ClasseInfo classe = chercherClasse(classeId, classeEleve);
		if (classe == null) {
			throw ErreurMetier.introuvable("Classe introuvable.");
		}
		return classe;
	}

	private ClasseInfo resoudreClassePourMatiere(long matiereId, Long classeParam, long classeEleve) {
		if (classeParam != null) {
			ClasseInfo classe = exigerClasseActive(classeParam, classeEleve);
			long rattachements = jdbc.sql(
					"SELECT COUNT(*) FROM classe_matiere WHERE classe_id = :classe AND matiere_id = :matiere")
					.param("classe", classe.id())
					.param("matiere", matiereId)
					.query(Long.class)
					.single();
			if (rattachements == 0) {
				throw ErreurMetier.introuvable("Cette matière n'est pas enseignée dans cette classe.");
			}
			return classe;
		}

		// Sans ?classe=, on prend d'abord la classe de l'élève si elle suit cette matière,
		// sinon la première classe active (dans l'ordre du programme) qui la propose.
		// Cela permet aussi à la page Tableau de bord (lien sans ?classe=) d'arriver au bon programme.
		Long choisie = jdbc.sql("""
				SELECT c.id
				FROM classe c
				JOIN cycle cy ON cy.id = c.cycle_id AND cy.actif
				JOIN systeme_educatif s ON s.id = cy.systeme_educatif_id AND s.actif
				JOIN classe_matiere cm ON cm.classe_id = c.id
				WHERE cm.matiere_id = :matiere
				ORDER BY CASE WHEN c.id = :classeEleve THEN 0 ELSE 1 END, s.id, cy.ordre, c.ordre, c.id
				LIMIT 1
				""")
				.param("matiere", matiereId)
				.param("classeEleve", classeEleve)
				.query(Long.class)
				.optional()
				.orElseThrow(() -> ErreurMetier.introuvable("Aucune classe active ne propose cette matière."));
		return exigerClasseActive(choisie, classeEleve);
	}

	private List<MatiereClasse> listerMatieresDeClasse(long classeId, Long utilisateurId) {
		return jdbc.sql(MATIERES_DE_CLASSE_SQL + " WHERE cm.classe_id = :classe ORDER BY m.nom")
				.param("classe", classeId)
				.query((ligne, numero) -> {
					int nombreLecons = ligne.getInt("nombre_lecons");
					int progression = calculerProgressionMatiere(utilisateurId, classeId, ligne.getLong("id"), nombreLecons);
					return new MatiereClasse(
							ligne.getLong("id"), ligne.getString("nom"), ligne.getString("symbole"), ligne.getString("couleur"),
							ligne.getInt("nombre_chapitres"), nombreLecons, progression);
				})
				.list();
	}

	/**
	 * Progression d'une matière déléguée au service du module lecture (Mvesso-André).
	 * Si aucun utilisateur n'est connecté ou qu'aucune leçon n'existe, la progression reste à 0.
	 */
	private int calculerProgressionMatiere(Long utilisateurId, long classeId, long matiereId, int nombreLecons) {
		if (utilisateurId == null || nombreLecons <= 0) {
			return 0;
		}
		double taux = lectureService.calculerTauxProgressionMatiere(utilisateurId, classeId, matiereId);
		return (int) Math.round(taux);
	}

	private ChapitreItem construireChapitre(long chapitreId, String titre, int ordre, int totalLecons, Long utilisateurId) {
		// Progression fournie par le service du module lecture (Mvesso-André), jamais recalculée autrement ici.
		double tauxService = utilisateurId != null
				? lectureService.calculerTauxProgressionChapitre(utilisateurId, chapitreId)
				: 0.0;
		int terminees = totalLecons > 0
				? Math.min(totalLecons, (int) Math.round(tauxService * totalLecons / 100.0))
				: 0;
		int taux = totalLecons > 0 ? (int) Math.round(100.0 * terminees / totalLecons) : 0;
		String etat;
		if (totalLecons > 0 && terminees >= totalLecons) {
			etat = "TERMINE";
		} else if (terminees > 0) {
			etat = "EN_COURS";
		} else {
			etat = "PAS_COMMENCE";
		}
		return new ChapitreItem(chapitreId, titre, ordre, totalLecons, terminees, taux, etat);
	}

	private static SystemeItem lireSysteme(ResultSet ligne, long systemeEleve) throws SQLException {
		long id = ligne.getLong("id");
		return new SystemeItem(
				id, ligne.getString("code"), ligne.getString("nom"), ligne.getString("langue"),
				ligne.getInt("nombre_cycles"), ligne.getInt("nombre_classes"), ligne.getLong("nombre_lecons"),
				id == systemeEleve);
	}

	private static ClasseInfo lireClasse(ResultSet ligne, long classeEleve) throws SQLException {
		long id = ligne.getLong("id");
		String nomClasse = ligne.getString("nom_classe");
		return new ClasseInfo(
				id,
				ligne.getString("nom_affiche"),
				nomClasse,
				ligne.getString("serie"),
				monogramme(nomClasse),
				ligne.getLong("cycle_id"),
				ligne.getString("cycle_nom"),
				ligne.getLong("systeme_id"),
				ligne.getString("systeme_nom"),
				ligne.getString("systeme_code"),
				ligne.getInt("nombre_matieres"),
				ligne.getLong("nombre_lecons"),
				id == classeEleve);
	}

	private static LeconCarte lireLecon(ResultSet ligne, int numero) throws SQLException {
		OffsetDateTime date = ligne.getObject("date_publication", OffsetDateTime.class);
		Instant publication = date == null ? null : date.toInstant();
		return new LeconCarte(
				ligne.getLong("id"),
				ligne.getString("titre"),
				ligne.getString("chapitre"),
				new MatiereResume(ligne.getString("matiere"), ligne.getString("symbole"), ligne.getString("couleur")),
				ligne.getString("enseignant"),
				ligne.getInt("duree"),
				ligne.getInt("nombre_vues"),
				publication,
				ligne.getBoolean("reservee_abonnes"),
				ligne.getString("miniature"),
				ligne.getInt("ordre"),
				ligne.getObject("progression", Integer.class));
	}

	/** « Terminale » → « Te », « Première » → « Pr », « 3e » → « 3e ». */
	private static String monogramme(String nom) {
		if (nom == null || nom.isBlank()) {
			return "";
		}
		String propre = nom.strip();
		String premiere = propre.substring(0, 1).toUpperCase(Locale.ROOT);
		return propre.length() == 1 ? premiere : premiere + propre.substring(1, 2).toLowerCase(Locale.ROOT);
	}
}
