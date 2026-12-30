package com.savoirplus.abonnements.dto;

import com.savoirplus.abonnements.entite.StatutAbonnement;
import java.time.LocalDate;

/**
 * Représentation d'un abonnement (élève ou admin).
 */
public record AbonnementDto(
    Long id,
    Long utilisateurId,
    String utilisateurNom,
    String utilisateurPrenom,
    Long formuleId,
    String formuleNom,
    Integer montant,
    LocalDate dateDebut,
    LocalDate dateFin,
    StatutAbonnement statut,
    Boolean renouvellementAuto
) {}