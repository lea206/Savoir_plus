package com.savoirplus.utilisateurs.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.savoirplus.utilisateurs.dto.FicheUtilisateur.Ligne;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;

/** Liste filtrée des utilisateurs (écran 24), sur les données de démonstration. */
@SpringBootTest
@Transactional
class ListeUtilisateursTests {

	@Autowired
	private UtilisateursService utilisateurs;
	@Autowired
	private JdbcClient jdbc;

	@Test
	void sansFiltreDonneToutLeMonde() {
		var liste = utilisateurs.lister(null, null, null, null, 0, 1000);
		assertThat(liste.content()).hasSize((int) liste.totaux().comptes());
		assertThat(liste.totaux().eleves() + liste.totaux().admins()).isEqualTo(liste.totaux().comptes());
	}

	@Test
	void filtreParRoleEtParRecherche() {
		assertThat(utilisateurs.lister("", "ADMIN", null, null, 0, 50).content())
				.isNotEmpty().extracting(Ligne::role).containsOnly("ADMIN");
		assertThat(utilisateurs.lister("ELEVE.GRATUIT@", "", null, null, 0, 50).content())
				.extracting(Ligne::courriel).containsExactly("eleve.gratuit@savoirplus.cm");
	}

	@Test
	void unPourcentageNestPasUnJoker() {
		assertThat(utilisateurs.lister("%", null, null, null, 0, 50).content()).isEmpty();
	}

	@Test
	void filtreLesComptesDesactives() {
		jdbc.sql("UPDATE utilisateur SET actif = FALSE WHERE courriel = 'eleve.gratuit@savoirplus.cm'").update();
		assertThat(utilisateurs.lister(null, null, null, false, 0, 50).content())
				.extracting(Ligne::courriel).contains("eleve.gratuit@savoirplus.cm");
		assertThat(utilisateurs.lister(null, null, null, true, 0, 50).content())
				.extracting(Ligne::courriel).doesNotContain("eleve.gratuit@savoirplus.cm");
	}

	@Test
	void decoupeEnPages() {
		var page = utilisateurs.lister(null, null, null, null, 1, 1);
		assertThat(page.content()).hasSize(1);
		assertThat(page.totalPages()).isEqualTo((int) page.totalElements());
	}
}
