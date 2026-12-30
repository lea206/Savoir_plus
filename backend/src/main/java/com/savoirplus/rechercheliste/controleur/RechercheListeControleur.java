package com.savoirplus.rechercheliste.controleur;

/**
 * Module recherche-liste : routes de l'API.
 * <br>GET /api/recherche
 * <br>GET, POST, DELETE /api/plus-tard
 * <br>GET /api/historique
 * À faire : ajouter @RestController et les méthodes.
 */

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
import com.savoirplus.rechercheliste.service.RechercheListeService;   // l'import


@RestController
@RequestMapping("/api/plus-tard")


public class RechercheListeControleur {                               // la classe

    private final RechercheListeService service;                      // le type du champ

    public RechercheListeControleur(RechercheListeService service) {  // le constructeur
        this.service = service;
    }
    @GetMapping
    public List<PlusTardDto> lister(Principal principal) {
        return service.lister(idConnecte(principal));
    }

    @PostMapping("/{leconId}")
    @ResponseStatus(HttpStatus.CREATED)
    public void ajouter(@PathVariable Long leconId, Principal principal) {
        service.ajouter(idConnecte(principal), leconId);
    }

    @DeleteMapping("/{leconId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void retirer(@PathVariable Long leconId, Principal principal) {
        service.retirer(idConnecte(principal), leconId);
    }

    /**
     * TODO : à remplacer dès qu'Abondo répond.
     * Principal.getName() donnera l'e-mail de l'élève connecté ; il faudra
     * en déduire l'id (colonne utilisateur.id). Pour l'instant : id provisoire.
     */
    private Long idConnecte(Principal principal) {
        return Long.parseLong(principal.getName());
    }
}