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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.savoirplus.taxonomie.dto.CycleDto;
import com.savoirplus.taxonomie.service.CycleService;

import jakarta.validation.Valid;

/**
 * Administration des cycles (écran 27).
 * L'accès est réservé à l'administrateur par la sécurité (/api/admin/**).
 */
@RestController
@RequestMapping("/api/admin/taxonomie/cycles")
public class CycleControleur {

	private final CycleService service;

	public CycleControleur(CycleService service) {
		this.service = service;
	}

	@GetMapping
	public List<CycleDto.Reponse> lister(@RequestParam(required = false) Long systemeId) {
		return service.lister(systemeId);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public CycleDto.Reponse creer(@Valid @RequestBody CycleDto.Demande demande) {
		return service.creer(demande);
	}

	@PutMapping("/{id}")
	public CycleDto.Reponse modifier(@PathVariable Long id, @Valid @RequestBody CycleDto.Demande demande) {
		return service.modifier(id, demande);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void supprimer(@PathVariable Long id) {
		service.supprimer(id);
	}
}
