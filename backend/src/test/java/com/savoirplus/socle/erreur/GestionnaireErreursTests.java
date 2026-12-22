package com.savoirplus.socle.erreur;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

class GestionnaireErreursTests {

	record Demande(@NotBlank(message = "Le nom est obligatoire.") String nom) {
	}

	@RestController
	static class ControleurDeTest {
		@GetMapping("/introuvable")
		void introuvable() {
			throw ErreurMetier.introuvable("Leçon introuvable");
		}

		@GetMapping("/refuse")
		void refuse() {
			throw new AccessDeniedException("interne");
		}

		@GetMapping("/panne")
		void panne() {
			throw new IllegalStateException("détail secret");
		}

		@PostMapping("/valider")
		void valider(@Valid @RequestBody Demande demande) {
		}
	}

	private final MockMvc mvc = MockMvcBuilders.standaloneSetup(new ControleurDeTest())
			.setControllerAdvice(new GestionnaireErreurs()).build();

	@Test
	void erreurMetier() throws Exception {
		mvc.perform(get("/introuvable")).andExpect(status().isNotFound())
				.andExpect(jsonPath("$.statut").value(404))
				.andExpect(jsonPath("$.message").value("Leçon introuvable"));
	}

	@Test
	void accesRefuse() throws Exception {
		mvc.perform(get("/refuse")).andExpect(status().isForbidden())
				.andExpect(jsonPath("$.message").value("Accès refusé."));
	}

	@Test
	void erreurImprevueSansDetail() throws Exception {
		mvc.perform(get("/panne")).andExpect(status().isInternalServerError())
				.andExpect(content().string(not(containsString("secret"))));
	}

	@Test
	void champInvalide() throws Exception {
		mvc.perform(post("/valider").contentType(MediaType.APPLICATION_JSON).content("{\"nom\":\"\"}"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.champs.nom").value("Le nom est obligatoire."));
	}

	@Test
	void jsonIllisible() throws Exception {
		mvc.perform(post("/valider").contentType(MediaType.APPLICATION_JSON).content("{"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.message").value("La demande est invalide."));
	}
}
