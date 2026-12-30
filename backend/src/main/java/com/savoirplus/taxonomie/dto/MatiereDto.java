package com.savoirplus.taxonomie.dto;

import java.util.List;
import java.util.Set;

import com.savoirplus.taxonomie.entite.Matiere;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Données d'une matière échangées avec le front-end. */
public final class MatiereDto {

	private MatiereDto() {}

	public record Demande(
			@NotBlank(message = "Le nom est obligatoire.")
			@Size(max = 100, message = "Le nom compte au plus 100 caractères.")
			String nom,

			@NotBlank(message = "Le symbole est obligatoire.")
			@Size(max = 20, message = "Le symbole compte au plus 20 caractères.")
			String symbole,

			@NotBlank(message = "La couleur est obligatoire.")
			@Pattern(regexp = "#[0-9A-Fa-f]{6}", message = "La couleur doit avoir la forme #2563EB.")
			String couleur,

			@NotEmpty(message = "Choisis au moins une classe.")
			Set<@NotNull Long> classeIds) {
	}

	public record Reponse(Long id, String nom, String symbole, String couleur, List<Long> classeIds) {

		public static Reponse de(Matiere matiere, List<Long> classeIds) {
			return new Reponse(matiere.getId(), matiere.getNom(), matiere.getSymbole(), matiere.getCouleur(), classeIds);
		}
	}
}
