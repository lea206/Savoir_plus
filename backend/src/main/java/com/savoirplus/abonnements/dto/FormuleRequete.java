package com.savoirplus.abonnements.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/**
 * Requête de création ou modification d'une formule (admin).
 * `active` et `avantages` sont optionnels (défauts gérés dans le service).
 */
public record FormuleRequete(
    @NotBlank @Size(max = 100) String nom,
    @NotNull @Positive Integer prix,
    @NotNull @Positive Integer dureeMois,
    String[] avantages,
    Boolean active
) {}