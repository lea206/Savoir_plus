package com.savoirplus.gestionlecons.entite;

import jakarta.persistence.*;

/**
 * Table fichier_joint (module gestion-lecons, Kongni).
 * Implémentation minimale ajoutée en dépendance amont du module lecture (Mvesso-André),
 * alignée sur base-de-donnees/schema/03_gestion_lecons.sql.
 */
@Entity
@Table(name = "fichier_joint")
public class FichierJoint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false)
    private String chemin;

    /** Taille en octets. */
    private Long taille;

    @Column(name = "lecon_id", nullable = false)
    private Long leconId;

    public FichierJoint() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getChemin() { return chemin; }
    public void setChemin(String chemin) { this.chemin = chemin; }

    public Long getTaille() { return taille; }
    public void setTaille(Long taille) { this.taille = taille; }

    public Long getLeconId() { return leconId; }
    public void setLeconId(Long leconId) { this.leconId = leconId; }
}
