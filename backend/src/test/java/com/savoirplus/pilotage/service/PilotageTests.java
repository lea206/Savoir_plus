package com.savoirplus.pilotage.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.pilotage.dto.Moderation.Action;
import com.savoirplus.pilotage.dto.Moderation.CommentaireModere;
import com.savoirplus.pilotage.dto.Moderation.Onglet;
import com.savoirplus.pilotage.dto.Moderation.Regles;
import com.savoirplus.pilotage.dto.Statistiques;
import com.savoirplus.pilotage.dto.TableauAdmin;
import com.savoirplus.socle.erreur.ErreurMetier;

/** Données de démonstration : le commentaire 2 est signalé, le 4 attend sa validation. */
@SpringBootTest
@Transactional
class PilotageTests {

	@Autowired
	ModerationService moderation;
	@Autowired
	PilotageService pilotage;
	@Autowired
	StatistiquesService statistiques;
	@Autowired
	JdbcClient jdbc;

	private String statut(long id) {
		return jdbc.sql("SELECT statut FROM commentaire WHERE id = ?").param(id).query(String.class).single();
	}

	@Test
	void listeLesCommentairesATraiter() {
		assertThat(moderation.lister(Onglet.SIGNALES).commentaires()).extracting(CommentaireModere::id)
				.containsExactlyInAnyOrder(2L, 4L);
		assertThat(moderation.lister(Onglet.SIGNALES).resume().aTraiter()).isEqualTo(2);
	}

	@Test
	void masquerPuisGarder() {
		moderation.decider(2, Action.MASQUER);
		assertThat(statut(2)).isEqualTo("MASQUE");
		assertThat(moderation.lister(Onglet.MASQUES).commentaires()).extracting(CommentaireModere::id).contains(2L);
		assertThat(moderation.lister(Onglet.SIGNALES).commentaires()).extracting(CommentaireModere::id).doesNotContain(2L);

		moderation.decider(2, Action.GARDER);
		assertThat(statut(2)).isEqualTo("PUBLIE");
		assertThat(moderation.lister(Onglet.TRAITES).commentaires()).extracting(CommentaireModere::id).containsExactly(2L);
	}

	@Test
	void supprimerRetireAussiLesSignalements() {
		moderation.supprimer(2);
		assertThat(jdbc.sql("SELECT COUNT(*) FROM signalement WHERE commentaire_id = 2").query(Long.class).single()).isZero();
		assertThatThrownBy(() -> moderation.supprimer(2)).isInstanceOf(ErreurMetier.class);
	}

	@Test
	void masqueAutomatiquementAuSeuil() {
		moderation.enregistrer(new Regles(2, true, true, false));
		pilotage.signalerCommentaire(1L, 2L, "SPAM");
		assertThat(statut(1)).isEqualTo("PUBLIE");
		pilotage.signalerCommentaire(1L, 4L, "SPAM");
		assertThat(statut(1)).isEqualTo("MASQUE");
		assertThatThrownBy(() -> pilotage.signalerCommentaire(1L, 4L, "SPAM")).isInstanceOf(ErreurMetier.class);
	}

	@ParameterizedTest
	@ValueSource(ints = { 7, 14, 30, 365 })
	void chaquePeriodeDonneTousSesPoints(int jours) {
		int attendu = jours == 365 ? 12 : jours;
		TableauAdmin tableau = statistiques.tableauDeBord(jours);
		Statistiques stats = statistiques.statistiques(jours);
		assertThat(tableau.activite()).hasSize(attendu);
		assertThat(stats.evolution()).hasSize(attendu);
	}

	@Test
	void compteLActiviteDuJour() {
		jdbc.sql("UPDATE progression SET date_maj = NOW()").update();
		TableauAdmin tableau = statistiques.tableauDeBord(7);
		assertThat(tableau.activite().get(6).lecons()).isEqualTo(3);
		assertThat(tableau.activite().get(6).eleves()).isEqualTo(2);
		assertThat(tableau.indicateurs().aModerer()).isEqualTo(2);
		assertThat(tableau.evenements()).isNotEmpty();
	}

	@Test
	void refuseUnePeriodeInconnue() {
		assertThatThrownBy(() -> statistiques.statistiques(5)).isInstanceOf(ErreurMetier.class);
	}
}
