package com.savoirplus.abonnements.dto;

import jakarta.validation.constraints.NotNull;

/**
 * Activation / désactivation du renouvellement automatique.
 */
public record RenouvellementRequete(@NotNull Boolean actif) {}