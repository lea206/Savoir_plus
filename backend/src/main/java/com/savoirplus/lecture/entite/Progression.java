package com.savoirplus.lecture.entite;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Table progression (module lecture, Mvesso-André).
 * Couple unique (utilisateur_id, lecon_id).
 */
@Entity
@Table(
    name = "progression",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_progression_utilisateur_lecon",
        columnNames = {"utilisateur_id", "lecon_id"}
    )
)
public class Progression {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "utilisateur_id", nullable = false)
    private Long utilisateurId;

    @Column(name = "lecon_id", nullable = false)
    private Long leconId;

    /** Position atteinte dans la vidéo, en secondes. */
    @Column(name = "derniere_position", nullable = false)
    private Integer dernierePosition = 0;

    /** Passé à true dès que la lecture atteint 90 % de la durée. */
    @Column(nullable = false)
    private Boolean terminee = false;

    @Column(name = "date_maj", nullable = false)
    private LocalDateTime dateMaj = LocalDateTime.now();

    public Progression() {}

    public Progression(Long utilisateurId, Long leconId, Integer dernierePosition, Boolean terminee) {
        this.utilisateurId = utilisateurId;
        this.leconId = leconId;
        this.dernierePosition = dernierePosition;
        this.terminee = terminee;
        this.dateMaj = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(Long utilisateurId) { this.utilisateurId = utilisateurId; }

    public Long getLeconId() { return leconId; }
    public void setLeconId(Long leconId) { this.leconId = leconId; }

    public Integer getDernierePosition() { return dernierePosition; }
    public void setDernierePosition(Integer dernierePosition) { this.dernierePosition = dernierePosition; }

    public Boolean getTerminee() { return terminee; }
    public void setTerminee(Boolean terminee) { this.terminee = terminee; }

    public LocalDateTime getDateMaj() { return dateMaj; }
    public void setDateMaj(LocalDateTime dateMaj) { this.dateMaj = dateMaj; }
}
