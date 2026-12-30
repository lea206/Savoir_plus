package com.savoirplus.taxonomie.entite;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "systeme_educatif")
public class SystemeEducatif {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 10, unique = true)
	private String code;

	@Column(nullable = false, length = 100, unique = true)
	private String nom;

	@Column(nullable = false, length = 20)
	private String langue;

	@Column(nullable = false)
	private boolean actif = true;

	protected SystemeEducatif() {}

	public Long getId() { return id; }
	public String getCode() { return code; }
	public String getNom() { return nom; }
	public String getLangue() { return langue; }
	public boolean isActif() { return actif; }
	public void setCode(String code) { this.code = code; }
	public void setNom(String nom) { this.nom = nom; }
	public void setLangue(String langue) { this.langue = langue; }
	public void setActif(boolean actif) { this.actif = actif; }
}
