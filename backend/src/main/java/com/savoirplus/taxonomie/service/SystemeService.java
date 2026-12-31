package com.savoirplus.taxonomie.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.socle.erreur.ErreurMetier;
import com.savoirplus.taxonomie.depot.CycleDepot;
import com.savoirplus.taxonomie.depot.SystemeEducatifDepot;
import com.savoirplus.taxonomie.dto.SystemeDto;
import com.savoirplus.taxonomie.entite.SystemeEducatif;

/** Règles de gestion des systèmes éducatifs. */
@Service
@Transactional
public class SystemeService {

	private final SystemeEducatifDepot systemes;
	private final CycleDepot cycles;

	public SystemeService(SystemeEducatifDepot systemes, CycleDepot cycles) {
		this.systemes = systemes;
		this.cycles = cycles;
	}

	@Transactional(readOnly = true)
	public List<SystemeDto.Reponse> lister() {
		return systemes.findAll(Sort.by("nom")).stream().map(SystemeDto.Reponse::de).toList();
	}

	public SystemeDto.Reponse creer(SystemeDto.Demande demande) {
		return enregistrer(new SystemeEducatif(), demande);
	}

	public SystemeDto.Reponse modifier(Long id, SystemeDto.Demande demande) {
		return enregistrer(trouver(id), demande);
	}

	/** RG-11 : un système qui contient des cycles ne peut pas être supprimé. */
	public void supprimer(Long id) {
		SystemeEducatif systeme = trouver(id);
		if (cycles.existsBySystemeEducatifId(id)) {
			throw ErreurMetier.conflit("Ce système contient encore des cycles : supprimez-les d'abord.");
		}
		systemes.delete(systeme);
	}

	private SystemeEducatif trouver(Long id) {
		return systemes.findById(id)
				.orElseThrow(() -> ErreurMetier.introuvable("Système éducatif introuvable."));
	}

	// Un doublon de code ou de nom est refusé par la base (contrainte UNIQUE) :
	// le socle le transforme en erreur 409.
	private SystemeDto.Reponse enregistrer(SystemeEducatif systeme, SystemeDto.Demande demande) {
		systeme.setCode(demande.code().strip().toUpperCase());
		systeme.setNom(demande.nom().strip());
		systeme.setLangue(demande.langue());
		systeme.setActif(demande.actif());
		return SystemeDto.Reponse.de(systemes.save(systeme));
	}
}
