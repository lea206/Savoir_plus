package com.savoirplus.abonnements.controleur;

import com.savoirplus.abonnements.dto.AbonnementDto;
import com.savoirplus.abonnements.dto.FormuleDto;
import com.savoirplus.abonnements.dto.PaiementDto;
import com.savoirplus.abonnements.dto.RenouvellementRequete;
import com.savoirplus.abonnements.dto.SouscriptionReponse;
import com.savoirplus.abonnements.dto.SouscriptionRequete;
import com.savoirplus.abonnements.service.AbonnementService;
import com.savoirplus.abonnements.service.FormuleService;
import com.savoirplus.socle.erreur.ErreurMetier;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/abonnements")
public class AbonnementControleur {

    private final AbonnementService abonnementService;
    private final FormuleService formuleService;

    public AbonnementControleur(AbonnementService abonnementService,
                                FormuleService formuleService) {
        this.abonnementService = abonnementService;
        this.formuleService = formuleService;
    }

    @GetMapping("/formules")
    public List<FormuleDto> formules() {
        return formuleService.listerActives();
    }

    @GetMapping("/me")
    public List<AbonnementDto> mesAbonnements(Authentication authentication) {
        return abonnementService.mesAbonnements(utilisateurCourant(authentication));
    }

    @PostMapping("/souscrire")
    @ResponseStatus(HttpStatus.CREATED)
    public SouscriptionReponse souscrire(Authentication authentication,
                                         @Valid @RequestBody SouscriptionRequete requete) {
        return abonnementService.souscrire(utilisateurCourant(authentication), requete);
    }

    @PostMapping("/paiements/{reference}/simuler")
    public PaiementDto simulerPaiement(@PathVariable String reference,
                                       @RequestParam(defaultValue = "true") boolean succes) {
        return abonnementService.simulerPaiement(reference, succes);
    }

    @PatchMapping("/{id}/resilier")
    public AbonnementDto resilier(Authentication authentication,
                                  @PathVariable Long id) {
        return abonnementService.resilier(id, utilisateurCourant(authentication));
    }

    @PatchMapping("/{id}/renouvellement-auto")
    public AbonnementDto renouvellementAuto(Authentication authentication,
                                            @PathVariable Long id,
                                            @Valid @RequestBody RenouvellementRequete requete) {
        return abonnementService.changerRenouvellementAuto(
                id, utilisateurCourant(authentication), requete.actif());
    }

    /**
     * Extrait l'ID utilisateur depuis l'Authentication Spring Security.
     *
     * ⚠️ À ADAPTER au moment où le socle implémentera la sécurité JWT :
     *  - si le subject du JWT est l'ID (numérique) → OK en l'état
     *  - si le subject est l'email → injecter UtilisateurDepot et faire
     *    utilisateurDepot.findByCourriel(authentication.getName()) → getId()
     *  - si un UserDetails custom avec getId() est fourni → l'utiliser directement
     */
    private Long utilisateurCourant(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw ErreurMetier.interdit("Utilisateur non authentifié");
        }
        String identifiant = authentication.getName();
        try {
            return Long.parseLong(identifiant);
        } catch (NumberFormatException ex) {
            throw ErreurMetier.interdit(
                    "Impossible de déterminer l'utilisateur courant. "
                    + "Adapter utilisateurCourant() selon le format du JWT émis par le socle.");
        }
    }
}