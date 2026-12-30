package com.savoirplus.abonnements.dto;

import com.savoirplus.abonnements.entite.Operateur;
import com.savoirplus.abonnements.entite.StatutPaiement;
import java.time.OffsetDateTime;

/**
 * Représentation d'un paiement Mobile Money simulé.
 */
public record PaiementDto(
    Long id,
    Long abonnementId,
    Integer montant,
    OffsetDateTime datePaiement,
    Operateur operateur,
    String numeroMobileMoney,
    String reference,
    StatutPaiement statut
) {}