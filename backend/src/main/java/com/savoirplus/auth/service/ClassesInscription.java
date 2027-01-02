package com.savoirplus.auth.service;

import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

import com.savoirplus.auth.dto.ClasseInscription;

/**
 * Module auth : classes proposées à l'inscription et nom de la classe de l'élève.
 * Lecture seule, sans dépendre des entités du module taxonomie.
 */
@Service
public class ClassesInscription {

	/** « Terminale » et « Série C » donnent « Terminale C ». */
	private static final String NOM = "CONCAT_WS(' ', c.nom, REPLACE(c.serie, 'Série ', ''))";

	private final JdbcClient jdbc;

	public ClassesInscription(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	/** Classes des cycles et des systèmes actifs. */
	public List<ClasseInscription> lister() {
		return jdbc.sql("SELECT c.id, " + NOM + " AS nom, cy.id AS cycle_id, cy.nom AS cycle, "
				+ "s.id AS systeme_id, s.nom AS systeme "
				+ "FROM classe c "
				+ "JOIN cycle cy ON cy.id = c.cycle_id AND cy.actif "
				+ "JOIN systeme_educatif s ON s.id = cy.systeme_educatif_id AND s.actif "
				+ "ORDER BY s.id, cy.id, c.id")
				.query((ligne, numero) -> new ClasseInscription(
						ligne.getLong("id"), ligne.getString("nom"),
						ligne.getLong("cycle_id"), ligne.getString("cycle"),
						ligne.getLong("systeme_id"), ligne.getString("systeme")))
				.list();
	}

	/** Nom complet d'une classe, vide si elle n'existe pas. */
	public Optional<String> nom(Long classeId) {
		return jdbc.sql("SELECT " + NOM + " FROM classe c WHERE c.id = :id")
				.param("id", classeId)
				.query(String.class)
				.optional();
	}
}
