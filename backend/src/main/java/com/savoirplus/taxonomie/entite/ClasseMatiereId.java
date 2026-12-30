package com.savoirplus.taxonomie.entite;

import java.io.Serializable;
import java.util.Objects;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class ClasseMatiereId implements Serializable {
	private static final long serialVersionUID = 1L;

	@Column(name = "classe_id")
	private Long classeId;

	@Column(name = "matiere_id")
	private Long matiereId;

	protected ClasseMatiereId() {}

	public ClasseMatiereId(Long classeId, Long matiereId) {
		this.classeId = classeId;
		this.matiereId = matiereId;
	}

	public Long getClasseId() { return classeId; }
	public Long getMatiereId() { return matiereId; }

	@Override
	public boolean equals(Object objet) {
		if (this == objet) return true;
		if (!(objet instanceof ClasseMatiereId autre)) return false;
		return Objects.equals(classeId, autre.classeId) && Objects.equals(matiereId, autre.matiereId);
	}

	@Override
	public int hashCode() { return Objects.hash(classeId, matiereId); }
}
