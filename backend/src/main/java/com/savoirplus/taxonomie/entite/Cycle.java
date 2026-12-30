package com.savoirplus.taxonomie.entite;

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
@Table(name = "cycle")
public class Cycle {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 100)
	private String nom;

	@Column(nullable = false)
	private Integer ordre;

	@Column(nullable = false)
	private boolean actif = true;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "systeme_educatif_id", nullable = false)
	private SystemeEducatif systemeEducatif;

	protected Cycle() {}

	public Long getId() { return id; }
	public String getNom() { return nom; }
	public Integer getOrdre() { return ordre; }
	public boolean isActif() { return actif; }
	public SystemeEducatif getSystemeEducatif() { return systemeEducatif; }
	public void setNom(String nom) { this.nom = nom; }
	public void setOrdre(Integer ordre) { this.ordre = ordre; }
	public void setActif(boolean actif) { this.actif = actif; }
	public void setSystemeEducatif(SystemeEducatif systemeEducatif) { this.systemeEducatif = systemeEducatif; }
}
