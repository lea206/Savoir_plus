package com.savoirplus.gestionlecons.dto;

import com.savoirplus.gestionlecons.entite.StatutLecon;
import java.time.OffsetDateTime;
import java.util.List;

public record LeconDetailDto(
		Long id,
		String titre,
		String description,
		String fichierVideo,
		String miniature,
		Integer duree,
		Integer ordre,
		List<String> motsCles,
		List<String> objectifs,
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
		Long cycleId,
		String cycleNom,
		Long systemeId,
		String systemeNom,
		Long adminId,
		EnseignantDto enseignant,
		List<FichierJointDto> fichiersJoints,
		List<PartieVideoDto> parties,
		List<VersionVideoDto> versions,
		List<HistoriqueModificationDto> historique
) {
}
