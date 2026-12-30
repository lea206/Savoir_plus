package com.savoirplus.rechercheliste.entite;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class ARegarderPlusTardId implements Serializable {

    @Column(name = "utilisateur_id")
    private Long utilisateurId;

    @Column(name = "lecon_id")
    private Long leconId;

    public ARegarderPlusTardId() { }

    public ARegarderPlusTardId(Long utilisateurId, Long leconId) {
        this.utilisateurId = utilisateurId;
        this.leconId = leconId;
    }

    public Long getUtilisateurId() { return utilisateurId; }
    public Long getLeconId() { return leconId; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ARegarderPlusTardId)) return false;
        ARegarderPlusTardId autre = (ARegarderPlusTardId) o;
        return Objects.equals(utilisateurId, autre.utilisateurId)
            && Objects.equals(leconId, autre.leconId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(utilisateurId, leconId);
    }
}