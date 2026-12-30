package com.savoirplus.taxonomie.entite;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "matiere")
public class Matiere {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 100, unique = true)
	private String nom;

	@Column(nullable = false, length = 20)
	private String symbole;

	@Column(nullable = false, length = 20)
	private String couleur;

	protected Matiere() {}

	public Long getId() { return id; }
	public String getNom() { return nom; }
	public String getSymbole() { return symbole; }
	public String getCouleur() { return couleur; }
	public void setNom(String nom) { this.nom = nom; }
	public void setSymbole(String symbole) { this.symbole = symbole; }
	public void setCouleur(String couleur) { this.couleur = couleur; }
}
