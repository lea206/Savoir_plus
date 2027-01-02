package com.savoirplus.pilotage.service;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.pilotage.dto.Moderation.Action;
import com.savoirplus.pilotage.dto.Moderation.CommentaireModere;
import com.savoirplus.pilotage.dto.Moderation.Onglet;
import com.savoirplus.pilotage.dto.Moderation.Page;
import com.savoirplus.pilotage.dto.Moderation.Regles;
import com.savoirplus.pilotage.dto.Moderation.Resume;
import com.savoirplus.socle.erreur.ErreurMetier;

/**
 * Modération des commentaires (BB-02). Un commentaire est « à traiter » s'il a un signalement
 * non traité ou s'il attend sa validation ; un commentaire masqué n'est plus visible des élèves.
 */
@Service
public class ModerationService {

	private static final String A_TRAITER = """
			(c.statut = 'EN_ATTENTE' OR EXISTS (SELECT 1 FROM signalement s WHERE s.commentaire_id = c.id AND NOT s.traite))
			""";

	private static final String TRAITE = """
			(c.statut <> 'EN_ATTENTE' AND EXISTS (SELECT 1 FROM signalement s WHERE s.commentaire_id = c.id)
			 AND NOT EXISTS (SELECT 1 FROM signalement s WHERE s.commentaire_id = c.id AND NOT s.traite))
			""";

	private final JdbcClient jdbc;

	public ModerationService(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	@Transactional(readOnly = true)
	public Page lister(Onglet onglet) {
		String filtre = switch (onglet) {
			case SIGNALES -> A_TRAITER;
			case MASQUES -> "c.statut = 'MASQUE'";
			case TRAITES -> TRAITE;
		};
		List<CommentaireModere> commentaires = jdbc.sql("""
				SELECT c.id, c.texte, c.statut, c.date_commentaire, u.id AS auteur_id,
				       u.prenom || ' ' || u.nom AS auteur, l.id AS lecon_id, l.titre AS lecon, m.nom AS matiere,
				       (SELECT s.motif FROM signalement s WHERE s.commentaire_id = c.id
				        GROUP BY s.motif ORDER BY COUNT(*) DESC, s.motif LIMIT 1) AS motif,
				       (SELECT COUNT(*) FROM signalement s WHERE s.commentaire_id = c.id) AS signalements
				FROM commentaire c
				JOIN utilisateur u ON u.id = c.utilisateur_id
				JOIN lecon l ON l.id = c.lecon_id
				JOIN chapitre ch ON ch.id = l.chapitre_id
				JOIN matiere m ON m.id = ch.matiere_id
				WHERE """ + " " + filtre + " ORDER BY signalements DESC, c.date_commentaire DESC LIMIT 200")
				.query((ligne, n) -> new CommentaireModere(ligne.getLong("id"), ligne.getString("texte"),
						ligne.getString("statut"), ligne.getObject("date_commentaire", OffsetDateTime.class),
						ligne.getLong("auteur_id"), ligne.getString("auteur"), ligne.getLong("lecon_id"),
						ligne.getString("lecon"), ligne.getString("matiere"), ligne.getString("motif"),
						ligne.getInt("signalements")))
				.list();
		return new Page(resume(), commentaires);
	}

	private Resume resume() {
		return jdbc.sql("SELECT COUNT(*) FILTER (WHERE " + A_TRAITER + ") AS a_traiter, "
				+ "COUNT(*) FILTER (WHERE c.statut = 'MASQUE') AS masques, "
				+ "COUNT(*) FILTER (WHERE c.statut = 'PUBLIE') AS publies, "
				+ "COUNT(*) FILTER (WHERE " + TRAITE + ") AS traites FROM commentaire c")
				.query((ligne, n) -> new Resume(ligne.getLong("a_traiter"), ligne.getLong("masques"),
						ligne.getLong("publies"), ligne.getLong("traites")))
				.single();
	}

	/** Garder publie le commentaire, masquer le cache ; dans les deux cas ses signalements sont traités. */
	@Transactional
	public void decider(long commentaireId, Action action) {
		int modifies = jdbc.sql("UPDATE commentaire SET statut = ? WHERE id = ?")
				.param(action == Action.GARDER ? "PUBLIE" : "MASQUE")
				.param(commentaireId)
				.update();
		if (modifies == 0) {
			throw ErreurMetier.introuvable("Commentaire introuvable.");
		}
		jdbc.sql("UPDATE signalement SET traite = TRUE WHERE commentaire_id = ?").param(commentaireId).update();
	}

	/** Les signalements disparaissent avec le commentaire (ON DELETE CASCADE). */
	@Transactional
	public void supprimer(long commentaireId) {
		if (jdbc.sql("DELETE FROM commentaire WHERE id = ?").param(commentaireId).update() == 0) {
			throw ErreurMetier.introuvable("Commentaire introuvable.");
		}
	}

	@Transactional(readOnly = true)
	public Regles regles() {
		return jdbc.sql("""
				SELECT seuil_signalements, bloquer_liens_externes, filtrer_numeros, valider_avant_publication
				FROM parametres_plateforme WHERE id = 1
				""")
				.query((ligne, n) -> new Regles(ligne.getInt(1), ligne.getBoolean(2), ligne.getBoolean(3), ligne.getBoolean(4)))
				.optional()
				.orElse(new Regles(3, true, true, false));
	}

	@Transactional
	public Regles enregistrer(Regles regles) {
		jdbc.sql("""
				INSERT INTO parametres_plateforme
				    (id, seuil_signalements, bloquer_liens_externes, filtrer_numeros, valider_avant_publication)
				VALUES (1, :seuil, :liens, :numeros, :valider)
				ON CONFLICT (id) DO UPDATE SET seuil_signalements = EXCLUDED.seuil_signalements,
				    bloquer_liens_externes = EXCLUDED.bloquer_liens_externes,
				    filtrer_numeros = EXCLUDED.filtrer_numeros,
				    valider_avant_publication = EXCLUDED.valider_avant_publication
				""")
				.param("seuil", regles.seuilSignalements())
				.param("liens", regles.bloquerLiensExternes())
				.param("numeros", regles.filtrerNumeros())
				.param("valider", regles.validerAvantPublication())
				.update();
		return regles;
	}

	/** Masque le commentaire quand il atteint le seuil de signalements non traités. */
	@Transactional
	public void masquerSiSeuilAtteint(long commentaireId) {
		jdbc.sql("""
				UPDATE commentaire SET statut = 'MASQUE'
				WHERE id = :id AND statut = 'PUBLIE'
				  AND (SELECT COUNT(*) FROM signalement WHERE commentaire_id = :id AND NOT traite) >= :seuil
				""")
				.param("id", commentaireId)
				.param("seuil", regles().seuilSignalements())
				.update();
	}
}
