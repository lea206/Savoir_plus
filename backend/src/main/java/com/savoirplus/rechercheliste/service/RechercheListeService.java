package com.savoirplus.rechercheliste.service;

import com.savoirplus.rechercheliste.dto.FiltreChapitreDto;
import com.savoirplus.rechercheliste.depot.ARegarderPlusTardDepot;
import com.savoirplus.rechercheliste.dto.PlusTardDto;
import com.savoirplus.rechercheliste.entite.ARegarderPlusTard;
import com.savoirplus.rechercheliste.entite.ARegarderPlusTardId;
import java.util.List;
import org.springframework.stereotype.Service;
import com.savoirplus.rechercheliste.depot.RechercheLigne;
import com.savoirplus.rechercheliste.dto.ReponseRechercheDto;
import com.savoirplus.rechercheliste.dto.ResultatRechercheDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import com.savoirplus.socle.erreur.ErreurMetier;
import com.savoirplus.rechercheliste.dto.FiltreChapitreDto;

/**
 * Module recherche-liste : règles de gestion.
 * À faire : ajouter @Service et les méthodes.
 */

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
                        l.getMatiereNom(),
                        l.getSymbole(),
                        l.getCouleur(),
                        l.getDateAjout()))
                .toList();
    }

    /** Ajoute une leçon à la liste (RG-8 : une seule fois par élève). */
    public void ajouter(Long utilisateurId, Long leconId) {
        if (!depot.leconAffichable(leconId)) {
            throw ErreurMetier.introuvable("Leçon introuvable");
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

        /** Les chapitres publiés, pour les filtres de la recherche. */
    public List<FiltreChapitreDto> filtres() {
        return depot.listerChapitresPourFiltres().stream()
                .map(l -> new FiltreChapitreDto(
                        l.getChapitreId(), l.getChapitreTitre(), l.getClasseNom(),
                        l.getMatiereId(), l.getMatiereNom()))
                .toList();
    }

           /** Recherche par mots-clés avec filtres facultatifs, par pages. */
    public ReponseRechercheDto rechercher(String q, Long matiereId, Long chapitreId,
                                          int page, int taille) {
        // 1. on nettoie les valeurs reçues du navigateur
        String motif = (q == null || q.isBlank()) ? null : "%" + q.trim() + "%";
        int pageSure = Math.max(page, 0);
        int tailleSure = Math.min(Math.max(taille, 1), 50);

        // 2. on interroge la base
        Page<RechercheLigne> resultat =
                depot.rechercher(motif, matiereId, chapitreId, PageRequest.of(pageSure, tailleSure));

        // 3. on transforme chaque ligne en fiche pour l'écran
        List<ResultatRechercheDto> liste = resultat.getContent().stream()
                .map(l -> new ResultatRechercheDto(
                        l.getLeconId(), l.getTitre(), l.getMiniature(), l.getStatut(),
                        Boolean.TRUE.equals(l.getReserveeAbonnes()), l.getDuree(),
                        l.getChapitreId(), l.getChapitreTitre(),
                        l.getMatiereId(), l.getMatiereNom(), l.getSymbole(), l.getCouleur()))
                .toList();

        return new ReponseRechercheDto(liste, pageSure, tailleSure,
                resultat.getTotalElements(), resultat.getTotalPages());
    }
}