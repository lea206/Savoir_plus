package com.savoirplus.pilotage.service;

import com.savoirplus.lecture.depot.CommentaireDepot;
import com.savoirplus.pilotage.depot.SignalementDepot;
import com.savoirplus.pilotage.entite.Signalement;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Module pilotage (Tchouli) : logique de signalement minimaliste
 * utilisée depuis le module lecture (écran 14, Mvesso-André).
 */
@Service
public class PilotageService {

    private final SignalementDepot signalementDepot;
    private final CommentaireDepot commentaireDepot;

    public PilotageService(SignalementDepot signalementDepot, CommentaireDepot commentaireDepot) {
        this.signalementDepot = signalementDepot;
        this.commentaireDepot = commentaireDepot;
    }

    @Transactional
    public Signalement signalerCommentaire(Long commentaireId, Long utilisateurId, String motifBrut) {
        if (utilisateurId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        }
        if (!commentaireDepot.existsById(commentaireId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Commentaire introuvable.");
        }
        if (signalementDepot.existsByCommentaireIdAndUtilisateurId(commentaireId, utilisateurId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vous avez déjà signalé ce commentaire.");
        }
        String motif = motifBrut == null ? "" : motifBrut.trim().toUpperCase();
        motif = switch (motif) {
            case Signalement.MOTIF_SPAM,
                 Signalement.MOTIF_PROPOS_DEPLACES,
                 Signalement.MOTIF_LIEN_EXTERNE,
                 Signalement.MOTIF_ERREUR_SIGNALEE -> motif;
            default -> Signalement.MOTIF_PROPOS_DEPLACES;
        };
        return signalementDepot.save(new Signalement(motif, commentaireId, utilisateurId));
    }
}
