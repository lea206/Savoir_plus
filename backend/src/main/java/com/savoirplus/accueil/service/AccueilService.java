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
import com.savoirplus.accueil.dto.Vitrine;

/**
 * Module accueil : règles de gestion.
 * Ce module ne fait que lire : il interroge la base en SQL, sans dépendre des entités des
 * autres modules.
 */
@Service
public class AccueilService {

	private static final int LECONS_VITRINE = 3;

	/** Leçons visibles : publiées (RG-6), dans un chapitre publié d'un cycle et d'un système actifs. */
	private static final String LECONS_VISIBLES = """
			FROM lecon l
			JOIN chapitre ch ON ch.id = l.chapitre_id AND ch.statut = 'PUBLIE'
			JOIN matiere m ON m.id = ch.matiere_id
			JOIN classe c ON c.id = ch.classe_id
			JOIN cycle cy ON cy.id = c.cycle_id AND cy.actif
			JOIN systeme_educatif s ON s.id = cy.systeme_educatif_id AND s.actif
			LEFT JOIN enseignant e ON e.id = l.enseignant_id
			WHERE l.statut = 'PUBLIEE'
			""";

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

	private long compter(String sql) {
		return jdbc.sql(sql).query(Long.class).single();
	}

	private List<LeconResume> dernieresLecons() {
		return jdbc.sql("""
				SELECT l.id, l.titre, ch.titre AS chapitre, m.nom AS matiere, m.symbole, m.couleur,
				       e.nom AS enseignant, l.duree, l.nombre_vues, l.date_publication,
				       l.reservee_abonnes, l.miniature
				""" + LECONS_VISIBLES + """
				ORDER BY l.date_publication DESC NULLS LAST, l.id DESC
				LIMIT :limite
				""")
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
