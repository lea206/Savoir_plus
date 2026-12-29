package com.savoirplus.gestionlecons.entite;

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
@Table(name = "version_video")
public class VersionVideo {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Enumerated(EnumType.STRING)
	@Column(name = "qualite", nullable = false, length = 10)
	private Qualite qualite;

	@Column(name = "chemin", nullable = false, length = 500)
	private String chemin;

	@Column(name = "taille", nullable = false)
	private Long taille;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "lecon_id", nullable = false)
	private Lecon lecon;

	public VersionVideo() {
	}

	public VersionVideo(Qualite qualite, String chemin, Long taille, Lecon lecon) {
		this.qualite = qualite;
		this.chemin = chemin;
		this.taille = taille;
		this.lecon = lecon;
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Qualite getQualite() {
		return qualite;
	}

	public void setQualite(Qualite qualite) {
		this.qualite = qualite;
	}

	public String getChemin() {
		return chemin;
	}

	public void setChemin(String chemin) {
		this.chemin = chemin;
	}

	public Long getTaille() {
		return taille;
	}

	public void setTaille(Long taille) {
		this.taille = taille;
	}

	public Lecon getLecon() {
		return lecon;
	}

	public void setLecon(Lecon lecon) {
		this.lecon = lecon;
	}
}
