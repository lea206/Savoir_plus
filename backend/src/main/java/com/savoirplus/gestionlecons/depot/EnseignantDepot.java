package com.savoirplus.gestionlecons.depot;

import org.springframework.data.jpa.repository.JpaRepository;

import com.savoirplus.gestionlecons.entite.Enseignant;

public interface EnseignantDepot extends JpaRepository<Enseignant, Long> {
}
