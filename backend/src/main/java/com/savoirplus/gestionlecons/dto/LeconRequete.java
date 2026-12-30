package com.savoirplus.gestionlecons.dto;

import com.savoirplus.gestionlecons.entite.StatutLecon;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record LeconRequete(
		@NotBlank(message = "Le titre de la leçon est obligatoire.")
		@Size(max = 200, message = "Le titre ne doit pas dépasser 200 caractères.")
		String titre,

		String description,

		@NotNull(message = "La durée est obligatoire.")
		@Min(value = 1, message = "La durée doit être supérieure à 0.")
		Integer duree,

		@NotNull(message = "L'ordre dans le chapitre est obligatoire.")
		@Min(value = 1, message = "L'ordre doit être supérieur à 0.")
		Integer ordre,

		List<String> motsCles,

		List<String> objectifs,

		@NotNull(message = "Le statut est obligatoire.")
		StatutLecon statut,

		@NotNull(message = "L'accès abonné doit être précisé.")
		Boolean reserveeAbonnes,

		@NotNull(message = "Le chapitre est obligatoire.")
		Long chapitreId,

		Long enseignantId,

		@Size(max = 150, message = "Le nom de l'enseignant ne doit pas dépasser 150 caractères.")
		String enseignantNom,

		@Size(max = 150, message = "La fonction de l'enseignant ne doit pas dépasser 150 caractères.")
		String enseignantFonction,

		List<@Valid PartieVideoRequete> parties
) {
}
