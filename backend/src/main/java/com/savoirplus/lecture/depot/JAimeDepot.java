package com.savoirplus.lecture.depot;

import com.savoirplus.lecture.entite.JAime;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Accès à la table j_aime.
 */
public interface JAimeDepot extends JpaRepository<JAime, JAime.JAimeId> {
    Optional<JAime> findByUtilisateurIdAndLeconId(Long utilisateurId, Long leconId);
    boolean existsByUtilisateurIdAndLeconId(Long utilisateurId, Long leconId);
    long countByLeconId(Long leconId);
    void deleteByUtilisateurIdAndLeconId(Long utilisateurId, Long leconId);
}
