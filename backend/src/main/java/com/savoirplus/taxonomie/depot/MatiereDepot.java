package com.savoirplus.taxonomie.depot;

import org.springframework.data.jpa.repository.JpaRepository;

import com.savoirplus.taxonomie.entite.Matiere;

public interface MatiereDepot extends JpaRepository<Matiere, Long> {
}
