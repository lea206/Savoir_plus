package com.savoirplus.taxonomie.depot;

import org.springframework.data.jpa.repository.JpaRepository;

import com.savoirplus.taxonomie.entite.SystemeEducatif;

public interface SystemeEducatifDepot extends JpaRepository<SystemeEducatif, Long> {
}
