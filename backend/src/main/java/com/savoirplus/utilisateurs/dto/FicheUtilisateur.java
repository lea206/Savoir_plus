package com.savoirplus.utilisateurs.dto;

import java.time.LocalDate;
import java.time.OffsetDateTime;

/** Données calculées d'un utilisateur, pour son profil (écran 17) et sa fiche (écran 25). */
public final class FicheUtilisateur {

	private FicheUtilisateur() {
	}

	/** abonnement et finAbonnement sont nuls sans abonnement en cours. */
	public record Resume(String classe, String systeme, String abonnement, LocalDate finAbonnement,
			int leconsVues, int leconsTerminees, long tempsVisionne, int commentaires) {
	}

	public record Paiement(long id, String reference, String formule, int montant, String operateur,
			String statut, OffsetDateTime date) {
	}

	/** Ligne de l'écran 24. abonnement est nul sans abonnement en cours. */
	public record Ligne(long id, String nom, String prenom, String courriel, String role, boolean actif,
			String classe, String abonnement, LocalDate dateInscription) {
	}

	/** Chiffres de toute la plateforme, sans tenir compte des filtres. */
	public record Totaux(long comptes, long actifs, long abonnes, long suspendus, long eleves, long admins) {
	}

	public record Liste(java.util.List<Ligne> content, long totalElements, int totalPages, int number, int size,
			Totaux totaux) {
	}

	public record Commentaire(long id, String texte, String statut, OffsetDateTime date, long leconId, String lecon) {
	}
}
