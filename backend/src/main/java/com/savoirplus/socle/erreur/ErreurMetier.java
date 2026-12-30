package com.savoirplus.socle.erreur;

import org.springframework.http.HttpStatus;

/**
 * Erreur prévue, dont le message est affiché à l'utilisateur. À lancer depuis un service :
 * throw ErreurMetier.introuvable("Leçon introuvable");
 */
public class ErreurMetier extends RuntimeException {

	private final HttpStatus statut;

	public ErreurMetier(HttpStatus statut, String message) {
		super(message);
		this.statut = statut;
	}

	/** 400 : demande invalide. */
	public static ErreurMetier invalide(String message) {
		return new ErreurMetier(HttpStatus.BAD_REQUEST, message);
	}

	/** 403 : action interdite, par exemple une leçon réservée aux abonnés. */
	public static ErreurMetier interdit(String message) {
		return new ErreurMetier(HttpStatus.FORBIDDEN, message);
	}

	/** 404 : élément introuvable. */
	public static ErreurMetier introuvable(String message) {
		return new ErreurMetier(HttpStatus.NOT_FOUND, message);
	}

	/** 409 : conflit, par exemple un courriel déjà utilisé. */
	public static ErreurMetier conflit(String message) {
		return new ErreurMetier(HttpStatus.CONFLICT, message);
	}

	public HttpStatus getStatut() {
		return statut;
	}
}
