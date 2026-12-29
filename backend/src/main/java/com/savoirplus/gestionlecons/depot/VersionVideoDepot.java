package com.savoirplus.gestionlecons.depot;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.savoirplus.gestionlecons.entite.VersionVideo;

public interface VersionVideoDepot extends JpaRepository<VersionVideo, Long> {

	List<VersionVideo> findByLeconIdOrderByIdAsc(Long leconId);

	void deleteByLeconId(Long leconId);
}
