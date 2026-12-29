package com.savoirplus.abonnements.service;

import com.savoirplus.abonnements.depot.AbonnementDepot;
import com.savoirplus.abonnements.depot.PaiementDepot;
import com.savoirplus.abonnements.dto.StatistiquesAdminDto;
import com.savoirplus.abonnements.entite.StatutAbonnement;
import com.savoirplus.abonnements.entite.StatutPaiement;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminAbonnementServiceTest {

    @Mock AbonnementDepot abonnementDepot;
    @Mock PaiementDepot paiementDepot;
    AdminAbonnementService service;

    @BeforeEach
    void init() {
        service = new AdminAbonnementService(abonnementDepot, paiementDepot);
    }

    @Test
    void statistiques_renvoie_les_bons_compteurs() {
        // Scénario du seed de démo : 18 abonnements, 19 paiements
        when(abonnementDepot.count()).thenReturn(18L);
        when(abonnementDepot.countByStatut(StatutAbonnement.ACTIF)).thenReturn(10L);
        when(abonnementDepot.countByStatut(StatutAbonnement.EN_ATTENTE)).thenReturn(3L);
        when(abonnementDepot.countByStatut(StatutAbonnement.RESILIE)).thenReturn(2L);
        when(abonnementDepot.countByStatut(StatutAbonnement.EXPIRE)).thenReturn(3L);
        when(paiementDepot.count()).thenReturn(19L);
        when(paiementDepot.countByStatut(StatutPaiement.REUSSI)).thenReturn(15L);
        when(paiementDepot.countByStatut(StatutPaiement.ECHOUE)).thenReturn(3L);
        when(paiementDepot.sommeMontantParStatut(StatutPaiement.REUSSI)).thenReturn(45000L);

        StatistiquesAdminDto stats = service.statistiques();

        assertEquals(18, stats.nbAbonnements());
        assertEquals(10, stats.nbActifs());
        assertEquals(3, stats.nbEnAttente());
        assertEquals(2, stats.nbResilies());
        assertEquals(3, stats.nbExpires());
        assertEquals(19, stats.nbPaiements());
        assertEquals(15, stats.nbPaiementsReussis());
        assertEquals(3, stats.nbPaiementsEchoues());
        assertEquals(45000, stats.revenusTotal());
    }
}