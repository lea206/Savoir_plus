package com.savoirplus.accueil.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.accueil.dto.LeconResume;
import com.savoirplus.accueil.dto.Vitrine;

/** Utilise la base avec les données de démonstration ; chaque test est annulé à la fin. */
@SpringBootTest
@Transactional
class AccueilServiceTests {

	@Autowired
	AccueilService service;

	@Autowired
	JdbcClient jdbc;

	@Test
	void montreLesTroisDernieresLecons() {
		Vitrine vitrine = service.vitrine();

		assertThat(vitrine.nombreLecons()).isGreaterThanOrEqualTo(3);
		assertThat(vitrine.lecons()).hasSize(3)
				.isSortedAccordingTo((a, b) -> b.datePublication().compareTo(a.datePublication()));
		assertThat(vitrine.lecons()).allSatisfy(lecon -> assertThat(lecon.matiere().nom()).isNotBlank());
	}

	@Test
	void cacheLesLeconsNonPubliees() {
		Vitrine avant = service.vitrine();
		LeconResume premiere = avant.lecons().get(0);
		jdbc.sql("UPDATE lecon SET statut = 'MASQUEE' WHERE id = ?").param(premiere.id()).update();

		Vitrine apres = service.vitrine();

		assertThat(apres.nombreLecons()).isEqualTo(avant.nombreLecons() - 1);
		assertThat(apres.lecons()).extracting(LeconResume::id).doesNotContain(premiere.id());
	}

	@Test
	void cacheLesSystemesEtLesFormulesInactifs() {
		Vitrine avant = service.vitrine();
		jdbc.sql("UPDATE systeme_educatif SET actif = FALSE").update();
		jdbc.sql("UPDATE formule SET active = FALSE WHERE id = ?").param(avant.formules().get(0).id()).update();

		Vitrine apres = service.vitrine();

		assertThat(apres.nombreSystemes()).isZero();
		assertThat(apres.nombreClasses()).isZero();
		assertThat(apres.nombreLecons()).isZero();
		assertThat(apres.lecons()).isEmpty();
		assertThat(apres.formules()).hasSize(avant.formules().size() - 1);
	}
}
