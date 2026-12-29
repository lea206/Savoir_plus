package com.savoirplus.abonnements.dto;

/**
 * KPI du tableau de bord admin abonnements.
 * Doit renvoyer nbAbonnements=18 et nbPaiements=19 avec le seed de démo.
 */
public record StatistiquesAdminDto(
    long nbAbonnements,
    long nbActifs,
    long nbEnAttente,
    long nbResilies,
    long nbExpires,
    long nbPaiements,
    long nbPaiementsReussis,
    long nbPaiementsEchoues,
    long revenusTotal
) {}