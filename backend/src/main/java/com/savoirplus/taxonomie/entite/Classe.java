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
@Table(name = "classe")
public class Classe {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 100)
	private String nom;

	@Column(length = 50)
	private String serie;

	@Column(nullable = false)
	private Integer ordre;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "cycle_id", nullable = false)
	private Cycle cycle;

	protected Classe() {}

	public Long getId() { return id; }
	public String getNom() { return nom; }
	public String getSerie() { return serie; }
	public Integer getOrdre() { return ordre; }
	public Cycle getCycle() { return cycle; }
	public void setNom(String nom) { this.nom = nom; }
	public void setSerie(String serie) { this.serie = serie; }
	public void setOrdre(Integer ordre) { this.ordre = ordre; }
	public void setCycle(Cycle cycle) { this.cycle = cycle; }
}
