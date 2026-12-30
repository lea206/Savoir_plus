package com.savoirplus.accueil.service;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.accueil.dto.FormuleVitrine;
import com.savoirplus.accueil.dto.LeconResume;
import com.savoirplus.accueil.dto.LeconResume.MatiereResume;
import com.savoirplus.accueil.dto.TableauDeBord;
import com.savoirplus.accueil.dto.TableauDeBord.Classe;
import com.savoirplus.accueil.dto.TableauDeBord.Indicateurs;
import com.savoirplus.accueil.dto.TableauDeBord.LeconEnCours;
import com.savoirplus.accueil.dto.TableauDeBord.MatiereSuivie;
import com.savoirplus.accueil.dto.Vitrine;
import com.savoirplus.socle.erreur.ErreurMetier;

/**
 * Module accueil : règles de gestion.
 * Ce module ne fait que lire : il interroge la base en SQL, sans dépendre des entités des
 * autres modules.
 */
@Service
public class AccueilService {

	private static final int LECONS_VITRINE = 3;
	private static final int NOUVEAUTES = 4;
	private static final int LECONS_EN_COURS = 4;

	/** Leçons visibles : publiées (RG-6), dans un chapitre publié d'un cycle et d'un système actifs. */
	private static final String LECONS_VISIBLES = """
			FROM lecon l
			JOIN chapitre ch ON ch.id = l.chapitre_id AND ch.statut = 'PUBLIE' AND l.statut = 'PUBLIEE'
			JOIN matiere m ON m.id = ch.matiere_id
			JOIN classe c ON c.id = ch.classe_id
			JOIN cycle cy ON cy.id = c.cycle_id AND cy.actif
			JOIN systeme_educatif s ON s.id = cy.systeme_educatif_id AND s.actif
			LEFT JOIN enseignant e ON e.id = l.enseignant_id
			""";

	private static final String COLONNES_LECON = """
			SELECT l.id, l.titre, ch.titre AS chapitre, m.nom AS matiere, m.symbole, m.couleur,
			       e.nom AS enseignant, l.duree, l.nombre_vues, l.date_publication,
			       l.reservee_abonnes, l.miniature
			""";

	private static final String PLUS_RECENTES = " ORDER BY l.date_publication DESC NULLS LAST, l.id DESC LIMIT :limite";

	private final JdbcClient jdbc;

