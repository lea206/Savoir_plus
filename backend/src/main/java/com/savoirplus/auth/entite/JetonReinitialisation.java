package com.savoirplus.auth.entite;

/**
 * Table jeton_reinitialisation, décrite dans base-de-donnees/schema.
 */
import jakarta.persistence.* ;
import java.time.Instant ;


@Entity
@Table(name = "jeton_reinitialisation")
public class JetonReinitialisation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name="valeur", unique=true, nullable = false)
    private String valeur;
    
    @Column(name="date_expiration", nullable=false)
    private Instant dateExpiration;
    
    @Column(name="utilise", nullable=false)
    private boolean utilise= false;
    
    @Column(name="utilisateur_id", unique=true, nullable= false)
    private Long utilisateurId;

    public Long getId() {
        return id;
    }

    public String getValeur() {
        return valeur;
    }

    public Instant getDateExpiration() {
        return dateExpiration;
    }

    public boolean isUtilise() {
        return utilise;
    }

    public Long getUtilisateurId() {
        return utilisateurId;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setValeur(String valeur) {
        this.valeur = valeur;
    }

    public void setDateExpiration(Instant dateExpiration) {
        this.dateExpiration = dateExpiration;
    }

    public void setUtilise(boolean utilise) {
        this.utilise = utilise;
    }

    public void setUtilisateurId(Long utilisateurId) {
        this.utilisateurId = utilisateurId;
    }
    
}
