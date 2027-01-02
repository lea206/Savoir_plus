package com.savoirplus.utilisateurs.service;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.socle.erreur.ErreurMetier;
import com.savoirplus.utilisateurs.dto.FicheUtilisateur.Commentaire;
import com.savoirplus.utilisateurs.dto.FicheUtilisateur.Ligne;
import com.savoirplus.utilisateurs.dto.FicheUtilisateur.Liste;
import com.savoirplus.utilisateurs.dto.FicheUtilisateur.Paiement;
import com.savoirplus.utilisateurs.dto.FicheUtilisateur.Resume;
import com.savoirplus.utilisateurs.dto.FicheUtilisateur.Totaux;

/**
 * Module utilisateurs : lecture des données d'un utilisateur réparties dans les autres modules.
 */
@Service
@Transactional(readOnly = true)
public class UtilisateursService {

	private final JdbcClient jdbc;

	public UtilisateursService(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	public Resume resume(long utilisateurId) {
		return jdbc.sql("""
				SELECT CONCAT_WS(' ', c.nom, REPLACE(c.serie, 'Série ', '')) AS classe, s.nom AS systeme,
				       ab.nom AS abonnement, ab.date_fin, p.vues, p.terminees, p.temps,
				       (SELECT COUNT(*) FROM commentaire WHERE utilisateur_id = u.id) AS commentaires
				FROM utilisateur u
				LEFT JOIN classe c ON c.id = u.classe_id
				LEFT JOIN cycle cy ON cy.id = c.cycle_id
				LEFT JOIN systeme_educatif s ON s.id = cy.systeme_educatif_id
				LEFT JOIN LATERAL (
				    SELECT f.nom, a.date_fin FROM abonnement a JOIN formule f ON f.id = a.formule_id
				    WHERE a.utilisateur_id = u.id AND a.statut IN ('ACTIF', 'RESILIE')
				      AND a.date_debut <= CURRENT_DATE AND a.date_fin >= CURRENT_DATE
				    ORDER BY a.date_fin DESC LIMIT 1) ab ON TRUE
				CROSS JOIN LATERAL (
				    SELECT COUNT(*) AS vues, COUNT(*) FILTER (WHERE terminee) AS terminees,
				           COALESCE(SUM(temps_visionne), 0) AS temps
				    FROM progression WHERE utilisateur_id = u.id) p
				WHERE u.id = ?
				""")
				.param(utilisateurId)
				.query((ligne, n) -> new Resume(
						ligne.getString("systeme") == null ? null : ligne.getString("classe"),
						ligne.getString("systeme"), ligne.getString("abonnement"),
						ligne.getObject("date_fin", LocalDate.class),
						ligne.getInt("vues"), ligne.getInt("terminees"), ligne.getLong("temps"),
						ligne.getInt("commentaires")))
				.optional()
				.orElseThrow(() -> ErreurMetier.introuvable("Utilisateur introuvable."));
	}

	public List<Paiement> paiements(long utilisateurId) {
		return jdbc.sql("""
				SELECT p.id, p.reference, f.nom AS formule, p.montant, p.operateur, p.statut, p.date_paiement
				FROM paiement p JOIN abonnement a ON a.id = p.abonnement_id JOIN formule f ON f.id = a.formule_id
				WHERE a.utilisateur_id = ? ORDER BY p.date_paiement DESC
				""")
				.param(utilisateurId)
				.query((ligne, n) -> new Paiement(ligne.getLong("id"), ligne.getString("reference"),
						ligne.getString("formule"), ligne.getInt("montant"), ligne.getString("operateur"),
						ligne.getString("statut"), ligne.getObject("date_paiement", OffsetDateTime.class)))
				.list();
	}

	public List<Commentaire> commentaires(long utilisateurId) {
		return jdbc.sql("""
				SELECT c.id, c.texte, c.statut, c.date_commentaire, l.id AS lecon_id, l.titre
				FROM commentaire c JOIN lecon l ON l.id = c.lecon_id
				WHERE c.utilisateur_id = ? ORDER BY c.date_commentaire DESC
				""")
				.param(utilisateurId)
				.query((ligne, n) -> new Commentaire(ligne.getLong("id"), ligne.getString("texte"),
						ligne.getString("statut"), ligne.getObject("date_commentaire", OffsetDateTime.class),
						ligne.getLong("lecon_id"), ligne.getString("titre")))
				.list();
	}

	private static final String ABONNEMENT_EN_COURS = """
			(SELECT f.nom FROM abonnement a JOIN formule f ON f.id = a.formule_id
			 WHERE a.utilisateur_id = u.id AND a.statut IN ('ACTIF', 'RESILIE')
			   AND a.date_debut <= CURRENT_DATE AND a.date_fin >= CURRENT_DATE
			 ORDER BY a.date_fin DESC LIMIT 1)
			""";

	/** Écran 24 : les filtres nuls ou vides sont ignorés. */
	public Liste lister(String q, String role, Long classeId, Boolean actif, int page, int taille) {
		int pageSure = Math.max(page, 0);
		int tailleSure = Math.min(Math.max(taille, 1), 1000);
		String texte = q == null ? "" : q.trim().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
		String depuis = """
				FROM utilisateur u LEFT JOIN classe c ON c.id = u.classe_id
				WHERE (:q = '' OR CONCAT_WS(' ', u.prenom, u.nom, u.prenom, u.courriel, c.nom, REPLACE(c.serie, 'Série ', '')) ILIKE '%' || :q || '%')
				  AND (:role = '' OR u.role = :role)
				  AND (:classe = 0 OR u.classe_id = :classe)
				  AND (:actif = '' OR u.actif = (:actif = 'true'))
				""";
		Map<String, Object> filtres = Map.of("q", texte, "role", role == null ? "" : role,
				"classe", classeId == null ? 0L : classeId, "actif", actif == null ? "" : actif.toString());
		long total = jdbc.sql("SELECT COUNT(*) " + depuis).params(filtres).query(Long.class).single();
		List<Ligne> lignes = jdbc.sql("SELECT u.*, CASE WHEN c.id IS NOT NULL THEN "
				+ "CONCAT_WS(' ', c.nom, REPLACE(c.serie, 'Série ', '')) END AS classe, " + ABONNEMENT_EN_COURS
				+ " AS abonnement " + depuis + " ORDER BY u.date_inscription DESC, u.id DESC LIMIT :taille OFFSET :debut")
				.params(filtres)
				.param("taille", tailleSure)
				.param("debut", (long) pageSure * tailleSure)
				.query((l, n) -> new Ligne(l.getLong("id"), l.getString("nom"), l.getString("prenom"),
						l.getString("courriel"), l.getString("role"), l.getBoolean("actif"), l.getString("classe"),
						l.getString("abonnement"), l.getObject("date_inscription", LocalDate.class)))
				.list();
		Totaux totaux = jdbc.sql("SELECT COUNT(*), COUNT(*) FILTER (WHERE u.actif), COUNT(*) FILTER (WHERE "
				+ ABONNEMENT_EN_COURS + " IS NOT NULL), COUNT(*) FILTER (WHERE NOT u.actif), "
				+ "COUNT(*) FILTER (WHERE u.role = 'ELEVE'), COUNT(*) FILTER (WHERE u.role = 'ADMIN') FROM utilisateur u")
				.query((l, n) -> new Totaux(l.getLong(1), l.getLong(2), l.getLong(3), l.getLong(4), l.getLong(5), l.getLong(6)))
				.single();
		return new Liste(lignes, total, (int) ((total + tailleSure - 1) / tailleSure), pageSure, tailleSure, totaux);
	}
}
