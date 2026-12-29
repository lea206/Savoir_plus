package com.savoirplus.abonnements.depot;

import com.savoirplus.abonnements.entite.Paiement;
import com.savoirplus.abonnements.entite.StatutPaiement;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

/**
 * Accès aux paiements Mobile Money simulés.
 */
public interface PaiementDepot extends JpaRepository<Paiement, Long> {

    Optional<Paiement> findByReference(String reference);

    boolean existsByReference(String reference);

    Page<Paiement> findByAbonnementIdOrderByDatePaiementDesc(Long abonnementId, Pageable pageable);

    long countByStatut(StatutPaiement statut);

    @Query("select coalesce(sum(p.montant), 0) from Paiement p where p.statut = :statut")
    long sommeMontantParStatut(@Param("statut") StatutPaiement statut);
}