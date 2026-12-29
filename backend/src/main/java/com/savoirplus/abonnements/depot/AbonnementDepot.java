package com.savoirplus.abonnements.depot;

import com.savoirplus.abonnements.entite.Abonnement;
import com.savoirplus.abonnements.entite.StatutAbonnement;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

/**
 * Accès aux abonnements.
 */
public interface AbonnementDepot extends JpaRepository<Abonnement, Long> {

    /** Abonnements d'un utilisateur, du plus récent au plus ancien. */
    List<Abonnement> findByUtilisateurIdOrderByDateDebutDesc(Long utilisateurId);

    /**
     * Recherche paginée pour l'admin, avec filtres optionnels.
     * Un paramètre null = pas de filtre sur ce critère.
     */
    @Query("""
        select a from Abonnement a
        where (:statut is null or a.statut = :statut)
          and (:formuleId is null or a.formule.id = :formuleId)
          and (:utilisateurId is null or a.utilisateurId = :utilisateurId)
        order by a.dateDebut desc
        """)
    Page<Abonnement> rechercher(@Param("statut") StatutAbonnement statut,
                                @Param("formuleId") Long formuleId,
                                @Param("utilisateurId") Long utilisateurId,
                                Pageable pageable);

    /** Compte les abonnements par statut (pour les KPI admin). */
    long countByStatut(StatutAbonnement statut);

    /** Compte les abonnements d'un utilisateur. */
    long countByUtilisateurId(Long utilisateurId);

    /**
     * Passe tous les abonnements ACTIF dont date_fin < today en EXPIRE.
     */
    @Modifying
    @Query("""
        update Abonnement a set a.statut = :expire
        where a.statut = :actif and a.dateFin < :today
        """)
    int expirerEchus(@Param("actif") StatutAbonnement actif,
                     @Param("expire") StatutAbonnement expire,
                     @Param("today") LocalDate today);
}