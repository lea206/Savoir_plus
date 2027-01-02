package com.savoirplus.auth.entite;

/**
 * Table utilisateur, décrite dans base-de-donnees/schema.
 */
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.Instant;

@Entity
@Table(name = "utilisateur")
public class Utilisateur {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "nom", nullable = false)
	private String nom;

	@Enumerated(EnumType.STRING)
	@Column(name = "role", nullable = false)
	private Role role;
        
        @Column(name = "prenom", nullable = false)
	private String prenom;
        
        @Column(name = "courriel", nullable = false, unique = true)
	private String courriel;
        
        @Column(name = "mot_de_passe_hache", nullable = false)
	private String motDePasseHache;
        
        @Column(name = "telephone")
	private String telephone;
        
        @Column(name = "actif", nullable = false)
	private boolean actif = true;
        
        private String photo;
        
        @Column(name = "date_inscription", nullable = false)
	private LocalDate dateInscription = LocalDate.now();
        
        @Column(name = "derniere_connexion")
	private Instant derniereConnexion;
        
        @Column(name = "classe_id")
	private Long classeId;
        
        @Column(name = "date_naissance")
	private LocalDate dateDeNaissance;
        
        private String ville;
        private String etablissement;
        
        @Column(name = "economie_donnees", nullable = false)
	private boolean economieDonnees = false;
        
        @Column(name = "objectif_hebdomadaire", nullable = false)
	private int objectifHebdomadaire = 5;
        
        private String fonction;
        @Column(name = "double_authentification", nullable = false)
	private boolean doubleAuthentification = false;
        
        @Column(name = "langue", nullable = false)
        private String langue = "FRANCAIS";
        
        @Column(name = "theme", nullable = false)
        private String theme = "CLAIR";

    public void setLangue(String langue) {
        this.langue = langue;
    }

    public void setTheme(String theme) {
        this.theme = theme;
    }

    public String getLangue() {
        return langue;
    }

    public String getTheme() {
        return theme;
    }

    public Long getId() {
        return id;
    }

    public String getNom() {
        return nom;
    }

    public Role getRole() {
        return role;
    }

    public String getPrenom() {
        return prenom;
    }

    public String getCourriel() {
        return courriel;
    }

    /** Jamais envoyé au navigateur. */
    @com.fasterxml.jackson.annotation.JsonIgnore
    public String getMotDePasseHache() {
        return motDePasseHache;
    }

    public String getTelephone() {
        return telephone;
    }

    public boolean isActif() {
        return actif;
    }

    public String getPhoto() {
        return photo;
    }

    public LocalDate getDateInscription() {
        return dateInscription;
    }

    public Instant getDerniereConnexion() {
        return derniereConnexion;
    }

    public Long getClasseId() {
        return classeId;
    }

    public LocalDate getDateDeNaissance() {
        return dateDeNaissance;
    }

    public String getVille() {
        return ville;
    }

    public String getEtablissement() {
        return etablissement;
    }

    public boolean isEconomieDonnees() {
        return economieDonnees;
    }

    public int getObjectifHebdomadaire() {
        return objectifHebdomadaire;
    }

    public String getFonction() {
        return fonction;
    }

    public boolean isDoubleAuthentification() {
        return doubleAuthentification;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public void setPrenom(String prenom) {
        this.prenom = prenom;
    }

    public void setCourriel(String courriel) {
        this.courriel = courriel;
    }

    public void setMotDePasseHache(String motDePasseHache) {
        this.motDePasseHache = motDePasseHache;
    }

    public void setTelephone(String telephone) {
        this.telephone = telephone;
    }

    public void setActif(boolean actif) {
        this.actif = actif;
    }

    public void setPhoto(String photo) {
        this.photo = photo;
    }

    public void setDateInscription(LocalDate dateInscription) {
        this.dateInscription = dateInscription;
    }

    public void setDerniereConnexion(Instant derniereConnexion) {
        this.derniereConnexion = derniereConnexion;
    }

    public void setClasseId(Long classId) {
        this.classeId = classId;
    }

    public void setDateDeNaissance(LocalDate dateDeNaissance) {
        this.dateDeNaissance = dateDeNaissance;
    }

    public void setVille(String ville) {
        this.ville = ville;
    }

    public void setEtablissement(String etablissement) {
        this.etablissement = etablissement;
    }

    public void setEconomieDonnees(boolean economieDonnees) {
        this.economieDonnees = economieDonnees;
    }

    public void setObjectifHebdomadaire(int objectifHebdomadaire) {
        this.objectifHebdomadaire = objectifHebdomadaire;
    }

    public void setFonction(String fonction) {
        this.fonction = fonction;
    }

    public void setDoubleAuthentification(boolean doubleAuthentification) {
        this.doubleAuthentification = doubleAuthentification;
    }
    
}
