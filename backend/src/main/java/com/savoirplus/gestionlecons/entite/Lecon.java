package com.savoirplus.gestionlecons.entite;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Table lecon (module gestion-lecons, Kongni).
 * Implémentation minimale ajoutée en dépendance amont du module lecture (Mvesso-André),
 * alignée sur base-de-donnees/schema/03_gestion_lecons.sql.
 */
@Entity
@Table(name = "lecon")
public class Lecon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String titre;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String enseignant;

    @Column(columnDefinition = "TEXT")
    private String objectifs;

    @Column(name = "fichier_video")
    private String fichierVideo;

    private String miniature;

    /** Durée de la vidéo en secondes. */
    private Integer duree;

    private Integer ordre;

    /** "brouillon" ou "publiee". */
    @Column(nullable = false)
    private String statut = "brouillon";

    @Column(name = "reservee_abonnes", nullable = false)
    private Boolean reserveeAbonnes = false;

    @Column(name = "date_creation", nullable = false)
    private LocalDateTime dateCreation = LocalDateTime.now();

    @Column(name = "date_publication")
    private LocalDateTime datePublication;

    @Column(name = "nombre_vues", nullable = false)
    private Integer nombreVues = 0;

    @Column(name = "chapitre_id", nullable = false)
    private Long chapitreId;

    public Lecon() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getEnseignant() { return enseignant; }
    public void setEnseignant(String enseignant) { this.enseignant = enseignant; }

    public String getObjectifs() { return objectifs; }
    public void setObjectifs(String objectifs) { this.objectifs = objectifs; }

    public String getFichierVideo() { return fichierVideo; }
    public void setFichierVideo(String fichierVideo) { this.fichierVideo = fichierVideo; }

    public String getMiniature() { return miniature; }
    public void setMiniature(String miniature) { this.miniature = miniature; }

    public Integer getDuree() { return duree; }
    public void setDuree(Integer duree) { this.duree = duree; }

    public Integer getOrdre() { return ordre; }
    public void setOrdre(Integer ordre) { this.ordre = ordre; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public Boolean getReserveeAbonnes() { return reserveeAbonnes; }
    public void setReserveeAbonnes(Boolean reserveeAbonnes) { this.reserveeAbonnes = reserveeAbonnes; }

    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }

    public LocalDateTime getDatePublication() { return datePublication; }
    public void setDatePublication(LocalDateTime datePublication) { this.datePublication = datePublication; }

    public Integer getNombreVues() { return nombreVues; }
    public void setNombreVues(Integer nombreVues) { this.nombreVues = nombreVues; }

    public Long getChapitreId() { return chapitreId; }
    public void setChapitreId(Long chapitreId) { this.chapitreId = chapitreId; }
}
