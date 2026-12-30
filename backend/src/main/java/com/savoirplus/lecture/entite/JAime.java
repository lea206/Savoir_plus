package com.savoirplus.lecture.entite;

import jakarta.persistence.*;
import java.io.Serializable;
import java.time.OffsetDateTime;
import java.util.Objects;

/**
 * Table j_aime (module lecture, Mvesso-André).
 * Clé primaire composite (utilisateur_id, lecon_id), alignée sur 04_lecture.sql.
 */
@Entity
@Table(name = "j_aime")
@IdClass(JAime.JAimeId.class)
public class JAime {

    @Id
    @Column(name = "utilisateur_id", nullable = false)
    private Long utilisateurId;

    @Id
    @Column(name = "lecon_id", nullable = false)
    private Long leconId;

    @Column(name = "date_jaime", nullable = false)
    private OffsetDateTime dateJaime = OffsetDateTime.now();

    public JAime() {}

    public JAime(Long utilisateurId, Long leconId) {
        this.utilisateurId = utilisateurId;
        this.leconId = leconId;
        this.dateJaime = OffsetDateTime.now();
    }

    public Long getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(Long utilisateurId) { this.utilisateurId = utilisateurId; }

    public Long getLeconId() { return leconId; }
    public void setLeconId(Long leconId) { this.leconId = leconId; }

    public OffsetDateTime getDateJaime() { return dateJaime; }
    public void setDateJaime(OffsetDateTime dateJaime) { this.dateJaime = dateJaime; }

    public static class JAimeId implements Serializable {
        private Long utilisateurId;
        private Long leconId;

        public JAimeId() {}

        public JAimeId(Long utilisateurId, Long leconId) {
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
            if (!(o instanceof JAimeId that)) return false;
            return Objects.equals(utilisateurId, that.utilisateurId) && Objects.equals(leconId, that.leconId);
        }

        @Override
        public int hashCode() {
            return Objects.hash(utilisateurId, leconId);
        }
    }
}