	public AccueilService(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	/** Chiffres clés, dernières leçons et formules de la page publique. */
	@Transactional(readOnly = true)
	public Vitrine vitrine() {
		return new Vitrine(
				compter("SELECT COUNT(*) " + LECONS_VISIBLES),
				compter("""
						SELECT COUNT(*) FROM classe c
						JOIN cycle cy ON cy.id = c.cycle_id AND cy.actif
						JOIN systeme_educatif s ON s.id = cy.systeme_educatif_id AND s.actif
						"""),
				compter("SELECT COUNT(*) FROM systeme_educatif WHERE actif"),
				dernieresLecons(),
				formules());
	}

	/** Élève connecté, avec sa classe et son objectif hebdomadaire. */
	private record Eleve(long id, int objectif, Classe classe) {
	}

	/** Tableau de bord de l'élève, retrouvé par l'id de son compte. */
	@Transactional(readOnly = true)
	public TableauDeBord tableauDeBord(long utilisateurId) {
		Eleve eleve = lireEleve(utilisateurId);
		return new TableauDeBord(
				eleve.classe(),
				indicateurs(eleve),
				matieres(eleve),
				nouveautes(eleve),
				leconsEnCours(eleve));
	}

	private Eleve lireEleve(long utilisateurId) {
		return jdbc.sql("""
				SELECT u.id, u.objectif_hebdomadaire, c.id AS classe_id, s.nom AS systeme,
				       CONCAT_WS(' ', c.nom, REPLACE(c.serie, 'Série ', '')) AS classe
				FROM utilisateur u
				JOIN classe c ON c.id = u.classe_id
				JOIN cycle cy ON cy.id = c.cycle_id
				JOIN systeme_educatif s ON s.id = cy.systeme_educatif_id
				WHERE u.id = :utilisateur AND u.role = 'ELEVE' AND u.actif
				""")
				.param("utilisateur", utilisateurId)
				.query((ligne, numero) -> new Eleve(
						ligne.getLong("id"),
						ligne.getInt("objectif_hebdomadaire"),
						new Classe(ligne.getLong("classe_id"), ligne.getString("classe"), ligne.getString("systeme"))))
				.optional()
				.orElseThrow(() -> ErreurMetier.interdit("Cet espace est réservé aux élèves."));
	}

	private Indicateurs indicateurs(Eleve eleve) {
		return jdbc.sql("""
				SELECT COUNT(*) AS regardees,
				       COALESCE(SUM(temps_visionne), 0) AS temps,
				       COUNT(*) FILTER (WHERE date_maj >=
				           DATE_TRUNC('week', NOW() AT TIME ZONE 'Africa/Douala') AT TIME ZONE 'Africa/Douala') AS semaine,
				       (SELECT COUNT(*) FROM a_regarder_plus_tard WHERE utilisateur_id = :eleve) AS plus_tard
				FROM progression WHERE utilisateur_id = :eleve
				""")
				.param("eleve", eleve.id())
				.query((ligne, numero) -> new Indicateurs(
						ligne.getInt("regardees"),
						ligne.getLong("temps"),
						ligne.getInt("plus_tard"),
						ligne.getInt("semaine"),
						eleve.objectif()))
				.single();
	}

	private List<MatiereSuivie> matieres(Eleve eleve) {
		return jdbc.sql("""
				SELECT mat.id, mat.nom, mat.symbole, mat.couleur,
				       COUNT(v.id) AS total, COUNT(v.id) FILTER (WHERE p.terminee) AS terminees
				FROM classe_matiere cm
				JOIN matiere mat ON mat.id = cm.matiere_id
				LEFT JOIN (SELECT l.id, ch.classe_id, ch.matiere_id """ + " " + LECONS_VISIBLES + """
				) v ON v.classe_id = cm.classe_id AND v.matiere_id = cm.matiere_id
				LEFT JOIN progression p ON p.lecon_id = v.id AND p.utilisateur_id = :eleve
				WHERE cm.classe_id = :classe
				GROUP BY mat.id
				ORDER BY mat.nom
				""")
				.param("eleve", eleve.id())
				.param("classe", eleve.classe().id())
				.query((ligne, numero) -> new MatiereSuivie(
						ligne.getLong("id"),
						ligne.getString("nom"),
						ligne.getString("symbole"),
						ligne.getString("couleur"),
						ligne.getInt("terminees"),
						ligne.getInt("total")))
				.list();
	}

	/** Dernières leçons publiées dans la classe de l'élève, de la plus récente à la plus ancienne (BF-06). */
	private List<LeconResume> nouveautes(Eleve eleve) {
		return jdbc.sql(COLONNES_LECON + LECONS_VISIBLES + "WHERE c.id = :classe" + PLUS_RECENTES)
				.param("classe", eleve.classe().id())
				.param("limite", NOUVEAUTES)
				.query(AccueilService::lireLecon)
				.list();
	}

	private List<LeconEnCours> leconsEnCours(Eleve eleve) {
		return jdbc.sql(COLONNES_LECON + ", p.derniere_position " + LECONS_VISIBLES + """
				JOIN progression p ON p.lecon_id = l.id AND p.utilisateur_id = :eleve
				WHERE NOT p.terminee AND p.derniere_position > 0
				ORDER BY p.date_maj DESC
				LIMIT :limite
				""")
				.param("eleve", eleve.id())
				.param("limite", LECONS_EN_COURS)
				.query((ligne, numero) -> {
					LeconResume lecon = lireLecon(ligne, numero);
					int position = Math.min(ligne.getInt("derniere_position"), lecon.duree());
					return new LeconEnCours(lecon, position, (int) (100L * position / lecon.duree()));
				})
				.list();
	}

	private long compter(String sql) {
		return jdbc.sql(sql).query(Long.class).single();
	}

	private List<LeconResume> dernieresLecons() {
		return jdbc.sql(COLONNES_LECON + LECONS_VISIBLES + PLUS_RECENTES)
				.param("limite", LECONS_VITRINE)
				.query(AccueilService::lireLecon)
				.list();
	}

	private List<FormuleVitrine> formules() {
		return jdbc.sql("""
				SELECT id, nom, prix, duree_mois, avantages FROM formule
				WHERE active ORDER BY duree_mois, prix
				""")
				.query((ligne, numero) -> new FormuleVitrine(
						ligne.getLong("id"),
						ligne.getString("nom"),
						ligne.getInt("prix"),
						ligne.getInt("duree_mois"),
						List.of((String[]) ligne.getArray("avantages").getArray())))
				.list();
	}

	private static LeconResume lireLecon(ResultSet ligne, int numero) throws SQLException {
		return new LeconResume(
				ligne.getLong("id"),
				ligne.getString("titre"),
				ligne.getString("chapitre"),
				new MatiereResume(ligne.getString("matiere"), ligne.getString("symbole"), ligne.getString("couleur")),
				ligne.getString("enseignant"),
				ligne.getInt("duree"),
				ligne.getInt("nombre_vues"),
				instant(ligne, "date_publication"),
				ligne.getBoolean("reservee_abonnes"),
				ligne.getString("miniature"));
	}

	private static Instant instant(ResultSet ligne, String colonne) throws SQLException {
		OffsetDateTime date = ligne.getObject(colonne, OffsetDateTime.class);
		return date == null ? null : date.toInstant();
	}
}
