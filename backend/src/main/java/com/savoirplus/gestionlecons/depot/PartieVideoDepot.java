package com.savoirplus.gestionlecons.depot;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.savoirplus.gestionlecons.entite.PartieVideo;

public interface PartieVideoDepot extends JpaRepository<PartieVideo, Long> {

	List<PartieVideo> findByLeconIdOrderByOrdreAsc(Long leconId);

	void deleteByLeconId(Long leconId);
}
