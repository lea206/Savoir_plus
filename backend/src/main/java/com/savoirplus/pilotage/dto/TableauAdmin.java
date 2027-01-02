package com.savoirplus.pilotage.dto;

import java.time.OffsetDateTime;
import java.util.List;

/** Écran 22 : tableau de bord de l'administrateur. */
public record TableauAdmin(Indicateurs indicateurs, List<Point> activite, List<LeconRecente> dernieresLecons,
		List<Evenement> evenements) {

	/** Montants en FCFA. Les leçons gratuites et réservées comptent les leçons publiées. */
	public record Indicateurs(long eleves, long nouveauxElevesMois, long leconsPubliees, long publieesSemaine,
			long abonnesActifs, long revenuMois, long revenuMoisPrecedent, long brouillons, long aModerer,
			long gratuites, long reservees, long systemes, long classes, long formules, long admins) {
	}

	/** jour : date ISO du jour ou du premier jour du mois. */
	public record Point(String jour, long lecons, long eleves) {
	}

	public record LeconRecente(long id, String titre, String classe, String matiere, String symbole, String couleur,
			String statut, int vues, OffsetDateTime modifiee) {
	}

	/** type : LECON, SIGNALEMENT, ABONNEMENT ou INSCRIPTION. */
	public record Evenement(String type, String texte, OffsetDateTime date) {
	}
}
