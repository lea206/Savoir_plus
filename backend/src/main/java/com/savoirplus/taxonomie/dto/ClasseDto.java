package com.savoirplus.taxonomie.dto;

import com.savoirplus.taxonomie.entite.Classe;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/** Données d'une classe échangées avec le front-end. */
public final class ClasseDto {

	private ClasseDto() {}

	public record Demande(
			@NotBlank(message = "Le nom est obligatoire.")
			@Size(max = 100, message = "Le nom compte au plus 100 caractères.")
			String nom,

			@Size(max = 50, message = "La série compte au plus 50 caractères.")
			String serie,

			@NotNull(message = "L'ordre est obligatoire.")
			@Positive(message = "L'ordre doit être supérieur à zéro.")
			Integer ordre,

			@NotNull(message = "Choisis un cycle.")
			Long cycleId) {
	}

	public record Reponse(Long id, String nom, String serie, Integer ordre,
			Long cycleId, String cycleNom, Long systemeId, String systemeNom) {

		public static Reponse de(Classe classe) {
			var cycle = classe.getCycle();
			var systeme = cycle.getSystemeEducatif();
			return new Reponse(classe.getId(), classe.getNom(), classe.getSerie(), classe.getOrdre(),
					cycle.getId(), cycle.getNom(), systeme.getId(), systeme.getNom());
		}
	}
}
