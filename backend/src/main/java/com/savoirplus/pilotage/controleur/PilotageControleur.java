package com.savoirplus.pilotage.controleur;

import com.savoirplus.pilotage.entite.Signalement;
import com.savoirplus.pilotage.service.PilotageService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Module pilotage (Tchouli) : route de signalement d'un commentaire
 * utilisée depuis l'écran 14 du module lecture (Mvesso-André).
 */
@RestController
public class PilotageControleur {

    private final PilotageService pilotageService;

    public PilotageControleur(PilotageService pilotageService) {
        this.pilotageService = pilotageService;
    }

    public record RequeteSignalement(String motif) {}

    @PostMapping("/api/commentaires/{id}/signalement")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> signaler(
        @PathVariable("id") Long commentaireId,
        @RequestBody(required = false) RequeteSignalement requete,
        Authentication authentication,
        @RequestHeader(value = "X-Utilisateur-Id", required = false) Long headerUtilisateurId
    ) {
        Long utilisateurId = null;
        if (authentication != null && authentication.isAuthenticated() && authentication.getName() != null) {
            try {
                utilisateurId = Long.parseLong(authentication.getName());
            } catch (NumberFormatException ignored) {
            }
        }
        if (utilisateurId == null) {
            utilisateurId = headerUtilisateurId;
        }
        String motif = requete != null ? requete.motif() : null;
        Signalement s = pilotageService.signalerCommentaire(commentaireId, utilisateurId, motif);
        return Map.of("id", s.getId(), "commentaireId", s.getCommentaireId(), "statut", "signale");
    }
}
