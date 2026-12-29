package com.savoirplus.lecture.entite;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Table j_aime (module lecture, Mvesso-André).
 * Couple unique (utilisateur_id, lecon_id).
 */
@Entity
@Table(
    name = "j_aime",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_jaime_utilisateur_lecon",
        columnNames = {"utilisateur_id", "lecon_id"}
    )
)
public class JAime {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "utilisateur_id", nullable = false)
    private Long utilisateurId;

    @Column(name = "lecon_id", nullable = false)
    private Long leconId;

    @Column(name = "date_jaime", nullable = false)
    private LocalDateTime dateJaime = LocalDateTime.now();

    public JAime() {}

    public JAime(Long utilisateurId, Long leconId) {
        this.utilisateurId = utilisateurId;
        this.leconId = leconId;
        this.dateJaime = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(Long utilisateurId) { this.utilisateurId = utilisateurId; }

    public Long getLeconId() { return leconId; }
    public void setLeconId(Long leconId) { this.leconId = leconId; }

    public LocalDateTime getDateJaime() { return dateJaime; }
    public void setDateJaime(LocalDateTime dateJaime) { this.dateJaime = dateJaime; }
}
