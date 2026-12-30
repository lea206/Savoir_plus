package com.savoirplus.abonnements.dto;

/**
 * Représentation d'une formule pour le frontend.
 */
public record FormuleDto(
    Long id,
    String nom,
    Integer prix,
    Integer dureeMois,
    String[] avantages,
    Boolean active
) {}