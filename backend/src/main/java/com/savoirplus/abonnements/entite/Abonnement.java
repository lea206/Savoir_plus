package com.savoirplus.abonnements.entite;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;

/**
 * Souscription d'un élève à une formule d'abonnement.
 * Table : abonnement.
 *
 * RG-14 : actif seulement après paiement confirmé ; résilié reste valable jusqu'à date_fin.
 *
 * Note : la référence vers utilisateur est un simple Long (découplage du module auth).
 * La contrainte FK (fk_abonnement_utilisateur) reste appliquée par PostgreSQL.
 */
@Entity
@Table(name = "abonnement",
    indexes = {
        @Index(name = "idx_abonnement_utilisateur_statut", columnList = "utilisateur_id, statut"),
        @Index(name = "idx_abonnement_formule", columnList = "formule_id")
    })
public class Abonnement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer montant;

    @Column(name = "date_debut", nullable = false)
    private LocalDate dateDebut;

    @Column(name = "date_fin", nullable = false)
    private LocalDate dateFin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatutAbonnement statut = StatutAbonnement.EN_ATTENTE;

    @Column(name = "renouvellement_auto", nullable = false)
    private Boolean renouvellementAuto = false;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "formule_id", nullable = false)
    private Formule formule;

    /** Référence par ID vers utilisateur (module auth). FK garantie en base. */
    @Column(name = "utilisateur_id", nullable = false)
    private Long utilisateurId;

    // --- getters / setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getMontant() { return montant; }
    public void setMontant(Integer montant) { this.montant = montant; }

    public LocalDate getDateDebut() { return dateDebut; }
    public void setDateDebut(LocalDate dateDebut) { this.dateDebut = dateDebut; }

    public LocalDate getDateFin() { return dateFin; }
    public void setDateFin(LocalDate dateFin) { this.dateFin = dateFin; }

    public StatutAbonnement getStatut() { return statut; }
    public void setStatut(StatutAbonnement statut) { this.statut = statut; }

    public Boolean getRenouvellementAuto() { return renouvellementAuto; }
    public void setRenouvellementAuto(Boolean renouvellementAuto) { this.renouvellementAuto = renouvellementAuto; }

    public Formule getFormule() { return formule; }
    public void setFormule(Formule formule) { this.formule = formule; }

    public Long getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(Long utilisateurId) { this.utilisateurId = utilisateurId; }
}