package com.savoirplus.pilotage.service;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.pilotage.dto.Statistiques;
import com.savoirplus.pilotage.dto.Statistiques.Chiffres;
import com.savoirplus.pilotage.dto.Statistiques.LeconVue;
import com.savoirplus.pilotage.dto.Statistiques.Part;
import com.savoirplus.pilotage.dto.TableauAdmin;
import com.savoirplus.pilotage.dto.TableauAdmin.Evenement;
import com.savoirplus.pilotage.dto.TableauAdmin.Indicateurs;
import com.savoirplus.pilotage.dto.TableauAdmin.LeconRecente;
import com.savoirplus.socle.erreur.ErreurMetier;

/**
 * Tableau de bord administrateur et statistiques (écrans 22 et 23), en lecture seule.
 * La base ne garde qu'une ligne par élève et par leçon : l'activité d'un jour compte donc les
 * leçons dont la dernière lecture date de ce jour, et non chaque visionnage.
 */
@Service
@Transactional(readOnly = true)
public class StatistiquesService {

	/** Jour courant au Cameroun. */
	private static final String AUJOURDHUI = "(NOW() AT TIME ZONE 'Africa/Douala')::date";

	private static final String ABONNEMENT_VALABLE =
			"a.statut IN ('ACTIF', 'RESILIE') AND a.date_debut <= CURRENT_DATE AND a.date_fin >= CURRENT_DATE";

	private final JdbcClient jdbc;

