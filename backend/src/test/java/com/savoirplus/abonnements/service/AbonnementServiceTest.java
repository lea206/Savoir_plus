package com.savoirplus.abonnements.service;

import com.savoirplus.abonnements.depot.AbonnementDepot;
import com.savoirplus.abonnements.depot.FormuleDepot;
import com.savoirplus.abonnements.depot.PaiementDepot;
import com.savoirplus.abonnements.dto.AbonnementDto;
import com.savoirplus.abonnements.dto.PaiementDto;
import com.savoirplus.abonnements.dto.SouscriptionReponse;
import com.savoirplus.abonnements.dto.SouscriptionRequete;
import com.savoirplus.abonnements.entite.Abonnement;
import com.savoirplus.abonnements.entite.Formule;
import com.savoirplus.abonnements.entite.Operateur;
import com.savoirplus.abonnements.entite.Paiement;
import com.savoirplus.abonnements.entite.StatutAbonnement;
import com.savoirplus.abonnements.entite.StatutPaiement;
import com.savoirplus.socle.erreur.ErreurMetier;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AbonnementServiceTest {

    @Mock AbonnementDepot abonnementDepot;
    @Mock FormuleDepot formuleDepot;
    @Mock PaiementDepot paiementDepot;

    AbonnementService service;

    @BeforeEach
    void init() {
        service = new AbonnementService(abonnementDepot, formuleDepot, paiementDepot);
    }

    // ============ helpers ============

    private Formule formule(long id, int prix, int dureeMois) {
        Formule f = new Formule();
        f.setId(id);
        f.setNom("Mensuel");
        f.setPrix(prix);
        f.setDureeMois(dureeMois);
        f.setActive(true);
        f.setAvantages(new String[0]);
        return f;
    }

    private Abonnement abonnement(long id, long utilisateurId, StatutAbonnement statut, Formule formule) {
        Abonnement a = new Abonnement();
        a.setId(id);
        a.setUtilisateurId(utilisateurId);
        a.setStatut(statut);
        a.setMontant(formule.getPrix());
        a.setDateDebut(LocalDate.now());
        a.setDateFin(LocalDate.now().plusMonths(formule.getDureeMois()));
        a.setRenouvellementAuto(false);
        a.setFormule(formule);
        return a;
    }

    private Paiement paiement(String reference, StatutPaiement statut, Abonnement abonnement) {
        Paiement p = new Paiement();
        p.setId(5L);
        p.setReference(reference);
        p.setStatut(statut);
        p.setMontant(abonnement.getMontant());
        p.setOperateur(Operateur.ORANGE_MONEY);
        p.setNumeroMobileMoney("+237690000000");
        p.setAbonnement(abonnement);
        return p;
    }

    // ============ souscrire ============

    @Test
    void souscrire_cree_abonnement_et_paiement_en_attente() {
        Formule f = formule(1L, 1500, 1);
        when(formuleDepot.findByIdAndActiveTrue(1L)).thenReturn(Optional.of(f));
        when(abonnementDepot.save(any())).thenAnswer(i -> {
            Abonnement a = i.getArgument(0);
            a.setId(10L);
            return a;
        });
        when(paiementDepot.existsByReference(anyString())).thenReturn(false);
        when(paiementDepot.save(any())).thenAnswer(i -> i.getArgument(0));

        SouscriptionReponse rep = service.souscrire(
                1L, new SouscriptionRequete(1L, Operateur.ORANGE_MONEY, "+237690000000"));

        assertEquals(10L, rep.abonnementId());
        assertEquals(StatutAbonnement.EN_ATTENTE, rep.statut());
        assertTrue(rep.reference().startsWith("SIM-OM-"));

        ArgumentCaptor<Abonnement> capAb = ArgumentCaptor.forClass(Abonnement.class);
        verify(abonnementDepot).save(capAb.capture());
        Abonnement saved = capAb.getValue();
        assertEquals(1500, saved.getMontant());
        assertEquals(1L, saved.getUtilisateurId());
        assertEquals(StatutAbonnement.EN_ATTENTE, saved.getStatut());
        assertEquals(Boolean.FALSE, saved.getRenouvellementAuto());
        assertEquals(f, saved.getFormule());
        assertEquals(LocalDate.now(), saved.getDateDebut());
        assertEquals(LocalDate.now().plusMonths(1), saved.getDateFin());

        ArgumentCaptor<Paiement> capPa = ArgumentCaptor.forClass(Paiement.class);
        verify(paiementDepot).save(capPa.capture());
        Paiement savedP = capPa.getValue();
        assertEquals(1500, savedP.getMontant());
        assertEquals(Operateur.ORANGE_MONEY, savedP.getOperateur());
        assertEquals("+237690000000", savedP.getNumeroMobileMoney());
        assertEquals(StatutPaiement.EN_ATTENTE, savedP.getStatut());
        assertNotNull(savedP.getDatePaiement());
        assertTrue(savedP.getReference().startsWith("SIM-OM-"));
    }

    @Test
    void souscrire_formule_inactive_leve_404() {
        when(formuleDepot.findByIdAndActiveTrue(99L)).thenReturn(Optional.empty());

        ErreurMetier ex = assertThrows(ErreurMetier.class, () -> service.souscrire(
                1L, new SouscriptionRequete(99L, Operateur.MTN_MOMO, "+237670000000")));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatut());
    }

    // ============ simulerPaiement ============

    @Test
    void simulerPaiement_succes_active_abonnement() {
        Formule f = formule(1L, 1500, 1);
        Abonnement a = abonnement(10L, 1L, StatutAbonnement.EN_ATTENTE, f);
        Paiement p = paiement("SIM-OM-ABC123", StatutPaiement.EN_ATTENTE, a);

        when(paiementDepot.findByReference("SIM-OM-ABC123")).thenReturn(Optional.of(p));
        when(paiementDepot.save(any())).thenAnswer(i -> i.getArgument(0));
        when(abonnementDepot.save(any())).thenAnswer(i -> i.getArgument(0));

        PaiementDto dto = service.simulerPaiement("SIM-OM-ABC123", true);

        assertEquals(StatutPaiement.REUSSI, p.getStatut());
        assertEquals(StatutAbonnement.ACTIF, a.getStatut());
        assertEquals(StatutPaiement.REUSSI, dto.statut());
        assertEquals(LocalDate.now(), a.getDateDebut());
        assertEquals(LocalDate.now().plusMonths(1), a.getDateFin());
    }

    @Test
    void simulerPaiement_echec_laisse_abonnement_en_attente() {
        Formule f = formule(1L, 1500, 1);
        Abonnement a = abonnement(10L, 1L, StatutAbonnement.EN_ATTENTE, f);
        Paiement p = paiement("SIM-OM-XYZ", StatutPaiement.EN_ATTENTE, a);
        LocalDate dateAvant = a.getDateDebut();

        when(paiementDepot.findByReference("SIM-OM-XYZ")).thenReturn(Optional.of(p));
        when(paiementDepot.save(any())).thenAnswer(i -> i.getArgument(0));

        PaiementDto dto = service.simulerPaiement("SIM-OM-XYZ", false);

        assertEquals(StatutPaiement.ECHOUE, p.getStatut());
        assertEquals(StatutAbonnement.EN_ATTENTE, a.getStatut());
        assertEquals(StatutPaiement.ECHOUE, dto.statut());
        assertEquals(dateAvant, a.getDateDebut());
    }

    @Test
    void simulerPaiement_deja_traite_leve_409() {
        Formule f = formule(1L, 1500, 1);
        Abonnement a = abonnement(10L, 1L, StatutAbonnement.ACTIF, f);
        Paiement p = paiement("SIM-OM-DONE", StatutPaiement.REUSSI, a);

        when(paiementDepot.findByReference("SIM-OM-DONE")).thenReturn(Optional.of(p));

        ErreurMetier ex = assertThrows(ErreurMetier.class, () ->
                service.simulerPaiement("SIM-OM-DONE", true));

        assertEquals(HttpStatus.CONFLICT, ex.getStatut());
    }

    @Test
    void simulerPaiement_reference_inconnue_leve_404() {
        when(paiementDepot.findByReference("SIM-OM-??")).thenReturn(Optional.empty());

        ErreurMetier ex = assertThrows(ErreurMetier.class, () ->
                service.simulerPaiement("SIM-OM-??", true));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatut());
    }

    // ============ resilier ============

    @Test
    void resilier_abonnement_actif() {
        Formule f = formule(1L, 1500, 1);
        Abonnement a = abonnement(5L, 1L, StatutAbonnement.ACTIF, f);

        when(abonnementDepot.findById(5L)).thenReturn(Optional.of(a));
        when(abonnementDepot.save(any())).thenAnswer(i -> i.getArgument(0));

        AbonnementDto dto = service.resilier(5L, 1L);

        assertEquals(StatutAbonnement.RESILIE, a.getStatut());
        assertEquals(StatutAbonnement.RESILIE, dto.statut());
    }

    @Test
    void resilier_abonnement_non_actif_leve_400() {
        Formule f = formule(1L, 1500, 1);
        Abonnement a = abonnement(5L, 1L, StatutAbonnement.EN_ATTENTE, f);

        when(abonnementDepot.findById(5L)).thenReturn(Optional.of(a));

        ErreurMetier ex = assertThrows(ErreurMetier.class, () -> service.resilier(5L, 1L));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatut());
    }

    @Test
    void resilier_abonnement_autre_utilisateur_leve_403() {
        Formule f = formule(1L, 1500, 1);
        Abonnement a = abonnement(5L, 1L, StatutAbonnement.ACTIF, f);

        when(abonnementDepot.findById(5L)).thenReturn(Optional.of(a));

        ErreurMetier ex = assertThrows(ErreurMetier.class, () -> service.resilier(5L, 99L));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatut());
    }

    // ============ aAcces (RG-14) ============

    @Test
    void aAcces_actif_dans_periode_renvoie_true() {
        Abonnement a = new Abonnement();
        a.setId(1L);
        a.setStatut(StatutAbonnement.ACTIF);
        a.setDateFin(LocalDate.now().plusDays(10));
        when(abonnementDepot.findById(1L)).thenReturn(Optional.of(a));

        assertTrue(service.aAcces(1L));
    }

    @Test
    void aAcces_actif_expire_renvoie_false() {
        Abonnement a = new Abonnement();
        a.setId(1L);
        a.setStatut(StatutAbonnement.ACTIF);
        a.setDateFin(LocalDate.now().minusDays(1));
        when(abonnementDepot.findById(1L)).thenReturn(Optional.of(a));

        assertFalse(service.aAcces(1L));
    }

    @Test
    void aAcces_resilie_dans_periode_renvoie_true() {
        // RG-14 : un abonnement résilié reste valable jusqu'à date_fin
        Abonnement a = new Abonnement();
        a.setId(1L);
        a.setStatut(StatutAbonnement.RESILIE);
        a.setDateFin(LocalDate.now().plusDays(10));
        when(abonnementDepot.findById(1L)).thenReturn(Optional.of(a));

        assertTrue(service.aAcces(1L));
    }

    // ============ expiration + renouvellement auto ============

    @Test
    void expirer_abonnements_delegue_au_depot() {
        when(abonnementDepot.expirerEchus(
                eq(StatutAbonnement.ACTIF),
                eq(StatutAbonnement.EXPIRE),
                any(LocalDate.class))).thenReturn(3);

        int n = service.expirerAbonnementsEchus();

        assertEquals(3, n);
        verify(abonnementDepot).expirerEchus(
                eq(StatutAbonnement.ACTIF),
                eq(StatutAbonnement.EXPIRE),
                any(LocalDate.class));
    }

    @Test
    void changerRenouvellementAuto_passe_a_true() {
        Formule f = formule(1L, 1500, 1);
        Abonnement a = abonnement(5L, 1L, StatutAbonnement.ACTIF, f);
        when(abonnementDepot.findById(5L)).thenReturn(Optional.of(a));
        when(abonnementDepot.save(any())).thenAnswer(i -> i.getArgument(0));

        AbonnementDto dto = service.changerRenouvellementAuto(5L, 1L, true);

        assertTrue(a.getRenouvellementAuto());
        assertTrue(dto.renouvellementAuto());
    }

    // ============ mesAbonnements ============

    @Test
    void mesAbonnements_renvoie_les_abonnements_de_l_utilisateur() {
        Formule f = formule(1L, 1500, 1);
        Abonnement a = abonnement(10L, 1L, StatutAbonnement.ACTIF, f);
        when(abonnementDepot.findByUtilisateurIdOrderByDateDebutDesc(1L))
                .thenReturn(List.of(a));

        List<AbonnementDto> dtos = service.mesAbonnements(1L);

        assertEquals(1, dtos.size());
        assertEquals(10L, dtos.get(0).id());
        assertEquals(1L, dtos.get(0).utilisateurId());
        assertEquals("Mensuel", dtos.get(0).formuleNom());
    }
}