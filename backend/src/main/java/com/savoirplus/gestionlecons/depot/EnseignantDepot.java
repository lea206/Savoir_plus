package com.savoirplus.gestionlecons.depot;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.savoirplus.gestionlecons.entite.Enseignant;

public interface EnseignantDepot extends JpaRepository<Enseignant, Long> {

	/** Évite de créer deux fois le même enseignant quand son nom est saisi à la main. */
	Optional<Enseignant> findFirstByNomIgnoreCase(String nom);
}
