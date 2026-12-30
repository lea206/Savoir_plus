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
@Table(name = "partie_video")
public class PartieVideo {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "ordre", nullable = false)
	private Integer ordre;

	@Column(name = "instant", nullable = false)
	private Integer instant;

	@Column(name = "titre", nullable = false, length = 200)
	private String titre;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "lecon_id", nullable = false)
	private Lecon lecon;

	public PartieVideo() {
	}

	public PartieVideo(Integer ordre, Integer instant, String titre, Lecon lecon) {
		this.ordre = ordre;
		this.instant = instant;
		this.titre = titre;
		this.lecon = lecon;
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Integer getOrdre() {
		return ordre;
	}

	public void setOrdre(Integer ordre) {
		this.ordre = ordre;
	}

	public Integer getInstant() {
		return instant;
	}

	public void setInstant(Integer instant) {
		this.instant = instant;
	}

	public String getTitre() {
		return titre;
	}

	public void setTitre(String titre) {
		this.titre = titre;
	}

	public Lecon getLecon() {
		return lecon;
	}

	public void setLecon(Lecon lecon) {
		this.lecon = lecon;
	}
}
