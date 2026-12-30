package com.savoirplus.gestionlecons.dto;

import java.util.List;

public record ReferentielsLeconsDto(
		List<SystemeItem> systemes,
		List<CycleItem> cycles,
		List<ClasseItem> classes,
		List<MatiereItem> matieres,
		List<ClasseMatiereItem> classeMatieres,
		List<ChapitreItem> chapitres,
		List<EnseignantDto> enseignants
) {
	public record SystemeItem(Long id, String code, String nom) {
	}

	public record CycleItem(Long id, String nom, Long systemeId) {
	}

	/** libelle : nom lisible de la classe, par exemple « Terminale C » ou « Form 5 ». */
	public record ClasseItem(Long id, String nom, String serie, String libelle, Long cycleId) {
	}

	public record MatiereItem(Long id, String nom, String symbole, String couleur) {
	}

	/** Une matière est enseignée dans une classe (table classe_matiere). */
	public record ClasseMatiereItem(Long classeId, Long matiereId) {
	}

	public record ChapitreItem(Long id, String titre, Integer ordre, Long classeId, Long matiereId) {
	}
}
