package com.savoirplus.catalogue.dto;

import java.time.Instant;
import java.util.List;

/**
 * Objets JSON renvoyés par l'API du catalogue.
 * Le catalogue ne possède aucune entité Java : ce sont de simples objets de lecture,
 * remplis par des requêtes SQL en lecture seule ou par les services des autres modules.
 */
public final class CatalogueDtos {

	private CatalogueDtos() {
	}

	/** Résumé d'une matière (nom, symbole comme « ∫ », couleur hexadécimale). */
	public record MatiereInfo(long id, String nom, String symbole, String couleur) {
	}

	/** Les champs matière attendus dans le composant CarteLecon du socle. */
	public record MatiereResume(String nom, String symbole, String couleur) {
	}

	/**
	 * Une leçon publiée, au format attendu par le composant CarteLecon du front-end.
	 * progression : avancement de l'élève de 0 à 100, ou null s'il n'a pas commencé la leçon.
	 */
	public record LeconCarte(
			long id,
			String titre,
			String chapitre,
			MatiereResume matiere,
			String enseignant,
			int duree,
			int nombreVues,
			Instant datePublication,
			boolean reserveeAbonnes,
			String miniature,
			int ordre,
			Integer progression) {
	}

	/**
	 * Une classe et son rang dans l'arborescence.
	 * nom : libellé affiché, par exemple « Terminale C » (compatible avec le menu de l'inscription).
	 * nomClasse : nom brut de la table classe, par exemple « Terminale ».
	 * serie : série brute, par exemple « Série C », ou null.
	 */
	public record ClasseInfo(
			long id,
			String nom,
			String nomClasse,
			String serie,
			String monogramme,
			long cycleId,
			String cycleNom,
			long systemeId,
			String systemeNom,
			String systemeCode,
			int nombreMatieres,
			long nombreLecons,
			boolean estMaClasse) {
	}

	/** Matière d'une classe avec le nombre de chapitres/leçons publiés et la progression de l'élève. */
	public record MatiereClasse(
			long id,
			String nom,
			String symbole,
			String couleur,
			int nombreChapitres,
			int nombreLecons,
			int progression) {
	}

	/** Écran 07 : point d'entrée de l'exploration. maClasse vaut null pour un visiteur sans classe. */
	public record ExplorationReponse(
			boolean connecte,
			ClasseInfo maClasse,
			List<MatiereClasse> matieresPopulaires,
			List<LeconCarte> leconsPlusVues) {
	}

	/** Système éducatif actif et ses compteurs réels (écran 08, liste publique des systèmes). */
	public record SystemeItem(
			long id,
			String code,
			String nom,
			String langue,
			int nombreCycles,
			int nombreClasses,
			long nombreLecons,
			boolean estMonSysteme) {
	}

	/** Cycle actif d'un système (écran 09, liste publique des cycles). */
	public record CycleItem(
			long id,
			String nom,
			int ordre,
			long systemeId,
			int nombreClasses,
			long nombreLecons) {
	}

	/** Écran 09 : le système choisi, ses cycles actifs et toutes ses classes (filtrables côté écran). */
	public record ClassesSystemeReponse(
			SystemeItem systeme,
			List<CycleItem> cycles,
			List<ClasseInfo> classes) {
	}

	/** Écran 10 : les matières rattachées à une classe. */
	public record MatieresClasseReponse(
			ClasseInfo classe,
			boolean connecte,
			long nombreLecons,
			List<MatiereClasse> matieres) {
	}

	/**
	 * Un chapitre publié et l'avancement de l'élève dedans.
	 * etat : TERMINE, EN_COURS ou PAS_COMMENCE.
	 */
	public record ChapitreItem(
			long id,
			String titre,
			int ordre,
			int nombreLecons,
			int terminees,
			int taux,
			String etat) {
	}

	/** Écran 11 : les chapitres publiés d'une matière dans une classe donnée. */
	public record ChapitresReponse(
			MatiereInfo matiere,
			ClasseInfo classe,
			boolean connecte,
			long nombreLecons,
			int progression,
			List<ChapitreItem> chapitres) {
	}

	/** Écran 12 : les leçons publiées d'un chapitre publié, dans l'ordre du programme. */
	public record LeconsChapitreReponse(
			MatiereInfo matiere,
			ClasseInfo classe,
			long chapitreId,
			String chapitreTitre,
			int chapitreOrdre,
			int nombreLecons,
			int nombreGratuites,
			int nombreAbonnes,
			long dureeTotale,
			Long premiereLeconId,
			List<LeconCarte> lecons) {
	}
}
