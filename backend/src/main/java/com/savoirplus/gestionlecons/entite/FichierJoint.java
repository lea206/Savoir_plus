package com.savoirplus.gestionlecons.entite;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "fichier_joint")
public class FichierJoint {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "nom", nullable = false, length = 200)
	private String nom;

	@Column(name = "type", nullable = false, length = 50)
	private String type;

	@Column(name = "taille", nullable = false)
	private Long taille;

	@Column(name = "chemin", nullable = false, length = 500)
	private String chemin;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "lecon_id", nullable = false)
	private Lecon lecon;

	public FichierJoint() {
	}

	public FichierJoint(String nom, String type, Long taille, String chemin, Lecon lecon) {
		this.nom = nom;
		this.type = type;
		this.taille = taille;
		this.chemin = chemin;
		this.lecon = lecon;
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getNom() {
		return nom;
	}

	public void setNom(String nom) {
		this.nom = nom;
	}

	public String getType() {
		return type;
	}

	public void setType(String type) {
		this.type = type;
	}

	public Long getTaille() {
		return taille;
	}

	public void setTaille(Long taille) {
		this.taille = taille;
	}

	public String getChemin() {
		return chemin;
	}

	public void setChemin(String chemin) {
		this.chemin = chemin;
	}

	public Lecon getLecon() {
		return lecon;
	}

	public void setLecon(Lecon lecon) {
		this.lecon = lecon;
	}
}
