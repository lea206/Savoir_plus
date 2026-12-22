package com.savoirplus.socle.erreur;

import java.util.Map;

/**
 * Réponse JSON de toutes les erreurs de l'API.
 * champs contient un message par champ de formulaire invalide ; il est vide sinon.
 */
public record ErreurApi(int statut, String message, Map<String, String> champs) {

	public ErreurApi(int statut, String message) {
		this(statut, message, Map.of());
	}
}
