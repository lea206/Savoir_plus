package com.savoirplus.rechercheliste.entite;

/**
 * Table a_regarder_plus_tard, décrite dans base-de-donnees/schema.
 * À faire : ajouter @Entity, @Table(name = "a_regarder_plus_tard") et les attributs.
 */
// package com.savoirplus.rechercherliste.entite;


import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;

/**
 * Table a_regarder_plus_tard, décrite dans base-de-donnees/schema.
 */
@Entity
@Table(name = "a_regarder_plus_tard")
public class ARegarderPlusTard {

    @EmbeddedId
    private ARegarderPlusTardId id;

    @Column(name = "date_ajout", nullable = false)
    private OffsetDateTime dateAjout;

    public ARegarderPlusTard() { }

    public ARegarderPlusTard(Long utilisateurId, Long leconId) {
        this.id = new ARegarderPlusTardId(utilisateurId, leconId);
        this.dateAjout = OffsetDateTime.now();
    }

    public ARegarderPlusTardId getId() { return id; }
    public OffsetDateTime getDateAjout() { return dateAjout; }
}