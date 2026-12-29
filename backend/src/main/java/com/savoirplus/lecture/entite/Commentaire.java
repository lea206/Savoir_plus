package com.savoirplus.lecture.entite;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Table commentaire (module lecture, Mvesso-André).
 * Texte non vide, 500 caractères au plus (RG-10).
 */
@Entity
@Table(name = "commentaire")
public class Commentaire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 500)
    private String texte;

    @Column(name = "date_commentaire", nullable = false)
    private LocalDateTime dateCommentaire = LocalDateTime.now();

    @Column(nullable = false)
    private Boolean masque = false;

    @Column(name = "utilisateur_id", nullable = false)
    private Long utilisateurId;

    @Column(name = "lecon_id", nullable = false)
    private Long leconId;

    public Commentaire() {}

    public Commentaire(String texte, Long utilisateurId, Long leconId) {
        this.texte = texte;
        this.utilisateurId = utilisateurId;
        this.leconId = leconId;
        this.dateCommentaire = LocalDateTime.now();
        this.masque = false;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTexte() { return texte; }
    public void setTexte(String texte) { this.texte = texte; }

    public LocalDateTime getDateCommentaire() { return dateCommentaire; }
    public void setDateCommentaire(LocalDateTime dateCommentaire) { this.dateCommentaire = dateCommentaire; }

    public Boolean getMasque() { return masque; }
    public void setMasque(Boolean masque) { this.masque = masque; }

    public Long getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(Long utilisateurId) { this.utilisateurId = utilisateurId; }

    public Long getLeconId() { return leconId; }
    public void setLeconId(Long leconId) { this.leconId = leconId; }
}
