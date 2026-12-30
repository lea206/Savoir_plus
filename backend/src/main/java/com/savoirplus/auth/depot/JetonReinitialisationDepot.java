package com.savoirplus.auth.depot;

/**
 * Accès à la table jeton_reinitialisation.
 */

import com.savoirplus.auth.entite.JetonReinitialisation;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JetonReinitialisationDepot extends JpaRepository<JetonReinitialisation, Long> {

    Optional<JetonReinitialisation> findByValeur(String valeur);
}
