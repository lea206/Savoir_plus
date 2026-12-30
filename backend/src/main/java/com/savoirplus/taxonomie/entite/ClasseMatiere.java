package com.savoirplus.taxonomie.entite;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;

@Entity
@Table(name = "classe_matiere")
public class ClasseMatiere {
	@EmbeddedId
	private ClasseMatiereId id;

	@MapsId("classeId")
	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "classe_id", nullable = false)
	private Classe classe;

	@MapsId("matiereId")
	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "matiere_id", nullable = false)
	private Matiere matiere;

	protected ClasseMatiere() {}

	public ClasseMatiere(Classe classe, Matiere matiere) {
		this.classe = classe;
		this.matiere = matiere;
		this.id = new ClasseMatiereId(classe.getId(), matiere.getId());
	}

	public ClasseMatiereId getId() { return id; }
	public Classe getClasse() { return classe; }
	public Matiere getMatiere() { return matiere; }
}
