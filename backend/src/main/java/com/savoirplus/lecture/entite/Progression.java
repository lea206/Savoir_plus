package com.savoirplus.lecture.entite;

import jakarta.persistence.*;
import java.io.Serializable;
import java.time.OffsetDateTime;
import java.util.Objects;

/**
 * Table progression (module lecture, Mvesso-André).
 * Clé primaire composite (utilisateur_id, lecon_id), alignée sur 04_lecture.sql.
 */
@Entity
@Table(name = "progression")
@IdClass(Progression.ProgressionId.class)
public class Progression {

    @Id
    @Column(name = "utilisateur_id", nullable = false)
    private Long utilisateurId;

    @Id
    @Column(name = "lecon_id", nullable = false)
    private Long leconId;

    /** Position atteinte dans la vidéo, en secondes. */
    @Column(name = "derniere_position", nullable = false)
    private Integer dernierePosition = 0;

    /** Passé à true dès que la lecture atteint 90 % de la durée. */
    @Column(nullable = false)
    private Boolean terminee = false;

    @Column(name = "date_maj", nullable = false)
    private OffsetDateTime dateMaj = OffsetDateTime.now();

    @Column(name = "temps_visionne", nullable = false)
    private Integer tempsVisionne = 0;

    @Column(name = "qualite_choisie", length = 10)
    private String qualiteChoisie;

    @Column(name = "appareil", length = 100)
    private String appareil;

    public Progression() {}

    public Progression(Long utilisateurId, Long leconId, Integer dernierePosition, Boolean terminee) {
        this.utilisateurId = utilisateurId;
        this.leconId = leconId;
        this.dernierePosition = dernierePosition;
        this.terminee = terminee;
        this.dateMaj = OffsetDateTime.now();
        this.tempsVisionne = 0;
    }

    public Long getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(Long utilisateurId) { this.utilisateurId = utilisateurId; }

    public Long getLeconId() { return leconId; }
    public void setLeconId(Long leconId) { this.leconId = leconId; }

    public Integer getDernierePosition() { return dernierePosition; }
    public void setDernierePosition(Integer dernierePosition) { this.dernierePosition = dernierePosition; }

    public Boolean getTerminee() { return terminee; }
    public void setTerminee(Boolean terminee) { this.terminee = terminee; }

    public OffsetDateTime getDateMaj() { return dateMaj; }
    public void setDateMaj(OffsetDateTime dateMaj) { this.dateMaj = dateMaj; }

    public Integer getTempsVisionne() { return tempsVisionne; }
    public void setTempsVisionne(Integer tempsVisionne) { this.tempsVisionne = tempsVisionne; }

    public String getQualiteChoisie() { return qualiteChoisie; }
    public void setQualiteChoisie(String qualiteChoisie) { this.qualiteChoisie = qualiteChoisie; }

    public String getAppareil() { return appareil; }
    public void setAppareil(String appareil) { this.appareil = appareil; }

    public static class ProgressionId implements Serializable {
        private Long utilisateurId;
        private Long leconId;

        public ProgressionId() {}

        public ProgressionId(Long utilisateurId, Long leconId) {
            this.utilisateurId = utilisateurId;
            this.leconId = leconId;
        }

        public Long getUtilisateurId() { return utilisateurId; }
        public void setUtilisateurId(Long utilisateurId) { this.utilisateurId = utilisateurId; }

        public Long getLeconId() { return leconId; }
        public void setLeconId(Long leconId) { this.leconId = leconId; }

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (!(o instanceof ProgressionId that)) return false;
            return Objects.equals(utilisateurId, that.utilisateurId) && Objects.equals(leconId, that.leconId);
        }

        @Override
        public int hashCode() {
            return Objects.hash(utilisateurId, leconId);
        }
    }
}
