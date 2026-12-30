package com.savoirplus.abonnements.depot;

import com.savoirplus.abonnements.entite.Formule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FormuleDepot extends JpaRepository<Formule, Long> {

    List<Formule> findByActiveTrueOrderByPrixAsc();

    List<Formule> findAllByOrderByPrixAsc();

    Optional<Formule> findByIdAndActiveTrue(Long id);

    boolean existsByNomIgnoreCase(String nom);
}