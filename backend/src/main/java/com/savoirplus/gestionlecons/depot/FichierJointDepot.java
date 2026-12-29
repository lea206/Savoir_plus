package com.savoirplus.gestionlecons.depot;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.savoirplus.gestionlecons.entite.FichierJoint;

public interface FichierJointDepot extends JpaRepository<FichierJoint, Long> {

	List<FichierJoint> findByLeconIdOrderByIdAsc(Long leconId);

	void deleteByLeconId(Long leconId);
}
