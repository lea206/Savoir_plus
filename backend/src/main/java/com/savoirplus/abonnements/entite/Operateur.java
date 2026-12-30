package com.savoirplus.abonnements.entite;

/**
 * Opérateurs Mobile Money supportés (simulation — RG-15).
 * Contrainte SQL chk_paiement_operateur : ORANGE_MONEY, MTN_MOMO.
 */
public enum Operateur {
    ORANGE_MONEY,
    MTN_MOMO
}