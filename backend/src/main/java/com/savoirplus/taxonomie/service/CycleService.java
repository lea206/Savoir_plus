package com.savoirplus.taxonomie.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.socle.erreur.ErreurMetier;
import com.savoirplus.taxonomie.depot.ClasseDepot;
import com.savoirplus.taxonomie.depot.CycleDepot;
import com.savoirplus.taxonomie.depot.SystemeEducatifDepot;
import com.savoirplus.taxonomie.dto.CycleDto;
import com.savoirplus.taxonomie.entite.Cycle;

/** Règles de gestion des cycles. */
@Service
@Transactional
public class CycleService {

	private final CycleDepot cycles;
	private final SystemeEducatifDepot systemes;
	private final ClasseDepot classes;

	public CycleService(CycleDepot cycles, SystemeEducatifDepot systemes, ClasseDepot classes) {
		this.cycles = cycles;
		this.systemes = systemes;
		this.classes = classes;
	}

	/** Tous les cycles, ou ceux d'un seul système. */
	@Transactional(readOnly = true)
	public List<CycleDto.Reponse> lister(Long systemeId) {
		List<Cycle> liste = systemeId == null
				? cycles.findAll(Sort.by("systemeEducatif.nom", "ordre"))
				: cycles.findBySystemeEducatifIdOrderByOrdreAsc(systemeId);
		return liste.stream().map(CycleDto.Reponse::de).toList();
	}

	public CycleDto.Reponse creer(CycleDto.Demande demande) {
		return enregistrer(new Cycle(), demande);
	}

	public CycleDto.Reponse modifier(Long id, CycleDto.Demande demande) {
		return enregistrer(trouver(id), demande);
	}

	/** RG-11 : un cycle qui contient des classes ne peut pas être supprimé. */
	public void supprimer(Long id) {
		Cycle cycle = trouver(id);
		if (classes.existsByCycleId(id)) {
			throw ErreurMetier.conflit("Ce cycle contient encore des classes : supprimez-les d'abord.");
		}
		cycles.delete(cycle);
	}

	private Cycle trouver(Long id) {
		return cycles.findById(id).orElseThrow(() -> ErreurMetier.introuvable("Cycle introuvable."));
	}

	// Dans un même système, le nom et l'ordre sont uniques : la base le vérifie (409).
	private CycleDto.Reponse enregistrer(Cycle cycle, CycleDto.Demande demande) {
		cycle.setSystemeEducatif(systemes.findById(demande.systemeId())
				.orElseThrow(() -> ErreurMetier.introuvable("Système éducatif introuvable.")));
		cycle.setNom(demande.nom().strip());
		cycle.setOrdre(demande.ordre());
		cycle.setActif(demande.actif());
		return CycleDto.Reponse.de(cycles.save(cycle));
	}
}
