package com.savoirplus.taxonomie.controleur;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.savoirplus.taxonomie.dto.MatiereDto;
import com.savoirplus.taxonomie.service.MatiereService;

import jakarta.validation.Valid;

/**
 * Administration des matières (écran 29).
 * L'accès est réservé à l'administrateur par la sécurité (/api/admin/**).
 */
@RestController
@RequestMapping("/api/admin/taxonomie/matieres")
public class MatiereControleur {

	private final MatiereService service;

	public MatiereControleur(MatiereService service) {
		this.service = service;
	}

	@GetMapping
	public List<MatiereDto.Reponse> lister() {
		return service.lister();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public MatiereDto.Reponse creer(@Valid @RequestBody MatiereDto.Demande demande) {
		return service.creer(demande);
	}

	@PutMapping("/{id}")
	public MatiereDto.Reponse modifier(@PathVariable Long id, @Valid @RequestBody MatiereDto.Demande demande) {
		return service.modifier(id, demande);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void supprimer(@PathVariable Long id) {
		service.supprimer(id);
	}
}
