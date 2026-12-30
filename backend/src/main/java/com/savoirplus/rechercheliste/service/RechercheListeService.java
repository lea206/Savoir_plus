package com.savoirplus.rechercheliste.service;

/**
 * Module recherche-liste : règles de gestion.
 * À faire : ajouter @Service et les méthodes.
 */

import com.savoirplus.rechercheliste.depot.ARegarderPlusTardDepot;
import com.savoirplus.rechercheliste.dto.PlusTardDto;
import com.savoirplus.rechercheliste.entite.ARegarderPlusTard;
import com.savoirplus.rechercheliste.entite.ARegarderPlusTardId;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RechercheListeService {

    private final ARegarderPlusTardDepot depot;

    public RechercheListeService(ARegarderPlusTardDepot depot) {
        this.depot = depot;
    }

    /** La liste de l'élève, de la plus récente à la plus ancienne. */
    public List<PlusTardDto> lister(Long utilisateurId) {
        return depot.listerPourUtilisateur(utilisateurId).stream()
                .map(l -> new PlusTardDto(
                        l.getLeconId(),
                        l.getTitre(),
                        l.getMiniature(),
                        l.getStatut(),
                        Boolean.TRUE.equals(l.getReserveeAbonnes()),
                        l.getChapitreId(),
                        l.getChapitreTitre(),
                        l.getDateAjout()))
                .toList();
    }

    /** Ajoute une leçon à la liste (RG-8 : une seule fois par élève). */
    public void ajouter(Long utilisateurId, Long leconId) {
        if (!depot.leconAffichable(leconId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Leçon introuvable");
        }
        ARegarderPlusTardId id = new ARegarderPlusTardId(utilisateurId, leconId);
        if (!depot.existsById(id)) {
            depot.save(new ARegarderPlusTard(utilisateurId, leconId));
        }
    }

    /** Retire une leçon de la liste (sans erreur si elle n'y était pas). */
    public void retirer(Long utilisateurId, Long leconId) {
        depot.deleteById(new ARegarderPlusTardId(utilisateurId, leconId));
    }

        /** Id de l'élève à partir de son courriel (identité fournie par le jeton). */
    // public Long idUtilisateur(String courriel) {
    //     return depot.trouverIdUtilisateurParCourriel(courriel)
    //             .orElseThrow(() -> new ResponseStatusException(
    //                     HttpStatus.UNAUTHORIZED, "Utilisateur inconnu ou désactivé"));
    // }
}