package com.savoirplus.taxonomie.dto;

import com.savoirplus.taxonomie.entite.Chapitre;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/** Données d'un chapitre échangées avec le front-end. */
public final class ChapitreDto {

	private ChapitreDto() {}

	public record Demande(
			@NotBlank(message = "Le titre est obligatoire.")
			@Size(max = 200, message = "Le titre compte au plus 200 caractères.")
			String titre,

			@NotNull(message = "L'ordre est obligatoire.")
			@Positive(message = "L'ordre doit être supérieur à zéro.")
			Integer ordre,

			@NotBlank(message = "Le statut est obligatoire.")
			@Pattern(regexp = "BROUILLON|PUBLIE", message = "Le statut doit être brouillon ou publié.")
			String statut,

			@NotNull(message = "Choisis une classe.")
			Long classeId,

			@NotNull(message = "Choisis une matière.")
			Long matiereId) {
	}

	public record Reponse(Long id, String titre, Integer ordre, String statut, Long classeId, Long matiereId) {

		public static Reponse de(Chapitre chapitre) {
			var programme = chapitre.getProgramme().getId();
			return new Reponse(chapitre.getId(), chapitre.getTitre(), chapitre.getOrdre(), chapitre.getStatut(),
					programme.getClasseId(), programme.getMatiereId());
		}
	}
}
