package com.savoirplus.gestionlecons.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PartieVideoRequete(
		@NotNull(message = "L'ordre du chapitre vidéo est obligatoire.")
		@Min(value = 1, message = "L'ordre du chapitre vidéo doit être supérieur ou égal à 1.")
		Integer ordre,

		@NotBlank(message = "Le titre du chapitre vidéo est obligatoire.")
		@Size(max = 200, message = "Le titre du chapitre vidéo ne doit pas dépasser 200 caractères.")
		String titre,

		@NotNull(message = "L'instant du chapitre vidéo est obligatoire.")
		@Min(value = 0, message = "L'instant doit être positif ou nul.")
		Integer instant
) {
}
