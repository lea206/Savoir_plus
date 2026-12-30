package com.savoirplus.taxonomie.entite;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinColumns;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "chapitre")
public class Chapitre {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 200)
	private String titre;

	@Column(nullable = false)
	private Integer ordre;

	@Column(nullable = false, length = 20)
	private String statut = "BROUILLON";

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumns({
		@JoinColumn(name = "classe_id", referencedColumnName = "classe_id", nullable = false),
		@JoinColumn(name = "matiere_id", referencedColumnName = "matiere_id", nullable = false)
	})
	private ClasseMatiere programme;

	protected Chapitre() {}

	public Long getId() { return id; }
	public String getTitre() { return titre; }
	public Integer getOrdre() { return ordre; }
	public String getStatut() { return statut; }
	public ClasseMatiere getProgramme() { return programme; }
	public void setTitre(String titre) { this.titre = titre; }
	public void setOrdre(Integer ordre) { this.ordre = ordre; }
	public void setStatut(String statut) { this.statut = statut; }
	public void setProgramme(ClasseMatiere programme) { this.programme = programme; }
}
