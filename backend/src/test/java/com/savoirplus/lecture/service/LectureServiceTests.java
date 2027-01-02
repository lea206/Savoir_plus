package com.savoirplus.lecture.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.pilotage.dto.Moderation.Regles;
import com.savoirplus.pilotage.service.ModerationService;
import com.savoirplus.socle.erreur.ErreurMetier;

/** Élève 2 sans abonnement, élève 3 abonné ; la leçon 1 est gratuite, la leçon 2 réservée. */
@SpringBootTest
@Transactional
class LectureServiceTests {

	@Autowired
	LectureService lecture;
	@Autowired
	ModerationService moderation;
	@Autowired
	JetonMedia jetons;
	@Autowired
	JdbcClient jdbc;

	private void abonnement(String statut, String fin) {
		jdbc.sql("DELETE FROM paiement WHERE abonnement_id IN (SELECT id FROM abonnement WHERE utilisateur_id = 2)").update();
		jdbc.sql("DELETE FROM abonnement WHERE utilisateur_id = 2").update();
		if (statut != null) {
			jdbc.sql("INSERT INTO abonnement (montant, date_debut, date_fin, statut, formule_id, utilisateur_id) "
					+ "SELECT prix, CURRENT_DATE - 30, CURRENT_DATE + " + fin + ", '" + statut + "', id, 2 FROM formule LIMIT 1").update();
		}
	}

	@Test
	void leconReserveeSelonLAbonnement() {
		abonnement(null, null);
		assertThat(lecture.obtenirDetailsLecon(1L, 2L).accesAutorise()).isTrue();
		assertThat(lecture.obtenirDetailsLecon(2L, 2L).accesAutorise()).isFalse();
		assertThatThrownBy(() -> lecture.enregistrerProgression(2L, 2L, 10, null)).isInstanceOf(ErreurMetier.class);

		abonnement("ACTIF", "10");
		assertThat(lecture.obtenirDetailsLecon(2L, 2L).accesAutorise()).isTrue();
		abonnement("RESILIE", "0");
		assertThat(lecture.obtenirDetailsLecon(2L, 2L).accesAutorise()).isTrue();
		abonnement("ACTIF", "(-1)");
		assertThat(lecture.obtenirDetailsLecon(2L, 2L).accesAutorise()).isFalse();
		abonnement("EN_ATTENTE", "10");
		assertThat(lecture.obtenirDetailsLecon(2L, 2L).accesAutorise()).isFalse();
	}

	@Test
	void jetonDeLectureLieALaLeconEtAUtilisateur() {
		String jeton = jetons.creer(1L, 2L);
		assertThat(jetons.verifier(1L, jeton)).contains(2L);
		assertThat(jetons.verifier(2L, jeton)).isEmpty();
		assertThat(jetons.verifier(1L, jeton.replaceFirst("^2", "3"))).isEmpty();
		assertThat(jetons.verifier(1L, null)).isEmpty();
		assertThat(jetons.verifier(1L, "a.b.c")).isEmpty();
	}

	@Test
	void videoReserveeRefuseeMemeAvecUnJeton() {
		abonnement(null, null);
		assertThatThrownBy(() -> lecture.video(2L, jetons.creer(2L, 2L))).hasMessageContaining("abonnés");
	}

	@Test
	void compteUneVueEtLeTempsRegarde() {
		jdbc.sql("DELETE FROM progression WHERE utilisateur_id = 2").update();
		int vues = lecture.obtenirDetailsLecon(1L, 2L).nombreVues();
		lecture.enregistrerProgression(1L, 2L, 10, "Téléphone");
		lecture.enregistrerProgression(1L, 2L, 20, "Téléphone");
		lecture.enregistrerProgression(1L, 2L, 600, "Téléphone");
		assertThat(jdbc.sql("SELECT nombre_vues FROM lecon WHERE id = 1").query(Integer.class).single()).isEqualTo(vues + 1);
	}

	@Test
	void progressionDUneMatiere() {
		assertThat(lecture.calculerTauxProgressionMatiere(3L, 3, 1)).isBetween(33.0, 34.0);
		assertThat(lecture.calculerTauxProgressionMatiere(3L, 999, 1)).isZero();
	}

	@ParameterizedTest
	@ValueSource(strings = { "Rejoins https://exemple.org", "va sur monsite.com", "appelle 699 12 34 56", "+237 6 99 12 34 56" })
	void refuseLiensEtNumeros(String texte) {
		assertThatThrownBy(() -> lecture.ajouterCommentaire(1L, 2L, texte)).isInstanceOf(ErreurMetier.class);
	}

	@ParameterizedTest
	@ValueSource(strings = { "La limite vaut 123456789012 ?", "En 1960, f(x)=2.5x. Merci", "Merci.Et la suite ?" })
	void accepteUnCommentaireNormal(String texte) {
		assertThat(lecture.ajouterCommentaire(1L, 2L, texte).statut()).isEqualTo("PUBLIE");
	}

	@Test
	void attendLaValidationSiLaRegleEstActive() {
		moderation.enregistrer(new Regles(3, true, true, true));
		long id = lecture.ajouterCommentaire(1L, 2L, "Merci beaucoup").id();
		assertThat(lecture.listerCommentaires(1L, 2L)).anyMatch(c -> c.id() == id);
		assertThat(lecture.listerCommentaires(1L, 3L)).noneMatch(c -> c.id() == id);
	}
}
