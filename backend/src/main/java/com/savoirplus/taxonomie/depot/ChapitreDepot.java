package com.savoirplus.taxonomie.depot;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.savoirplus.taxonomie.entite.Chapitre;

public interface ChapitreDepot extends JpaRepository<Chapitre, Long> {
	List<Chapitre> findByProgramme_Id_ClasseIdAndProgramme_Id_MatiereIdOrderByOrdreAsc(Long classeId, Long matiereId);
	boolean existsByProgramme_Id_MatiereId(Long matiereId);
	boolean existsByProgramme_Id_ClasseIdAndProgramme_Id_MatiereId(Long classeId, Long matiereId);
}
