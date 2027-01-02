package com.savoirplus.rechercheliste.controleur;

import com.savoirplus.rechercheliste.dto.LeconVueDto;
import com.savoirplus.rechercheliste.service.HistoriqueService;
import com.savoirplus.rechercheliste.dto.PlusTardDto;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import com.savoirplus.rechercheliste.service.RechercheListeService;
import com.savoirplus.rechercheliste.dto.ReponseRechercheDto;
import org.springframework.web.bind.annotation.RequestParam;
import com.savoirplus.rechercheliste.dto.FiltreChapitreDto;


/**
 * Module recherche-liste : routes de l'API.
 * <br>GET /api/recherche
 * <br>GET, POST, DELETE /api/plus-tard
 * <br>GET /api/historique
 */

@RestController
@RequestMapping("/api")
public class RechercheListeControleur {                               // la classe

    private final RechercheListeService service;                      // le type du champ

    private final HistoriqueService historique;

    public RechercheListeControleur(RechercheListeService service, HistoriqueService historique) {  // le constructeur
        this.historique = historique;
        this.service = service;
    }
    @GetMapping("/plus-tard") 
    public List<PlusTardDto> lister(Principal principal) {
        return service.lister(idConnecte(principal));
    }

    @PostMapping("/plus-tard/{leconId}")
    @ResponseStatus(HttpStatus.CREATED)
    public void ajouter(@PathVariable Long leconId, Principal principal) {
        service.ajouter(idConnecte(principal), leconId);
    }

    @DeleteMapping("/plus-tard/{leconId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void retirer(@PathVariable Long leconId, Principal principal) {
        service.retirer(idConnecte(principal), leconId);
    }

    /** Le jeton porte l'id de l'utilisateur, que Spring donne comme nom. */
    private Long idConnecte(Principal principal) {
        return Long.parseLong(principal.getName());
    }

    @GetMapping("/recherche")
    public ReponseRechercheDto rechercher(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long matiere,
            @RequestParam(required = false) Long chapitre,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int taille) {
        return service.rechercher(q, matiere, chapitre, page, taille);
    }

    @GetMapping("/recherche/filtres")
    public List<FiltreChapitreDto> filtres() {
        return service.filtres();
    }

    /** Écran 16 : les leçons déjà regardées par l'élève connecté. */
    @GetMapping("/historique")
    public List<LeconVueDto> historique(Principal principal) {
        return historique.lister(idConnecte(principal));
    }
}
