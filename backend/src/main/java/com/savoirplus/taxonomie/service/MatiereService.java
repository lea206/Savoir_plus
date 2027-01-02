package com.savoirplus.taxonomie.service;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.socle.erreur.ErreurMetier;
import com.savoirplus.taxonomie.depot.ChapitreDepot;
import com.savoirplus.taxonomie.depot.ClasseDepot;
import com.savoirplus.taxonomie.depot.ClasseMatiereDepot;
import com.savoirplus.taxonomie.depot.MatiereDepot;
import com.savoirplus.taxonomie.dto.MatiereDto;
import com.savoirplus.taxonomie.entite.ClasseMatiere;
import com.savoirplus.taxonomie.entite.Matiere;

/** Règles de gestion des matières et de leur rattachement aux classes. */
@Service
@Transactional
public class MatiereService {

	private final MatiereDepot matieres;
	private final ClasseDepot classes;
	private final ClasseMatiereDepot rattachements;
	private final ChapitreDepot chapitres;

	public MatiereService(MatiereDepot matieres, ClasseDepot classes, ClasseMatiereDepot rattachements,
			ChapitreDepot chapitres) {
		this.matieres = matieres;
		this.classes = classes;
		this.rattachements = rattachements;
		this.chapitres = chapitres;
	}

	@Transactional(readOnly = true)
	public List<MatiereDto.Reponse> lister() {
		// Une seule lecture de tous les liens, puis on les range par matière.
		Map<Long, List<Long>> liens = rattachements.findAll().stream().collect(Collectors.groupingBy(
				lien -> lien.getId().getMatiereId(),
				Collectors.mapping(lien -> lien.getId().getClasseId(), Collectors.toList())));
		return matieres.findAll(Sort.by("nom")).stream()
				.map(m -> MatiereDto.Reponse.de(m, liens.getOrDefault(m.getId(), List.of())))
				.toList();
	}

	public MatiereDto.Reponse creer(MatiereDto.Demande demande) {
		return enregistrer(new Matiere(), demande);
	}

	public MatiereDto.Reponse modifier(Long id, MatiereDto.Demande demande) {
		return enregistrer(trouver(id), demande);
	}

	/** RG-11 : une matière qui contient des chapitres ne peut pas être supprimée. */
	public void supprimer(Long id) {
		Matiere matiere = trouver(id);
		if (chapitres.existsByProgramme_Id_MatiereId(id)) {
			throw ErreurMetier.conflit("Cette matière contient encore des chapitres : supprimez-les d'abord.");
		}
		rattachements.deleteAll(rattachements.findById_MatiereId(id));
		matieres.delete(matiere);
	}

	private Matiere trouver(Long id) {
		return matieres.findById(id).orElseThrow(() -> ErreurMetier.introuvable("Matière introuvable."));
	}

	private MatiereDto.Reponse enregistrer(Matiere matiere, MatiereDto.Demande demande) {
		matiere.setNom(demande.nom().strip());
		matiere.setSymbole(demande.symbole().strip());
		matiere.setCouleur(demande.couleur().toUpperCase());
		Matiere enregistree = matieres.save(matiere);
		rattacher(enregistree, demande.classeIds());
		return MatiereDto.Reponse.de(enregistree, List.copyOf(demande.classeIds()));
	}

	/** Retire les liens qui ne sont plus voulus, puis ajoute les nouveaux. */
	private void rattacher(Matiere matiere, Set<Long> voulues) {
		Set<Long> actuelles = new java.util.HashSet<>();
		for (ClasseMatiere lien : rattachements.findById_MatiereId(matiere.getId())) {
			Long classeId = lien.getId().getClasseId();
			actuelles.add(classeId);
			if (voulues.contains(classeId)) {
				continue;
			}
			if (chapitres.existsByProgramme_Id_ClasseIdAndProgramme_Id_MatiereId(classeId, matiere.getId())) {
				throw ErreurMetier.conflit("La classe " + lien.getClasse().getNom()
						+ " a des chapitres dans cette matière : supprimez-les avant de la retirer.");
			}
			rattachements.delete(lien);
		}
		for (Long classeId : voulues) {
			if (!actuelles.contains(classeId)) {
				rattachements.save(new ClasseMatiere(classes.findById(classeId)
						.orElseThrow(() -> ErreurMetier.introuvable("Classe introuvable.")), matiere));
			}
		}
	}
}
