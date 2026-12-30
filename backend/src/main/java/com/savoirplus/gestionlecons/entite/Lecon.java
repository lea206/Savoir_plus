package com.savoirplus.gestionlecons.entite;

import java.time.OffsetDateTime;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "lecon")
public class Lecon {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "titre", nullable = false, length = 200)
	private String titre;

	@Column(name = "description", nullable = false, columnDefinition = "TEXT")
	private String description;

	@Column(name = "fichier_video", nullable = false, length = 500)
	private String fichierVideo;

	@Column(name = "miniature", length = 500)
	private String miniature;

	@Column(name = "duree", nullable = false)
	private Integer duree;

	@Column(name = "ordre", nullable = false)
	private Integer ordre;

	@JdbcTypeCode(SqlTypes.ARRAY)
	@Column(name = "mots_cles", nullable = false, columnDefinition = "text[]")
	private String[] motsCles = new String[0];

	@JdbcTypeCode(SqlTypes.ARRAY)
	@Column(name = "objectifs", nullable = false, columnDefinition = "text[]")
	private String[] objectifs = new String[0];

	@Enumerated(EnumType.STRING)
	@Column(name = "statut", nullable = false, length = 20)
	private StatutLecon statut = StatutLecon.BROUILLON;

	@Column(name = "reservee_abonnes", nullable = false)
	private Boolean reserveeAbonnes = false;

	@Column(name = "date_creation", nullable = false)
	private OffsetDateTime dateCreation = OffsetDateTime.now();

	@Column(name = "date_publication")
	private OffsetDateTime datePublication;

	@Column(name = "nombre_vues", nullable = false)
	private Integer nombreVues = 0;

	@Column(name = "chapitre_id", nullable = false)
	private Long chapitreId;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "enseignant_id")
	private Enseignant enseignant;

	@Column(name = "admin_id", nullable = false)
	private Long adminId;

	public Lecon() {
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getTitre() {
		return titre;
	}

	public void setTitre(String titre) {
		this.titre = titre;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public String getFichierVideo() {
		return fichierVideo;
	}

	public void setFichierVideo(String fichierVideo) {
		this.fichierVideo = fichierVideo;
	}

	public String getMiniature() {
		return miniature;
	}

	public void setMiniature(String miniature) {
		this.miniature = miniature;
	}

	public Integer getDuree() {
		return duree;
	}

	public void setDuree(Integer duree) {
		this.duree = duree;
	}

	public Integer getOrdre() {
		return ordre;
	}

	public void setOrdre(Integer ordre) {
		this.ordre = ordre;
	}

	public String[] getMotsCles() {
		return motsCles;
	}

	public void setMotsCles(String[] motsCles) {
		this.motsCles = motsCles;
	}

	public String[] getObjectifs() {
		return objectifs;
	}

	public void setObjectifs(String[] objectifs) {
		this.objectifs = objectifs;
	}

	public StatutLecon getStatut() {
		return statut;
	}

	public void setStatut(StatutLecon statut) {
		this.statut = statut;
	}

	public Boolean getReserveeAbonnes() {
		return reserveeAbonnes;
	}

	public void setReserveeAbonnes(Boolean reserveeAbonnes) {
		this.reserveeAbonnes = reserveeAbonnes;
	}

	public OffsetDateTime getDateCreation() {
		return dateCreation;
	}

	public void setDateCreation(OffsetDateTime dateCreation) {
		this.dateCreation = dateCreation;
	}

	public OffsetDateTime getDatePublication() {
		return datePublication;
	}

	public void setDatePublication(OffsetDateTime datePublication) {
		this.datePublication = datePublication;
	}

	public Integer getNombreVues() {
		return nombreVues;
	}

	public void setNombreVues(Integer nombreVues) {
		this.nombreVues = nombreVues;
	}

	public Long getChapitreId() {
		return chapitreId;
	}

	public void setChapitreId(Long chapitreId) {
		this.chapitreId = chapitreId;
	}

	public Enseignant getEnseignant() {
		return enseignant;
	}

	public void setEnseignant(Enseignant enseignant) {
		this.enseignant = enseignant;
	}

	public Long getAdminId() {
		return adminId;
	}

	public void setAdminId(Long adminId) {
		this.adminId = adminId;
	}
}
