package com.savoirplus.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.auth.dto.ClasseInscription;
import com.savoirplus.auth.dto.InscriptionDemande;
import com.savoirplus.auth.dto.ReponseSession;
import com.savoirplus.socle.erreur.ErreurMetier;

import jakarta.validation.Validator;

/** Utilise la base avec les données de démonstration ; chaque test est annulé à la fin. */
@SpringBootTest
@Transactional
class AuthServiceTests {

	@Autowired
	AuthService service;

	@Autowired
	ClassesInscription classes;

	@Autowired
	Validator validateur;

	private static InscriptionDemande demande(String telephone, long classeId) {
		return new InscriptionDemande("Mballa", "Nadia", "nadia.test@exemple.cm", "Nadia2026!", telephone, classeId);
	}

	@Test
	void inscriptionRenvoieLaClasseAvecSonNom() {
		ReponseSession reponse = service.inscription(demande("6 90 00 00 00", 3));

		assertThat(reponse.jeton()).isNotBlank();
		assertThat(reponse.utilisateur().classe().nom()).isEqualTo("Terminale C");
	}

	@Test
	void inscriptionRefuseUneClasseInconnue() {
		assertThatThrownBy(() -> service.inscription(demande(null, 9999))).isInstanceOf(ErreurMetier.class);
	}

	@Test
	void telephoneFacultatifMaisVerifie() {
		assertThat(validateur.validate(demande(null, 3))).isEmpty();
		assertThat(validateur.validate(demande("690 00 00 00", 3))).isEmpty();
		assertThat(validateur.validate(demande("+237 690000000", 3))).isEmpty();
		assertThat(validateur.validate(demande("12345", 3))).hasSize(1);
	}

	@Test
	void classesRangeesParSystemeEtCycle() {
		assertThat(classes.lister()).extracting(ClasseInscription::systeme).contains("Francophone", "Anglophone");
		assertThat(classes.lister()).allSatisfy(classe -> assertThat(classe.cycle()).isNotBlank());
	}
}
