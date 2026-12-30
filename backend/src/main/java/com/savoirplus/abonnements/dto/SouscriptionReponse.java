package com.savoirplus.abonnements.dto;

import com.savoirplus.abonnements.entite.StatutAbonnement;

/**
 * Réponse renvoyée après une souscription.
 * Le frontend utilise `reference` pour appeler ensuite /paiements/{reference}/simuler.
 */
public record SouscriptionReponse(
    Long abonnementId,
    String reference,
    StatutAbonnement statut
) {}