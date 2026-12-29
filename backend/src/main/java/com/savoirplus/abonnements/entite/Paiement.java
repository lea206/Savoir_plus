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
import java.time.OffsetDateTime;

/**
 * Paiement Mobile Money simulé (RG-15).
 * Table : paiement.
 */
@Entity
@Table(name = "paiement",
    indexes = {
        @Index(name = "idx_paiement_abonnement", columnList = "abonnement_id"),
        @Index(name = "idx_paiement_statut", columnList = "statut")
    })
public class Paiement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer montant;

    /** TIMESTAMPTZ → OffsetDateTime en Java. */
    @Column(name = "date_paiement", nullable = false)
    private OffsetDateTime datePaiement;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Operateur operateur;

    @Column(name = "numero_mobile_money", nullable = false, length = 30)
    private String numeroMobileMoney;

    @Column(nullable = false, unique = true, length = 100)
    private String reference;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatutPaiement statut = StatutPaiement.EN_ATTENTE;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "abonnement_id", nullable = false)
    private Abonnement abonnement;

    // --- getters / setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getMontant() { return montant; }
    public void setMontant(Integer montant) { this.montant = montant; }

    public OffsetDateTime getDatePaiement() { return datePaiement; }
    public void setDatePaiement(OffsetDateTime datePaiement) { this.datePaiement = datePaiement; }

    public Operateur getOperateur() { return operateur; }
    public void setOperateur(Operateur operateur) { this.operateur = operateur; }

    public String getNumeroMobileMoney() { return numeroMobileMoney; }
    public void setNumeroMobileMoney(String numeroMobileMoney) { this.numeroMobileMoney = numeroMobileMoney; }

    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }

    public StatutPaiement getStatut() { return statut; }
    public void setStatut(StatutPaiement statut) { this.statut = statut; }

    public Abonnement getAbonnement() { return abonnement; }
    public void setAbonnement(Abonnement abonnement) { this.abonnement = abonnement; }
}