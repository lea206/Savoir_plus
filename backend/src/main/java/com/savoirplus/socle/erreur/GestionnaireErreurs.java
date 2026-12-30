package com.savoirplus.socle.erreur;

import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Transforme les erreurs des contrôleurs en réponses ErreurApi.
 * Les refus décidés avant les contrôleurs (jeton absent ou invalide) sont gérés par la sécurité.
 */
@RestControllerAdvice
public class GestionnaireErreurs extends ResponseEntityExceptionHandler {

	private static final Logger JOURNAL = LoggerFactory.getLogger(GestionnaireErreurs.class);

	@ExceptionHandler(ErreurMetier.class)
	ResponseEntity<ErreurApi> metier(ErreurMetier erreur) {
		return reponse(erreur.getStatut(), erreur.getMessage());
	}

	@ExceptionHandler(AuthenticationException.class)
	ResponseEntity<ErreurApi> authentification(AuthenticationException erreur) {
		return reponse(HttpStatus.UNAUTHORIZED, "Adresse électronique ou mot de passe incorrect.");
	}

	@ExceptionHandler(AccessDeniedException.class)
	ResponseEntity<ErreurApi> accesRefuse(AccessDeniedException erreur) {
		return reponse(HttpStatus.FORBIDDEN, message(HttpStatus.FORBIDDEN));
	}

	/** Contrainte de la base non respectée : doublon, ou élément encore utilisé. */
	@ExceptionHandler(DataIntegrityViolationException.class)
	ResponseEntity<ErreurApi> contrainte(DataIntegrityViolationException erreur) {
		JOURNAL.warn("Contrainte de la base non respectée", erreur);
		return reponse(HttpStatus.CONFLICT, "Cet élément existe déjà ou est encore utilisé.");
	}

	/** Erreur imprévue : le détail va dans le journal du serveur, jamais dans la réponse. */
	@ExceptionHandler(Exception.class)
	ResponseEntity<ErreurApi> imprevue(Exception erreur) {
		JOURNAL.error("Erreur imprévue", erreur);
		return reponse(HttpStatus.INTERNAL_SERVER_ERROR, message(HttpStatus.INTERNAL_SERVER_ERROR));
	}

	/** Données refusées par @Valid : un message par champ. */
	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException erreur,
			HttpHeaders entetes, HttpStatusCode statut, WebRequest requete) {
		Map<String, String> champs = new LinkedHashMap<>();
		erreur.getBindingResult().getFieldErrors()
				.forEach(champ -> champs.putIfAbsent(champ.getField(), champ.getDefaultMessage()));
		ErreurApi corps = new ErreurApi(statut.value(), "Certains champs sont invalides.", champs);
		return new ResponseEntity<>(corps, entetes, statut);
	}

	/** Toutes les autres erreurs de Spring MVC : JSON illisible, route inconnue, fichier trop lourd... */
	@Override
	protected ResponseEntity<Object> handleExceptionInternal(Exception erreur, Object corps,
			HttpHeaders entetes, HttpStatusCode statut, WebRequest requete) {
		if (statut.is5xxServerError()) {
			JOURNAL.error("Erreur imprévue", erreur);
		}
		return new ResponseEntity<>(new ErreurApi(statut.value(), message(statut)), entetes, statut);
	}

	private static ResponseEntity<ErreurApi> reponse(HttpStatus statut, String message) {
		return ResponseEntity.status(statut).body(new ErreurApi(statut.value(), message));
	}

	private static String message(HttpStatusCode statut) {
		return switch (statut.value()) {
			case 400 -> "La demande est invalide.";
			case 403 -> "Accès refusé.";
			case 404 -> "Élément introuvable.";
			case 405 -> "Cette action n'est pas permise.";
			case 413 -> "Le fichier est trop lourd.";
			case 415 -> "Ce format n'est pas accepté.";
			default -> "Une erreur est survenue. Réessaie.";
		};
	}
}
