package com.savoirplus.taxonomie.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.socle.erreur.ErreurMetier;
import com.savoirplus.taxonomie.depot.ClasseDepot;
import com.savoirplus.taxonomie.depot.ClasseMatiereDepot;
import com.savoirplus.taxonomie.depot.CycleDepot;
import com.savoirplus.taxonomie.dto.ClasseDto;
import com.savoirplus.taxonomie.entite.Classe;

/** Règles de gestion des classes. */
@Service
@Transactional
public class ClasseService {

	private final ClasseDepot classes;
	private final CycleDepot cycles;
	private final ClasseMatiereDepot rattachements;

	public ClasseService(ClasseDepot classes, CycleDepot cycles, ClasseMatiereDepot rattachements) {
		this.classes = classes;
		this.cycles = cycles;
		this.rattachements = rattachements;
	}

	@Transactional(readOnly = true)
	public List<ClasseDto.Reponse> lister() {
		return classes.findAll(Sort.by("cycle.systemeEducatif.nom", "cycle.ordre", "ordre"))
				.stream().map(ClasseDto.Reponse::de).toList();
	}

	public ClasseDto.Reponse creer(ClasseDto.Demande demande) {
		return enregistrer(new Classe(), demande);
	}

	public ClasseDto.Reponse modifier(Long id, ClasseDto.Demande demande) {
		return enregistrer(trouver(id), demande);
	}

	/**
	 * RG-11 : une classe qui contient des matières (donc peut-être des chapitres) ne peut
	 * pas être supprimée. La base refuse aussi (409) une classe qui a des élèves.
	 */
	public void supprimer(Long id) {
		Classe classe = trouver(id);
		if (rattachements.existsById_ClasseId(id)) {
			throw ErreurMetier.conflit("Des matières sont rattachées à cette classe : retirez-les d'abord.");
		}
		classes.delete(classe);
	}

	private Classe trouver(Long id) {
		return classes.findById(id).orElseThrow(() -> ErreurMetier.introuvable("Classe introuvable."));
	}

	private ClasseDto.Reponse enregistrer(Classe classe, ClasseDto.Demande demande) {
		classe.setCycle(cycles.findById(demande.cycleId())
				.orElseThrow(() -> ErreurMetier.introuvable("Cycle introuvable.")));
		classe.setNom(demande.nom().strip());
		// Une série vide est enregistrée comme absente (NULL), par exemple en sixième.
		String serie = demande.serie() == null ? "" : demande.serie().strip();
		classe.setSerie(serie.isEmpty() ? null : serie);
		classe.setOrdre(demande.ordre());
		return ClasseDto.Reponse.de(classes.save(classe));
	}
}
