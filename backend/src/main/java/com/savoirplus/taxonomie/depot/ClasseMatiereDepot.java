package com.savoirplus.taxonomie.depot;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.savoirplus.taxonomie.entite.ClasseMatiere;
import com.savoirplus.taxonomie.entite.ClasseMatiereId;

public interface ClasseMatiereDepot extends JpaRepository<ClasseMatiere, ClasseMatiereId> {
	List<ClasseMatiere> findById_ClasseId(Long classeId);
	List<ClasseMatiere> findById_MatiereId(Long matiereId);
	boolean existsById_ClasseId(Long classeId);
}
