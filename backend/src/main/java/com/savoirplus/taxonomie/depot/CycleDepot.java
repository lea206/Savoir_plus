package com.savoirplus.taxonomie.depot;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.savoirplus.taxonomie.entite.Cycle;

public interface CycleDepot extends JpaRepository<Cycle, Long> {
	List<Cycle> findBySystemeEducatifIdOrderByOrdreAsc(Long systemeEducatifId);
	boolean existsBySystemeEducatifId(Long systemeEducatifId);
}
