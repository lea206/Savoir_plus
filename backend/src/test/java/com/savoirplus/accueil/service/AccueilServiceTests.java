package com.savoirplus.accueil.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.accueil.dto.LeconResume;
import com.savoirplus.accueil.dto.TableauDeBord;
import com.savoirplus.accueil.dto.Vitrine;
import com.savoirplus.socle.erreur.ErreurMetier;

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

	/** Comptes de démonstration : 1 est l'administrateur, 3 l'élève abonné. */
	private static final long ADMIN = 1;
	private static final long ABONNE = 3;

	@Test
	void tableauDeBordMontreLaClasseDeLEleve() {
		TableauDeBord tableau = service.tableauDeBord(ABONNE);

		assertThat(tableau.classe().nom()).isEqualTo("Terminale C");
		assertThat(tableau.classe().systeme()).isEqualTo("Francophone");
		assertThat(tableau.nouveautes()).extracting(LeconResume::id).containsExactly(4L, 3L, 2L, 1L);
		assertThat(tableau.matieres()).filteredOn(m -> m.nom().equals("Mathématiques")).singleElement()
				.satisfies(m -> {
					assertThat(m.terminees()).isEqualTo(1);
					assertThat(m.total()).isEqualTo(3);
				});
	}

	@Test
	void tableauDeBordProposeDeReprendreUneLeconNonTerminee() {
		TableauDeBord tableau = service.tableauDeBord(ABONNE);

		assertThat(tableau.enCours()).singleElement().satisfies(enCours -> {
			assertThat(enCours.lecon().id()).isEqualTo(2);
			assertThat(enCours.position()).isEqualTo(300);
			assertThat(enCours.progression()).isEqualTo(25);
		});
		assertThat(tableau.indicateurs().leconsRegardees()).isEqualTo(2);
		assertThat(tableau.indicateurs().tempsVisionne()).isEqualTo(1290);
		assertThat(tableau.indicateurs().plusTard()).isEqualTo(1);
	}

	@Test
	void laSemaineCommenceLeLundi() {
		String debut = "DATE_TRUNC('week', NOW() AT TIME ZONE 'Africa/Douala') AT TIME ZONE 'Africa/Douala'";
		jdbc.sql("UPDATE progression SET date_maj = " + debut + " WHERE utilisateur_id = 3 AND lecon_id = 1").update();
		jdbc.sql("UPDATE progression SET date_maj = " + debut + " - INTERVAL '1 second' WHERE utilisateur_id = 3 AND lecon_id = 2")
				.update();

		assertThat(service.tableauDeBord(ABONNE).indicateurs().semaine()).isEqualTo(1);
	}

	@Test
	void tableauDeBordRefuseUnAdministrateurEtUnCompteDesactive() {
		assertThatThrownBy(() -> service.tableauDeBord(ADMIN)).isInstanceOf(ErreurMetier.class);

		jdbc.sql("UPDATE utilisateur SET actif = FALSE WHERE id = ?").param(ABONNE).update();
		assertThatThrownBy(() -> service.tableauDeBord(ABONNE)).isInstanceOf(ErreurMetier.class);
	}
}
