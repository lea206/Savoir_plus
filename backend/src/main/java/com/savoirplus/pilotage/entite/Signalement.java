package com.savoirplus.pilotage.entite;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Table signalement (module pilotage, Tchouli).
 * Implémentation minimale ajoutée pour la route de signalement utilisée
 * depuis l'écran 14 du module lecture (Mvesso-André).
 */
@Entity
@Table(name = "signalement")
public class Signalement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String motif;

    @Column(name = "date_signalement", nullable = false)
    private LocalDateTime dateSignalement = LocalDateTime.now();

    @Column(nullable = false)
    private Boolean traite = false;

    @Column(name = "commentaire_id", nullable = false)
    private Long commentaireId;

    @Column(name = "utilisateur_id", nullable = false)
    private Long utilisateurId;

    public Signalement() {}

    public Signalement(String motif, Long commentaireId, Long utilisateurId) {
        this.motif = motif;
        this.commentaireId = commentaireId;
        this.utilisateurId = utilisateurId;
        this.dateSignalement = LocalDateTime.now();
        this.traite = false;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getMotif() { return motif; }
    public void setMotif(String motif) { this.motif = motif; }

    public LocalDateTime getDateSignalement() { return dateSignalement; }
    public void setDateSignalement(LocalDateTime dateSignalement) { this.dateSignalement = dateSignalement; }

    public Boolean getTraite() { return traite; }
    public void setTraite(Boolean traite) { this.traite = traite; }

    public Long getCommentaireId() { return commentaireId; }
    public void setCommentaireId(Long commentaireId) { this.commentaireId = commentaireId; }

    public Long getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(Long utilisateurId) { this.utilisateurId = utilisateurId; }
}
