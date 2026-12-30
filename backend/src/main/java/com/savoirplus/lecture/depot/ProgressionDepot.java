package com.savoirplus.lecture.depot;

import com.savoirplus.lecture.entite.Progression;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/**
 * Accès à la table progression.
 * Utilisé aussi par les modules accueil (Kenne), catalogue (Fonkeu),
 * recherche-liste (Kotchap) et utilisateurs (Megouo).
 */
public interface ProgressionDepot extends JpaRepository<Progression, Progression.ProgressionId> {
    Optional<Progression> findByUtilisateurIdAndLeconId(Long utilisateurId, Long leconId);
    List<Progression> findByUtilisateurIdOrderByDateMajDesc(Long utilisateurId);
    long countByUtilisateurIdAndTermineeTrue(Long utilisateurId);
}
