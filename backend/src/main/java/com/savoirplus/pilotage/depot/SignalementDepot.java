package com.savoirplus.pilotage.depot;

import com.savoirplus.pilotage.entite.Signalement;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Accès à la table signalement (dépendance bidirectionnelle avec lecture).
 */
public interface SignalementDepot extends JpaRepository<Signalement, Long> {
    boolean existsByCommentaireIdAndUtilisateurId(Long commentaireId, Long utilisateurId);
}
