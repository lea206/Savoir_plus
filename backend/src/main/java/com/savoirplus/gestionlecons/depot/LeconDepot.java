package com.savoirplus.gestionlecons.depot;

import com.savoirplus.gestionlecons.entite.Lecon;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Accès à la table lecon (dépendance amont utilisée par le module lecture).
 */
public interface LeconDepot extends JpaRepository<Lecon, Long> {
    List<Lecon> findByChapitreIdAndStatutOrderByOrdreAscIdAsc(Long chapitreId, String statut);
}
