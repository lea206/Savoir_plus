package com.savoirplus.abonnements.service;

import com.savoirplus.abonnements.depot.FormuleDepot;
import com.savoirplus.abonnements.dto.FormuleDto;
import com.savoirplus.abonnements.dto.FormuleRequete;
import com.savoirplus.abonnements.entite.Formule;
import com.savoirplus.abonnements.mapper.AbonnementMapper;
import com.savoirplus.socle.erreur.ErreurMetier;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FormuleService {

    private final FormuleDepot formuleDepot;

    public FormuleService(FormuleDepot formuleDepot) {
        this.formuleDepot = formuleDepot;
    }

    @Transactional(readOnly = true)
    public List<FormuleDto> listerActives() {
        return formuleDepot.findByActiveTrueOrderByPrixAsc()
                .stream()
                .map(AbonnementMapper::versFormuleDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FormuleDto> listerToutes() {
        return formuleDepot.findAllByOrderByPrixAsc()
                .stream()
                .map(AbonnementMapper::versFormuleDto)
                .toList();
    }

    @Transactional
    public FormuleDto creer(FormuleRequete req) {
        if (formuleDepot.existsByNomIgnoreCase(req.nom())) {
            throw ErreurMetier.conflit("Une formule avec ce nom existe déjà : " + req.nom());
        }
        Formule f = new Formule();
        f.setNom(req.nom().trim());
        f.setPrix(req.prix());
        f.setDureeMois(req.dureeMois());
        f.setAvantages(req.avantages() != null ? req.avantages() : new String[0]);
        f.setActive(req.active() != null ? req.active() : Boolean.TRUE);
        return AbonnementMapper.versFormuleDto(formuleDepot.save(f));
    }

    @Transactional
    public FormuleDto modifier(Long id, FormuleRequete req) {
        Formule f = formuleDepot.findById(id)
                .orElseThrow(() -> ErreurMetier.introuvable("Formule introuvable : id=" + id));

        String nouveauNom = req.nom().trim();
        if (!f.getNom().equalsIgnoreCase(nouveauNom)
                && formuleDepot.existsByNomIgnoreCase(nouveauNom)) {
            throw ErreurMetier.conflit("Une formule avec ce nom existe déjà : " + nouveauNom);
        }

        f.setNom(nouveauNom);
        f.setPrix(req.prix());
        f.setDureeMois(req.dureeMois());
        if (req.avantages() != null) {
            f.setAvantages(req.avantages());
        }
        if (req.active() != null) {
            f.setActive(req.active());
        }
        return AbonnementMapper.versFormuleDto(formuleDepot.save(f));
    }

    @Transactional
    public FormuleDto basculerActive(Long id, boolean active) {
        Formule f = formuleDepot.findById(id)
                .orElseThrow(() -> ErreurMetier.introuvable("Formule introuvable : id=" + id));
        f.setActive(active);
        return AbonnementMapper.versFormuleDto(formuleDepot.save(f));
    }
}