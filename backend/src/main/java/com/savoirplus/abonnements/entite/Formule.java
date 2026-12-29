package com.savoirplus.abonnements.entite;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Offre tarifaire d'abonnement (ex. Mensuel, Trimestriel, Annuel).
 * Table : formule.
 */
@Entity
@Table(name = "formule")
public class Formule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String nom;

    @Column(nullable = false)
    private Integer prix;

    @Column(name = "duree_mois", nullable = false)
    private Integer dureeMois;

    /**
     * Colonne PostgreSQL TEXT[].
     * Hibernate 6/7 : @JdbcTypeCode(SqlTypes.ARRAY) + String[] mappe correctement.
     */
    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "avantages", nullable = false, columnDefinition = "text[]")
    private String[] avantages = new String[0];

    @Column(nullable = false)
    private Boolean active = true;

    // --- getters / setters (pas de Lombok) ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public Integer getPrix() { return prix; }
    public void setPrix(Integer prix) { this.prix = prix; }

    public Integer getDureeMois() { return dureeMois; }
    public void setDureeMois(Integer dureeMois) { this.dureeMois = dureeMois; }

    public String[] getAvantages() { return avantages; }
    public void setAvantages(String[] avantages) { this.avantages = avantages; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}