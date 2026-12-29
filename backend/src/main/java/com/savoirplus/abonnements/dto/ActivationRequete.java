package com.savoirplus.abonnements.dto;

import jakarta.validation.constraints.NotNull;

/**
 * Activation / désactivation d'une formule (admin).
 */
public record ActivationRequete(@NotNull Boolean active) {}