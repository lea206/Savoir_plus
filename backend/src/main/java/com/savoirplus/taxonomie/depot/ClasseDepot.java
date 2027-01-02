package com.savoirplus.taxonomie.depot;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.savoirplus.taxonomie.entite.Classe;

public interface ClasseDepot extends JpaRepository<Classe, Long> {
	List<Classe> findByCycleIdOrderByOrdreAsc(Long cycleId);
	boolean existsByCycleId(Long cycleId);
}
