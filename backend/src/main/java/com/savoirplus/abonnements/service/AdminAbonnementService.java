package com.savoirplus.abonnements.service;

import com.savoirplus.abonnements.depot.AbonnementDepot;
import com.savoirplus.abonnements.depot.PaiementDepot;
import com.savoirplus.abonnements.dto.AbonnementDto;
import com.savoirplus.abonnements.dto.StatistiquesAdminDto;
import com.savoirplus.abonnements.entite.StatutAbonnement;
import com.savoirplus.abonnements.entite.StatutPaiement;
import com.savoirplus.abonnements.mapper.AbonnementMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Tableau de bord et recherche paginée pour l'administrateur.
 */
@Service
public class AdminAbonnementService {

    private final AbonnementDepot abonnementDepot;
    private final PaiementDepot paiementDepot;

    public AdminAbonnementService(AbonnementDepot abonnementDepot,
                                  PaiementDepot paiementDepot) {
        this.abonnementDepot = abonnementDepot;
        this.paiementDepot = paiementDepot;
    }

    /**
     * KPI du tableau de bord.
     * Avec le seed de démo : nbAbonnements = 18 et nbPaiements = 19.
     */
    @Transactional(readOnly = true)
    public StatistiquesAdminDto statistiques() {
        return new StatistiquesAdminDto(
                abonnementDepot.count(),
                abonnementDepot.countByStatut(StatutAbonnement.ACTIF),
                abonnementDepot.countByStatut(StatutAbonnement.EN_ATTENTE),
                abonnementDepot.countByStatut(StatutAbonnement.RESILIE),
                abonnementDepot.countByStatut(StatutAbonnement.EXPIRE),
                paiementDepot.count(),
                paiementDepot.countByStatut(StatutPaiement.REUSSI),
                paiementDepot.countByStatut(StatutPaiement.ECHOUE),
                paiementDepot.sommeMontantParStatut(StatutPaiement.REUSSI)
        );
    }

    /**
     * Recherche paginée d'abonnements avec filtres optionnels.
     * Passer null sur un filtre = pas de restriction.
     */
    @Transactional(readOnly = true)
    public Page<AbonnementDto> rechercher(StatutAbonnement statut,
                                          Long formuleId,
                                          Long utilisateurId,
                                          Pageable pageable) {
        return abonnementDepot
                .rechercher(statut, formuleId, utilisateurId, pageable)
                .map(AbonnementMapper::versAbonnementDto);
    }
}