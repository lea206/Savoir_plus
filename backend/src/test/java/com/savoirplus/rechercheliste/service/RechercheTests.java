package com.savoirplus.rechercheliste.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.savoirplus.rechercheliste.dto.ResultatRechercheDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;

/** Recherche (écran 15), sur les données de démonstration. */
@SpringBootTest
@Transactional
class RechercheTests {

	@Autowired
	private RechercheListeService service;
	@Autowired
	private JdbcClient jdbc;

	@Test
	void neMontreQueLesLeconsPubliees() {
		long masquees = jdbc.sql("SELECT COUNT(*) FROM lecon WHERE statut = 'MASQUEE'").query(Long.class).single();
		assertThat(masquees).isPositive();
		assertThat(service.rechercher("", null, null, 0, 50).resultats())
				.isNotEmpty().extracting(ResultatRechercheDto::statut).containsOnly("PUBLIEE");
	}
}
