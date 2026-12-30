package com.savoirplus.gestionlecons.depot;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.savoirplus.gestionlecons.entite.Lecon;
import com.savoirplus.gestionlecons.entite.StatutLecon;

public interface LeconDepot extends JpaRepository<Lecon, Long> {

	List<Lecon> findByChapitreIdOrderByOrdreAsc(Long chapitreId);

	List<Lecon> findByChapitreIdAndStatutOrderByOrdreAsc(Long chapitreId, StatutLecon statut);

	List<Lecon> findByStatutOrderByDatePublicationDesc(StatutLecon statut);
}
