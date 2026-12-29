package com.savoirplus.abonnements.service;

import com.savoirplus.abonnements.depot.PaiementDepot;
import com.savoirplus.abonnements.dto.PaiementDto;
import com.savoirplus.abonnements.mapper.AbonnementMapper;
import com.savoirplus.socle.erreur.ErreurMetier;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PaiementService {

    private final PaiementDepot paiementDepot;

    public PaiementService(PaiementDepot paiementDepot) {
        this.paiementDepot = paiementDepot;
    }

    @Transactional(readOnly = true)
    public PaiementDto trouverParReference(String reference) {
        return paiementDepot.findByReference(reference)
                .map(AbonnementMapper::versPaiementDto)
                .orElseThrow(() -> ErreurMetier.introuvable(
                        "Paiement introuvable : référence=" + reference));
    }

    @Transactional(readOnly = true)
    public Page<PaiementDto> listerParAbonnement(Long abonnementId, Pageable pageable) {
        return paiementDepot
                .findByAbonnementIdOrderByDatePaiementDesc(abonnementId, pageable)
                .map(AbonnementMapper::versPaiementDto);
    }

    @Transactional(readOnly = true)
    public List<PaiementDto> listerTous() {
        return paiementDepot.findAll()
                .stream()
                .map(AbonnementMapper::versPaiementDto)
                .toList();
    }
}