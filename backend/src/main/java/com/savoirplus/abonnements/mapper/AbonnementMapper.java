package com.savoirplus.abonnements.mapper;

import com.savoirplus.abonnements.dto.AbonnementDto;
import com.savoirplus.abonnements.dto.FormuleDto;
import com.savoirplus.abonnements.dto.PaiementDto;
import com.savoirplus.abonnements.entite.Abonnement;
import com.savoirplus.abonnements.entite.Formule;
import com.savoirplus.abonnements.entite.Paiement;

/**
 * Conversion entité → DTO.
 * Les champs utilisateurNom / utilisateurPrenom restent null tant que le module auth
 * n'expose pas ses données (à remplir plus tard).
 */
public final class AbonnementMapper {

    private AbonnementMapper() {
    }

    public static FormuleDto versFormuleDto(Formule formule) {
        if (formule == null) {
            return null;
        }
        return new FormuleDto(
            formule.getId(),
            formule.getNom(),
            formule.getPrix(),
            formule.getDureeMois(),
            formule.getAvantages(),
            formule.getActive()
        );
    }

    public static AbonnementDto versAbonnementDto(Abonnement abonnement) {
        if (abonnement == null) {
            return null;
        }
        return new AbonnementDto(
            abonnement.getId(),
            abonnement.getUtilisateurId(),
            null,   // TODO utilisateurNom    : à remplir quand le module auth existera
            null,   // TODO utilisateurPrenom : idem
            abonnement.getFormule().getId(),
            abonnement.getFormule().getNom(),
            abonnement.getMontant(),
            abonnement.getDateDebut(),
            abonnement.getDateFin(),
            abonnement.getStatut(),
            abonnement.getRenouvellementAuto()
        );
    }

    public static PaiementDto versPaiementDto(Paiement paiement) {
        if (paiement == null) {
            return null;
        }
        return new PaiementDto(
            paiement.getId(),
            paiement.getAbonnement().getId(),
            paiement.getMontant(),
            paiement.getDatePaiement(),
            paiement.getOperateur(),
            paiement.getNumeroMobileMoney(),
            paiement.getReference(),
            paiement.getStatut()
        );
    }
}