package com.savoirplus.pilotage.dto;

import java.time.OffsetDateTime;
import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Écran 35 : modération des commentaires. */
public final class Moderation {

	private Moderation() {
	}

	public enum Onglet { SIGNALES, MASQUES, TRAITES }

	public enum Action { GARDER, MASQUER }

	public record Resume(long aTraiter, long masques, long publies, long traites) {
	}

	/** motif : le plus fréquent, nul si le commentaire attend seulement sa validation. */
	public record CommentaireModere(long id, String texte, String statut, OffsetDateTime date,
			long auteurId, String auteur, long leconId, String lecon, String matiere,
			String motif, int signalements) {
	}

	public record Decision(@NotNull(message = "L'action est obligatoire.") Action action) {
	}

	public record Regles(
			@NotNull @Min(value = 1, message = "Le seuil est d'au moins 1.")
			@Max(value = 100, message = "Le seuil est d'au plus 100.") Integer seuilSignalements,
			@NotNull Boolean bloquerLiensExternes,
			@NotNull Boolean filtrerNumeros,
			@NotNull Boolean validerAvantPublication) {
	}

	public record Page(Resume resume, List<CommentaireModere> commentaires) {
	}
}
