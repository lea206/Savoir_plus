package com.savoirplus.utilisateurs.depot;

import com.savoirplus.utilisateurs.entite.ParametresPlateforme;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ParametresPlateformeDepot extends JpaRepository<ParametresPlateforme, Integer> {
}