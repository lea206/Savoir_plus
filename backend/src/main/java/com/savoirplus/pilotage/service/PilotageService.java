package com.savoirplus.pilotage.service;

import com.savoirplus.lecture.depot.CommentaireDepot;
import com.savoirplus.pilotage.depot.SignalementDepot;
import com.savoirplus.pilotage.entite.Signalement;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.savoirplus.socle.erreur.ErreurMetier;

/**
 * Module pilotage (Tchouli) : logique de signalement minimaliste
 * utilisée depuis le module lecture (écran 14, Mvesso-André).
 */
@Service
public class PilotageService {

    private final SignalementDepot signalementDepot;
    private final CommentaireDepot commentaireDepot;
    private final ModerationService moderation;

    public PilotageService(SignalementDepot signalementDepot, CommentaireDepot commentaireDepot, ModerationService moderation) {
        this.signalementDepot = signalementDepot;
        this.commentaireDepot = commentaireDepot;
        this.moderation = moderation;
    }

    @Transactional
    public Signalement signalerCommentaire(Long commentaireId, Long utilisateurId, String motifBrut) {
        if (utilisateurId == null) {
            throw new ErreurMetier(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        }
        if (!commentaireDepot.existsById(commentaireId)) {
            throw new ErreurMetier(HttpStatus.NOT_FOUND, "Commentaire introuvable.");
        }
        if (signalementDepot.existsByCommentaireIdAndUtilisateurId(commentaireId, utilisateurId)) {
            throw new ErreurMetier(HttpStatus.CONFLICT, "Vous avez déjà signalé ce commentaire.");
        }
        String motif = motifBrut == null ? "" : motifBrut.trim().toUpperCase();
        motif = switch (motif) {
            case Signalement.MOTIF_SPAM,
                 Signalement.MOTIF_PROPOS_DEPLACES,
                 Signalement.MOTIF_LIEN_EXTERNE,
                 Signalement.MOTIF_ERREUR_SIGNALEE -> motif;
            default -> Signalement.MOTIF_PROPOS_DEPLACES;
        };
        Signalement signalement = signalementDepot.saveAndFlush(new Signalement(motif, commentaireId, utilisateurId));
        moderation.masquerSiSeuilAtteint(commentaireId);
        return signalement;
    }
}
