package com.savoirplus.taxonomie.dto;

import com.savoirplus.taxonomie.entite.SystemeEducatif;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Données d'un système éducatif échangées avec le front-end. */
public final class SystemeDto {

	private SystemeDto() {}

	/** Ce que le navigateur envoie pour ajouter ou modifier. */
	public record Demande(
			@NotBlank(message = "Le code est obligatoire.")
			@Size(max = 10, message = "Le code compte au plus 10 caractères.")
			String code,

			@NotBlank(message = "Le nom est obligatoire.")
			@Size(max = 100, message = "Le nom compte au plus 100 caractères.")
			String nom,

			@NotBlank(message = "La langue est obligatoire.")
			@Pattern(regexp = "FRANCAIS|ANGLAIS", message = "La langue doit être le français ou l'anglais.")
			String langue,

			boolean actif) {
	}

	/** Ce que le serveur renvoie. */
	public record Reponse(Long id, String code, String nom, String langue, boolean actif) {

		public static Reponse de(SystemeEducatif systeme) {
			return new Reponse(systeme.getId(), systeme.getCode(), systeme.getNom(),
					systeme.getLangue(), systeme.isActif());
		}
	}
}
