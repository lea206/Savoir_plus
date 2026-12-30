package com.savoirplus.gestionlecons.dto;

import com.savoirplus.gestionlecons.entite.StatutLecon;
import java.time.OffsetDateTime;

public record LeconResumeDto(
		Long id,
		String titre,
		String description,
		String miniature,
		Integer duree,
		Integer ordre,
		StatutLecon statut,
		boolean reserveeAbonnes,
		OffsetDateTime dateCreation,
		OffsetDateTime datePublication,
		OffsetDateTime derniereModification,
		int nombreVues,
		Long chapitreId,
		String chapitreTitre,
		Integer chapitreOrdre,
		Long matiereId,
		String matiereNom,
		String matiereSymbole,
		String matiereCouleur,
		Long classeId,
		String classeNom,
		String enseignantNom
) {
}
