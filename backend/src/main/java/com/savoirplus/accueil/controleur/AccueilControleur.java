package com.savoirplus.accueil.controleur;

import java.security.Principal;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.savoirplus.accueil.dto.TableauDeBord;
import com.savoirplus.accueil.dto.Vitrine;
import com.savoirplus.accueil.service.AccueilService;

/**
 * Module accueil : routes de l'API.
 * <br>GET /api/vitrine : page publique. La sécurité (Abondo) doit l'autoriser sans connexion.
 * <br>GET /api/accueil : tableau de bord de l'élève connecté. La sécurité doit donner le courriel
 * de l'utilisateur comme nom d'authentification (Authentication.getName()).
 */
@RestController
@RequestMapping("/api")
public class AccueilControleur {

	private final AccueilService service;

	public AccueilControleur(AccueilService service) {
		this.service = service;
	}

	@GetMapping("/vitrine")
	Vitrine vitrine() {
		return service.vitrine();
	}

	@GetMapping("/accueil")
	TableauDeBord accueil(Principal utilisateur) {
		return service.tableauDeBord(utilisateur.getName());
	}
}