	public StatistiquesService(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	public TableauAdmin tableauDeBord(int jours) {
		return new TableauAdmin(indicateurs(), activite(jours), dernieresLecons(), evenements());
	}

	private Indicateurs indicateurs() {
		String debutMois = "DATE_TRUNC('month', " + AUJOURDHUI + ")::date";
		String jourPaiement = "(date_paiement AT TIME ZONE 'Africa/Douala')::date";
		return jdbc.sql("""
				SELECT (SELECT COUNT(*) FROM utilisateur WHERE role = 'ELEVE') AS eleves,
				       (SELECT COUNT(*) FROM utilisateur WHERE role = 'ELEVE' AND date_inscription >= %1$s) AS nouveaux,
				       (SELECT COUNT(*) FROM utilisateur WHERE role = 'ADMIN') AS admins,
				       (SELECT COUNT(DISTINCT a.utilisateur_id) FROM abonnement a WHERE %2$s) AS abonnes,
				       (SELECT COALESCE(SUM(montant), 0) FROM paiement WHERE statut = 'REUSSI' AND %3$s >= %1$s) AS revenu,
				       (SELECT COALESCE(SUM(montant), 0) FROM paiement WHERE statut = 'REUSSI' AND %3$s < %1$s
				           AND %3$s >= %1$s - INTERVAL '1 month') AS revenu_precedent,
				       (SELECT COUNT(*) FROM commentaire c WHERE c.statut = 'EN_ATTENTE' OR EXISTS (
				           SELECT 1 FROM signalement s WHERE s.commentaire_id = c.id AND NOT s.traite)) AS a_moderer,
				       (SELECT COUNT(*) FROM systeme_educatif) AS systemes,
				       (SELECT COUNT(*) FROM classe) AS classes,
				       (SELECT COUNT(*) FROM formule WHERE active) AS formules,
				       COUNT(*) FILTER (WHERE statut = 'PUBLIEE') AS publiees,
				       COUNT(*) FILTER (WHERE statut = 'PUBLIEE' AND date_publication >= NOW() - INTERVAL '7 days') AS semaine,
				       COUNT(*) FILTER (WHERE statut = 'BROUILLON') AS brouillons,
				       COUNT(*) FILTER (WHERE statut = 'PUBLIEE' AND NOT reservee_abonnes) AS gratuites,
				       COUNT(*) FILTER (WHERE statut = 'PUBLIEE' AND reservee_abonnes) AS reservees
				FROM lecon
				""".formatted(debutMois, ABONNEMENT_VALABLE, jourPaiement))
				.query((l, n) -> new Indicateurs(l.getLong("eleves"), l.getLong("nouveaux"), l.getLong("publiees"),
						l.getLong("semaine"), l.getLong("abonnes"), l.getLong("revenu"), l.getLong("revenu_precedent"),
						l.getLong("brouillons"), l.getLong("a_moderer"), l.getLong("gratuites"), l.getLong("reservees"),
						l.getLong("systemes"), l.getLong("classes"), l.getLong("formules"), l.getLong("admins")))
				.single();
	}

	private List<TableauAdmin.Point> activite(int jours) {
		return jdbc.sql(periodes(jours) + """
				SELECT TO_CHAR(d.debut, 'YYYY-MM-DD') AS jour, COUNT(p.lecon_id) AS lecons,
				       COUNT(DISTINCT p.utilisateur_id) AS eleves
				FROM d LEFT JOIN progression p
				  ON (p.date_maj AT TIME ZONE 'Africa/Douala') >= d.debut AND (p.date_maj AT TIME ZONE 'Africa/Douala') < d.fin
				GROUP BY d.debut ORDER BY d.debut
				""")
				.query((l, n) -> new TableauAdmin.Point(l.getString("jour"), l.getLong("lecons"), l.getLong("eleves")))
				.list();
	}

	/** Une ligne par jour, ou par mois quand la période est d'un an. */
	private static String periodes(int jours) {
		exigerPeriode(jours);
		return jours == 365
				? "WITH d AS (SELECT g AS debut, g + INTERVAL '1 month' AS fin FROM generate_series(DATE_TRUNC('month', "
						+ AUJOURDHUI + ") - INTERVAL '11 months', DATE_TRUNC('month', " + AUJOURDHUI + "), INTERVAL '1 month') g) "
				: "WITH d AS (SELECT g AS debut, g + INTERVAL '1 day' AS fin FROM generate_series(" + AUJOURDHUI + " - " + (jours - 1)
						+ ", " + AUJOURDHUI + ", INTERVAL '1 day') g) ";
	}

	private static void exigerPeriode(int jours) {
		if (!List.of(7, 14, 30, 365).contains(jours)) {
			throw ErreurMetier.invalide("Période inconnue.");
		}
	}

	private List<LeconRecente> dernieresLecons() {
		return jdbc.sql("""
				SELECT l.id, l.titre, CONCAT_WS(' ', c.nom, REPLACE(c.serie, 'Série ', '')) AS classe, m.nom AS matiere,
				       m.symbole, m.couleur, l.statut, l.nombre_vues,
				       GREATEST(l.date_creation, l.date_publication,
				           (SELECT MAX(h.date_modification) FROM historique_modification h WHERE h.lecon_id = l.id)) AS modifiee
				FROM lecon l JOIN chapitre ch ON ch.id = l.chapitre_id
				JOIN matiere m ON m.id = ch.matiere_id JOIN classe c ON c.id = ch.classe_id
				ORDER BY modifiee DESC, l.id DESC LIMIT 4
				""")
				.query((l, n) -> new LeconRecente(l.getLong("id"), l.getString("titre"), l.getString("classe"),
						l.getString("matiere"), l.getString("symbole"), l.getString("couleur"), l.getString("statut"),
						l.getInt("nombre_vues"), l.getObject("modifiee", OffsetDateTime.class)))
				.list();
	}

	/** Inscriptions regroupées par jour : la base n'en garde pas l'heure. */
	private List<Evenement> evenements() {
		return jdbc.sql("""
				SELECT * FROM (
				    (SELECT 'LECON' AS type, h.description AS texte, h.date_modification AS date
				     FROM historique_modification h ORDER BY h.date_modification DESC LIMIT 6)
				    UNION ALL
				    (SELECT 'SIGNALEMENT', 'Commentaire signalé sur « ' || l.titre || ' »', s.date_signalement
				     FROM signalement s JOIN commentaire c ON c.id = s.commentaire_id JOIN lecon l ON l.id = c.lecon_id
				     ORDER BY s.date_signalement DESC LIMIT 6)
				    UNION ALL
				    (SELECT 'ABONNEMENT', u.prenom || ' ' || LEFT(u.nom, 1) || '. a souscrit : ' || f.nom, p.date_paiement
				     FROM paiement p JOIN abonnement a ON a.id = p.abonnement_id JOIN formule f ON f.id = a.formule_id
				     JOIN utilisateur u ON u.id = a.utilisateur_id
				     WHERE p.statut = 'REUSSI' ORDER BY p.date_paiement DESC LIMIT 6)
				    UNION ALL
				    (SELECT 'INSCRIPTION', COUNT(*) || CASE WHEN COUNT(*) > 1 THEN ' nouveaux élèves inscrits'
				                                            ELSE ' nouvel élève inscrit' END,
				            date_inscription::timestamp AT TIME ZONE 'Africa/Douala'
				     FROM utilisateur WHERE role = 'ELEVE' GROUP BY date_inscription
				     ORDER BY date_inscription DESC LIMIT 6)
				) e ORDER BY date DESC LIMIT 6
				""")
				.query((l, n) -> new Evenement(l.getString("type"), l.getString("texte"),
						l.getObject("date", OffsetDateTime.class)))
				.list();
	}

	public Statistiques statistiques(int jours) {
		exigerPeriode(jours);
		return new Statistiques(
				chiffres(jours),
				evolution(jours),
				parts("""
						SELECT m.nom, SUM(l.nombre_vues) AS valeur FROM lecon l
						JOIN chapitre ch ON ch.id = l.chapitre_id JOIN matiere m ON m.id = ch.matiere_id
						WHERE l.statut = 'PUBLIEE' GROUP BY m.id ORDER BY valeur DESC, m.nom LIMIT 8
						"""),
				plusVues(),
				parts("""
						SELECT CONCAT_WS(' ', c.nom, REPLACE(c.serie, 'Série ', '')) AS nom, COUNT(*) AS valeur
						FROM utilisateur u JOIN classe c ON c.id = u.classe_id
						WHERE u.role = 'ELEVE' GROUP BY c.id ORDER BY valeur DESC, nom LIMIT 6
						"""),
				parts("""
						SELECT REPLACE(LOWER(qualite_choisie), 'q', '') AS nom, COUNT(*) AS valeur
						FROM progression WHERE qualite_choisie IS NOT NULL GROUP BY 1 ORDER BY 1
						"""),
				parts("""
						SELECT CASE WHEN appareil ~* 'tablet|ipad' THEN 'Tablette'
						            WHEN appareil ~* 't.l.phone|android|iphone|mobi' THEN 'Téléphone'
						            ELSE 'Ordinateur' END AS nom, COUNT(*) AS valeur
						FROM progression WHERE appareil IS NOT NULL GROUP BY 1 ORDER BY 2 DESC, 1
						"""));
	}

	private Chiffres chiffres(int jours) {
		return jdbc.sql("""
				SELECT COUNT(*) AS lecons, COALESCE(SUM(temps_visionne), 0) AS temps,
				       COUNT(DISTINCT utilisateur_id) AS eleves,
				       (SELECT COALESCE(ROUND(100.0 * COUNT(*) FILTER (WHERE a.statut = 'RESILIE') / NULLIF(COUNT(*), 0), 1), 0)
				        FROM abonnement a WHERE %s) AS resiliation
				FROM progression WHERE date_maj >= NOW() - MAKE_INTERVAL(days => :jours)
				""".formatted(ABONNEMENT_VALABLE))
				.param("jours", jours)
				.query((l, n) -> new Chiffres(l.getLong("lecons"), l.getLong("temps"), l.getLong("eleves"),
						l.getDouble("resiliation")))
				.single();
	}

	private List<Statistiques.Point> evolution(int jours) {
		return jdbc.sql(periodes(jours) + """
				SELECT TO_CHAR(d.debut, 'YYYY-MM-DD') AS jour,
				       (SELECT COUNT(*) FROM progression p WHERE (p.date_maj AT TIME ZONE 'Africa/Douala') >= d.debut
				           AND (p.date_maj AT TIME ZONE 'Africa/Douala') < d.fin) AS lecons,
				       (SELECT COUNT(*) FROM utilisateur u WHERE u.role = 'ELEVE'
				           AND u.date_inscription >= d.debut AND u.date_inscription < d.fin) AS inscriptions
				FROM d ORDER BY d.debut
				""")
				.query((l, n) -> new Statistiques.Point(l.getString("jour"), l.getLong("lecons"), l.getLong("inscriptions")))
				.list();
	}

	private List<LeconVue> plusVues() {
		return jdbc.sql("""
				SELECT l.id, l.titre, m.nom AS matiere, m.symbole, m.couleur, l.nombre_vues,
				       (SELECT COALESCE(ROUND(100.0 * COUNT(*) FILTER (WHERE terminee) / NULLIF(COUNT(*), 0)), 0)
				        FROM progression WHERE lecon_id = l.id) AS bout
				FROM lecon l JOIN chapitre ch ON ch.id = l.chapitre_id JOIN matiere m ON m.id = ch.matiere_id
				WHERE l.statut = 'PUBLIEE' ORDER BY l.nombre_vues DESC, l.id LIMIT 5
				""")
				.query((l, n) -> new LeconVue(l.getLong("id"), l.getString("titre"), l.getString("matiere"),
						l.getString("symbole"), l.getString("couleur"), l.getInt("nombre_vues"), l.getInt("bout")))
				.list();
	}

	private List<Part> parts(String sql) {
		return jdbc.sql(sql).query((l, n) -> new Part(l.getString("nom"), l.getLong("valeur"))).list();
	}
}
