package com.savoirplus.pilotage.controleur;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.savoirplus.pilotage.dto.Moderation;
import com.savoirplus.pilotage.dto.Statistiques;
import com.savoirplus.pilotage.dto.TableauAdmin;
import com.savoirplus.pilotage.service.ModerationService;
import com.savoirplus.pilotage.service.StatistiquesService;

import jakarta.validation.Valid;

/** Module pilotage : routes réservées aux administrateurs (écrans 22, 23 et 35). */
@RestController
@RequestMapping("/api/admin")
public class AdminPilotageControleur {

	private final StatistiquesService statistiques;
	private final ModerationService moderation;

	public AdminPilotageControleur(StatistiquesService statistiques, ModerationService moderation) {
		this.statistiques = statistiques;
		this.moderation = moderation;
	}

	@GetMapping("/tableau-de-bord")
	TableauAdmin tableauDeBord(@RequestParam(defaultValue = "14") int jours) {
		return statistiques.tableauDeBord(jours);
	}

	@GetMapping("/statistiques")
	Statistiques statistiques(@RequestParam(defaultValue = "30") int jours) {
		return statistiques.statistiques(jours);
	}

	@GetMapping("/commentaires")
	Moderation.Page commentaires(@RequestParam(defaultValue = "SIGNALES") Moderation.Onglet onglet) {
		return moderation.lister(onglet);
	}

	@PatchMapping("/commentaires/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void decider(@PathVariable long id, @Valid @RequestBody Moderation.Decision decision) {
		moderation.decider(id, decision.action());
	}

	@DeleteMapping("/commentaires/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void supprimer(@PathVariable long id) {
		moderation.supprimer(id);
	}

	@GetMapping("/moderation/regles")
	Moderation.Regles regles() {
		return moderation.regles();
	}

	@PutMapping("/moderation/regles")
	Moderation.Regles enregistrer(@Valid @RequestBody Moderation.Regles regles) {
		return moderation.enregistrer(regles);
	}
}
