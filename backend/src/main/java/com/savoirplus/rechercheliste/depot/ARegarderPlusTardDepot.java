package com.savoirplus.rechercheliste.depot;

/**
 * Accès à la table a_regarder_plus_tard.
 * À faire : étendre JpaRepository.
 */

import com.savoirplus.rechercheliste.entite.ARegarderPlusTard;
import com.savoirplus.rechercheliste.entite.ARegarderPlusTardId;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Accès à la table a_regarder_plus_tard.
 */
public interface ARegarderPlusTardDepot
        extends JpaRepository<ARegarderPlusTard, ARegarderPlusTardId> {

    // toutes les leçons gardées par un élève
    List<ARegarderPlusTard> findByIdUtilisateurId(Long utilisateurId);
}