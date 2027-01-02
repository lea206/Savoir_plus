package com.savoirplus.catalogue.controleur;

import java.util.List;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.savoirplus.catalogue.dto.CatalogueDtos.ChapitresReponse;
import com.savoirplus.catalogue.dto.CatalogueDtos.ClassesSystemeReponse;
import com.savoirplus.catalogue.dto.CatalogueDtos.ClasseInfo;
import com.savoirplus.catalogue.dto.CatalogueDtos.CycleItem;
import com.savoirplus.catalogue.dto.CatalogueDtos.ExplorationReponse;
import com.savoirplus.catalogue.dto.CatalogueDtos.LeconsChapitreReponse;
import com.savoirplus.catalogue.dto.CatalogueDtos.MatieresClasseReponse;
import com.savoirplus.catalogue.dto.CatalogueDtos.SystemeItem;
import com.savoirplus.catalogue.service.CatalogueService;

/**
 * Module catalogue : routes de l'API en lecture seule.
 * <br>Toutes les routes GET /api/catalogue/** sont publiques (ConfigurationSecurite).
 * Si un jeton JWT valide accompagne la demande, l'identifiant de l'utilisateur sert
 * à calculer « Ma classe », « Ton système » et sa progression ; sinon elles restent
 * absentes ou à zéro et les compteurs ne changent pas.
 * <br>GET /api/catalogue/exploration : écran 07.
 * <br>GET /api/catalogue/systemes : écran 08 (et inscription, Abondo).
 * <br>GET /api/catalogue/systemes/{systemeId}/cycles : cycles actifs d'un système.
 * <br>GET /api/catalogue/cycles/{cycleId}/classes : classes actives d'un cycle (inscription).
 * <br>GET /api/catalogue/systemes/{systemeId}/classes : écran 09.
 * <br>GET /api/catalogue/classes : toutes les classes actives (liste publique pour l'inscription).
 * <br>GET /api/catalogue/classes/{classeId}/matieres : écran 10.
 * <br>GET /api/catalogue/matieres/{matiereId}/chapitres?classe={classeId} : écran 11.
 * <br>GET /api/catalogue/chapitres/{chapitreId}/lecons : écran 12.
 */
@RestController
@RequestMapping("/api/catalogue")
public class CatalogueControleur {

	private final CatalogueService service;

	public CatalogueControleur(CatalogueService service) {
		this.service = service;
	}

	@GetMapping("/exploration")
	public ExplorationReponse exploration(Authentication authentification) {
		return service.exploration(identifiantUtilisateur(authentification));
	}

	@GetMapping("/systemes")
	public List<SystemeItem> systemes(Authentication authentification) {
		return service.systemes(identifiantUtilisateur(authentification));
	}

	@GetMapping("/systemes/{systemeId}/cycles")
	public List<CycleItem> cyclesDuSysteme(@PathVariable long systemeId) {
		return service.cyclesDuSysteme(systemeId);
	}

	@GetMapping("/cycles/{cycleId}/classes")
	public List<ClasseInfo> classesDuCycle(@PathVariable long cycleId) {
		return service.classesDuCycle(cycleId);
	}

	@GetMapping("/systemes/{systemeId}/classes")
	public ClassesSystemeReponse classesDuSysteme(@PathVariable long systemeId, Authentication authentification) {
		return service.classesDuSysteme(systemeId, identifiantUtilisateur(authentification));
	}

	/** Liste publique de toutes les classes actives (notamment pour le formulaire d'inscription d'Abondo). */
	@GetMapping("/classes")
	public List<ClasseInfo> toutesLesClasses() {
		return service.toutesLesClasses();
	}

	@GetMapping("/classes/{classeId}/matieres")
	public MatieresClasseReponse matieresDeClasse(@PathVariable long classeId, Authentication authentification) {
		return service.matieresDeClasse(classeId, identifiantUtilisateur(authentification));
	}

	@GetMapping("/matieres/{matiereId}/chapitres")
	public ChapitresReponse chapitresDeMatiere(@PathVariable long matiereId,
			@RequestParam(required = false) Long classe, Authentication authentification) {
		return service.chapitresDeMatiere(matiereId, classe, identifiantUtilisateur(authentification));
	}

	@GetMapping("/chapitres/{chapitreId}/lecons")
	public LeconsChapitreReponse leconsDuChapitre(@PathVariable long chapitreId, Authentication authentification) {
		return service.leconsDuChapitre(chapitreId, identifiantUtilisateur(authentification));
	}

	/**
	 * Le jeton JWT porte l'id de l'utilisateur dans « sub » : Spring le donne comme nom d'authentification.
	 * Sur une route publique sans jeton, Spring place un AnonymousAuthenticationToken dont le nom est
	 * « anonymousUser » : on ne doit surtout pas essayer de le convertir en nombre (sinon 500).
	 */
	private Long identifiantUtilisateur(Authentication authentification) {
		if (authentification == null || !authentification.isAuthenticated()
				|| authentification instanceof AnonymousAuthenticationToken) {
			return null;
		}
		try {
			return Long.valueOf(authentification.getName());
		} catch (NumberFormatException erreur) {
			return null;
		}
	}
}
