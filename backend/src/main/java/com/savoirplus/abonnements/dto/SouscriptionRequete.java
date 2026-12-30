package com.savoirplus.abonnements.dto;

import com.savoirplus.abonnements.entite.Operateur;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Requête de souscription à une formule.
 */
public record SouscriptionRequete(
    @NotNull Long formuleId,
    @NotNull Operateur operateur,
    @NotBlank @Size(max = 30) String numeroMobileMoney
) {}