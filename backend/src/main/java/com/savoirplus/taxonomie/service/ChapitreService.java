package com.savoirplus.taxonomie.service;

import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.socle.erreur.ErreurMetier;
import com.savoirplus.taxonomie.depot.ChapitreDepot;
import com.savoirplus.taxonomie.depot.ClasseMatiereDepot;
import com.savoirplus.taxonomie.dto.ChapitreDto;
import com.savoirplus.taxonomie.entite.Chapitre;
import com.savoirplus.taxonomie.entite.ClasseMatiereId;

/** Règles de gestion des chapitres. */
@Service
@Transactional
public class ChapitreService {

	private final ChapitreDepot chapitres;
	private final ClasseMatiereDepot programmes;

	public ChapitreService(ChapitreDepot chapitres, ClasseMatiereDepot programmes) {
		this.chapitres = chapitres;
		this.programmes = programmes;
	}

	@Transactional(readOnly = true)
	public List<ChapitreDto.Reponse> lister() {
		return chapitres.findAll(Sort.by("programme.id.classeId", "programme.id.matiereId", "ordre"))
				.stream().map(ChapitreDto.Reponse::de).toList();
	}

	public ChapitreDto.Reponse creer(ChapitreDto.Demande demande) {
		return enregistrer(new Chapitre(), demande);
	}

	public ChapitreDto.Reponse modifier(Long id, ChapitreDto.Demande demande) {
		return enregistrer(trouver(id), demande);
	}

	/**
	 * RG-11 : un chapitre qui contient des leçons ne peut pas être supprimé. Les leçons
	 * appartiennent à un autre module : c'est la clé étrangère de la base qui les protège.
	 */
	public void supprimer(Long id) {
		Chapitre chapitre = trouver(id);
		try {
			chapitres.delete(chapitre);
			chapitres.flush(); // envoie la suppression tout de suite pour recevoir le refus ici
		} catch (DataIntegrityViolationException e) {
			throw ErreurMetier.conflit("Ce chapitre contient encore des leçons : supprimez-les d'abord.");
		}
	}

	private Chapitre trouver(Long id) {
		return chapitres.findById(id).orElseThrow(() -> ErreurMetier.introuvable("Chapitre introuvable."));
	}

	private ChapitreDto.Reponse enregistrer(Chapitre chapitre, ChapitreDto.Demande demande) {
		chapitre.setProgramme(programmes.findById(new ClasseMatiereId(demande.classeId(), demande.matiereId()))
				.orElseThrow(() -> ErreurMetier.invalide("Cette matière n'est pas enseignée dans cette classe.")));
		chapitre.setTitre(demande.titre().strip());
		chapitre.setOrdre(demande.ordre());
		chapitre.setStatut(demande.statut());
		return ChapitreDto.Reponse.de(chapitres.save(chapitre));
	}
}
