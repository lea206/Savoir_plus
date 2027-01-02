package com.savoirplus.pilotage.dto;

import java.util.List;

/** Écran 23 : statistiques. Les pourcentages vont de 0 à 100. */
public record Statistiques(Chiffres chiffres, List<Point> evolution, List<Part> vuesParMatiere,
		List<LeconVue> plusVues, List<Part> elevesParClasse, List<Part> qualites, List<Part> appareils) {

	/** tauxResiliation : abonnements résiliés parmi ceux encore valables. */
	public record Chiffres(long leconsSuivies, long tempsVisionne, long elevesActifs, double tauxResiliation) {
	}

	public record Point(String jour, long lecons, long inscriptions) {
	}

	public record Part(String nom, long valeur) {
	}

	public record LeconVue(long id, String titre, String matiere, String symbole, String couleur, int vues,
			int vueJusquAuBout) {
	}
}
