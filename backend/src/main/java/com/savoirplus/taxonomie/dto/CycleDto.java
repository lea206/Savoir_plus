package com.savoirplus.taxonomie.dto;

import com.savoirplus.taxonomie.entite.Cycle;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/** Données d'un cycle échangées avec le front-end. */
public final class CycleDto {

	private CycleDto() {}

	public record Demande(
			@NotBlank(message = "Le nom est obligatoire.")
			@Size(max = 100, message = "Le nom compte au plus 100 caractères.")
			String nom,

			@NotNull(message = "L'ordre est obligatoire.")
			@Positive(message = "L'ordre doit être supérieur à zéro.")
			Integer ordre,

			@NotNull(message = "Choisis un système éducatif.")
			Long systemeId,

			boolean actif) {
	}

	public record Reponse(Long id, String nom, Integer ordre, Long systemeId, String systemeNom, boolean actif) {

		public static Reponse de(Cycle cycle) {
			return new Reponse(cycle.getId(), cycle.getNom(), cycle.getOrdre(),
					cycle.getSystemeEducatif().getId(), cycle.getSystemeEducatif().getNom(), cycle.isActif());
		}
	}
}
