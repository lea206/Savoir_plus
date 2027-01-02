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

import com.savoirplus.taxonomie.dto.ChapitreDto;
import com.savoirplus.taxonomie.service.ChapitreService;

import jakarta.validation.Valid;

/**
 * Administration des chapitres (écran 30).
 * L'accès est réservé à l'administrateur par la sécurité (/api/admin/**).
 */
@RestController
@RequestMapping("/api/admin/taxonomie/chapitres")
public class ChapitreControleur {

	private final ChapitreService service;

	public ChapitreControleur(ChapitreService service) {
		this.service = service;
	}

	@GetMapping
	public List<ChapitreDto.Reponse> lister() {
		return service.lister();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public ChapitreDto.Reponse creer(@Valid @RequestBody ChapitreDto.Demande demande) {
		return service.creer(demande);
	}

	@PutMapping("/{id}")
	public ChapitreDto.Reponse modifier(@PathVariable Long id, @Valid @RequestBody ChapitreDto.Demande demande) {
		return service.modifier(id, demande);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void supprimer(@PathVariable Long id) {
		service.supprimer(id);
	}
}
