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
import com.savoirplus.abonnements.mapper.AbonnementMapper;
import com.savoirplus.socle.erreur.ErreurMetier;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

@Service
public class AbonnementService {

    private final AbonnementDepot abonnementDepot;
    private final FormuleDepot formuleDepot;
    private final PaiementDepot paiementDepot;

    public AbonnementService(AbonnementDepot abonnementDepot,
                             FormuleDepot formuleDepot,
                             PaiementDepot paiementDepot) {
        this.abonnementDepot = abonnementDepot;
        this.formuleDepot = formuleDepot;
        this.paiementDepot = paiementDepot;
    }

    @Transactional(readOnly = true)
    public List<AbonnementDto> mesAbonnements(Long utilisateurId) {
        return abonnementDepot.findByUtilisateurIdOrderByDateDebutDesc(utilisateurId)
                .stream()
                .map(AbonnementMapper::versAbonnementDto)
                .toList();
    }

    @Transactional
    public SouscriptionReponse souscrire(Long utilisateurId, SouscriptionRequete req) {
        Formule formule = formuleDepot.findByIdAndActiveTrue(req.formuleId())
                .orElseThrow(() -> ErreurMetier.introuvable(
                        "Formule active introuvable : id=" + req.formuleId()));

        LocalDate aujourdHui = LocalDate.now();
        Abonnement abonnement = new Abonnement();
        abonnement.setMontant(formule.getPrix());
        abonnement.setDateDebut(aujourdHui);
        abonnement.setDateFin(aujourdHui.plusMonths(formule.getDureeMois()));
        abonnement.setStatut(StatutAbonnement.EN_ATTENTE);
        abonnement.setRenouvellementAuto(Boolean.FALSE);
        abonnement.setFormule(formule);
        abonnement.setUtilisateurId(utilisateurId);
        abonnement = abonnementDepot.save(abonnement);

        String reference = genererReference(req.operateur());
        Paiement paiement = new Paiement();
        paiement.setMontant(formule.getPrix());
        paiement.setDatePaiement(OffsetDateTime.now(ZoneOffset.UTC));
        paiement.setOperateur(req.operateur());
        paiement.setNumeroMobileMoney(req.numeroMobileMoney());
        paiement.setReference(reference);
        paiement.setStatut(StatutPaiement.EN_ATTENTE);
        paiement.setAbonnement(abonnement);
        paiementDepot.save(paiement);

        return new SouscriptionReponse(abonnement.getId(), reference, abonnement.getStatut());
    }

    @Transactional
    public PaiementDto simulerPaiement(String reference, boolean succes) {
        Paiement paiement = paiementDepot.findByReference(reference)
                .orElseThrow(() -> ErreurMetier.introuvable(
                        "Paiement introuvable : référence=" + reference));

        if (paiement.getStatut() != StatutPaiement.EN_ATTENTE) {
            throw ErreurMetier.conflit(
                    "Ce paiement a déjà été traité (" + paiement.getStatut() + ")");
        }

        paiement.setDatePaiement(OffsetDateTime.now(ZoneOffset.UTC));
        if (succes) {
            paiement.setStatut(StatutPaiement.REUSSI);
            Abonnement abonnement = paiement.getAbonnement();
            LocalDate aujourdHui = LocalDate.now();
            abonnement.setDateDebut(aujourdHui);
            abonnement.setDateFin(aujourdHui.plusMonths(abonnement.getFormule().getDureeMois()));
            abonnement.setStatut(StatutAbonnement.ACTIF);
            abonnementDepot.save(abonnement);
        } else {
            paiement.setStatut(StatutPaiement.ECHOUE);
        }
        paiementDepot.save(paiement);

        return AbonnementMapper.versPaiementDto(paiement);
    }

    @Transactional
    public AbonnementDto resilier(Long abonnementId, Long utilisateurId) {
        Abonnement a = chargerPourUtilisateur(abonnementId, utilisateurId);
        if (a.getStatut() != StatutAbonnement.ACTIF) {
            throw ErreurMetier.invalide(
                    "Seul un abonnement ACTIF peut être résilié (statut actuel : " + a.getStatut() + ")");
        }
        a.setStatut(StatutAbonnement.RESILIE);
        return AbonnementMapper.versAbonnementDto(abonnementDepot.save(a));
    }

    @Transactional
    public AbonnementDto changerRenouvellementAuto(Long abonnementId, Long utilisateurId, boolean actif) {
        Abonnement a = chargerPourUtilisateur(abonnementId, utilisateurId);
        a.setRenouvellementAuto(actif);
        return AbonnementMapper.versAbonnementDto(abonnementDepot.save(a));
    }

    @Transactional(readOnly = true)
    public boolean aAcces(Long abonnementId) {
        Abonnement a = abonnementDepot.findById(abonnementId)
                .orElseThrow(() -> ErreurMetier.introuvable(
                        "Abonnement introuvable : id=" + abonnementId));
        if (a.getDateFin().isBefore(LocalDate.now())) {
            return false;
        }
        return a.getStatut() == StatutAbonnement.ACTIF
                || a.getStatut() == StatutAbonnement.RESILIE;
    }

    @Transactional
    public int expirerAbonnementsEchus() {
        return abonnementDepot.expirerEchus(
                StatutAbonnement.ACTIF,
                StatutAbonnement.EXPIRE,
                LocalDate.now());
    }

    private Abonnement chargerPourUtilisateur(Long abonnementId, Long utilisateurId) {
        Abonnement a = abonnementDepot.findById(abonnementId)
                .orElseThrow(() -> ErreurMetier.introuvable(
                        "Abonnement introuvable : id=" + abonnementId));
        if (!a.getUtilisateurId().equals(utilisateurId)) {
            throw ErreurMetier.interdit("Cet abonnement n'appartient pas à cet utilisateur");
        }
        return a;
    }

    private String genererReference(Operateur operateur) {
        String prefixe = operateur == Operateur.ORANGE_MONEY ? "SIM-OM-" : "SIM-MOMO-";
        String suffixe;
        do {
            suffixe = UUID.randomUUID().toString()
                    .replace("-", "")
                    .substring(0, 10)
                    .toUpperCase();
        } while (paiementDepot.existsByReference(prefixe + suffixe));
        return prefixe + suffixe;
    }
}