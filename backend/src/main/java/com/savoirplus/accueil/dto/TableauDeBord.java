package com.savoirplus.accueil.dto;

import java.util.List;

/** Tableau de bord de l'élève connecté (écran 06). */
public record TableauDeBord(
		Classe classe,
		Indicateurs indicateurs,
		List<MatiereSuivie> matieres,
		List<LeconResume> nouveautes,
		List<LeconEnCours> enCours) {

	public record Classe(long id, String nom, String systeme) {
	}

	/** tempsVisionne est en secondes ; la semaine commence le lundi, heure de Douala. */
	public record Indicateurs(int leconsRegardees, long tempsVisionne, int plusTard, int semaine, int objectif) {
	}

	/** Matière de la classe : leçons terminées sur leçons publiées. */
	public record MatiereSuivie(long id, String nom, String symbole, String couleur, int terminees, int total) {
	}

	/** Leçon commencée mais pas terminée ; progression de 0 à 100. */
	public record LeconEnCours(LeconResume lecon, int position, int progression) {
	}
}
