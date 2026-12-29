package com.savoirplus.abonnements.entite;

/**
 * Statuts possibles d'un paiement (simulation Mobile Money — RG-15).
 * Contrainte SQL chk_paiement_statut : EN_ATTENTE, REUSSI, ECHOUE.
 */
public enum StatutPaiement {
    EN_ATTENTE,
    REUSSI,
    ECHOUE
}