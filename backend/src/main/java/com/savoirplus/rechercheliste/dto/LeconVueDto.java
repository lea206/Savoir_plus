package com.savoirplus.rechercheliste.dto;

import java.time.OffsetDateTime;

/** Une leçon déjà regardée. progression va de 0 à 100. */
public record LeconVueDto(long leconId, String titre, String chapitre, String matiere, String symbole, String couleur,
		String miniature, int duree, boolean reserveeAbonnes, int progression, boolean terminee, OffsetDateTime date) {
}
