package com.savoirplus.lecture.entite;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

/**
 * Table commentaire (module lecture, Mvesso-André).
 * Texte non vide, 500 caractères au plus (RG-10).
 * Alignée sur base-de-donnees/schema/04_lecture.sql.
 */
@Entity
@Table(name = "commentaire")
public class Commentaire {

    public static final String STATUT_PUBLIE = "PUBLIE";
    public static final String STATUT_EN_ATTENTE = "EN_ATTENTE";
    public static final String STATUT_MASQUE = "MASQUE";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 500)
    private String texte;

    @Column(name = "date_commentaire", nullable = false)
    private OffsetDateTime dateCommentaire = OffsetDateTime.now();

    @Column(nullable = false, length = 20)
    private String statut = STATUT_PUBLIE;

    @Column(name = "utilisateur_id", nullable = false)
    private Long utilisateurId;

    @Column(name = "lecon_id", nullable = false)
    private Long leconId;

    public Commentaire() {}

    public Commentaire(String texte, Long utilisateurId, Long leconId) {
        this.texte = texte;
        this.utilisateurId = utilisateurId;
        this.leconId = leconId;
        this.dateCommentaire = OffsetDateTime.now();
        this.statut = STATUT_PUBLIE;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTexte() { return texte; }
    public void setTexte(String texte) { this.texte = texte; }

    public OffsetDateTime getDateCommentaire() { return dateCommentaire; }
    public void setDateCommentaire(OffsetDateTime dateCommentaire) { this.dateCommentaire = dateCommentaire; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public Long getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(Long utilisateurId) { this.utilisateurId = utilisateurId; }

    public Long getLeconId() { return leconId; }
    public void setLeconId(Long leconId) { this.leconId = leconId; }
}
