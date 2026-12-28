package com.savoirplus.accueil.dto;

import java.time.Instant;

/** Résumé d'une leçon, dans la forme attendue par le composant CarteLecon du front-end. */
public record LeconResume(
		long id,
		String titre,
		String chapitre,
		MatiereResume matiere,
		String enseignant,
		int duree,
		int nombreVues,
		Instant datePublication,
		boolean reserveeAbonnes,
		String miniature) {

	public record MatiereResume(String nom, String symbole, String couleur) {
	}
}
