package com.savoirplus.gestionlecons.depot;

import com.savoirplus.gestionlecons.entite.FichierJoint;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Accès à la table fichier_joint (dépendance amont utilisée par le module lecture).
 */
public interface FichierJointDepot extends JpaRepository<FichierJoint, Long> {
    List<FichierJoint> findByLeconIdOrderByIdAsc(Long leconId);
}
