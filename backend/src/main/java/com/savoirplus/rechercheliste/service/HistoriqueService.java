package com.savoirplus.rechercheliste.service;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.rechercheliste.dto.LeconVueDto;

/** Historique des leçons vues (BB-01), de la plus récente à la plus ancienne. */
@Service
public class HistoriqueService {

	private static final int LIMITE = 100;

	private final JdbcClient jdbc;

	public HistoriqueService(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	@Transactional(readOnly = true)
	public List<LeconVueDto> lister(long utilisateurId) {
		return jdbc.sql("""
				SELECT l.id, l.titre, ch.titre AS chapitre, m.nom AS matiere, m.symbole, m.couleur, l.miniature,
				       l.duree, l.reservee_abonnes, p.terminee, p.date_maj,
				       CASE WHEN p.terminee THEN 100
				            ELSE LEAST(100, 100 * p.derniere_position / l.duree) END AS progression
				FROM progression p
				JOIN lecon l ON l.id = p.lecon_id AND l.statut = 'PUBLIEE'
				JOIN chapitre ch ON ch.id = l.chapitre_id AND ch.statut = 'PUBLIE'
				JOIN matiere m ON m.id = ch.matiere_id
				WHERE p.utilisateur_id = :moi
				ORDER BY p.date_maj DESC LIMIT :limite
				""")
				.param("moi", utilisateurId)
				.param("limite", LIMITE)
				.query((ligne, n) -> new LeconVueDto(ligne.getLong("id"), ligne.getString("titre"),
						ligne.getString("chapitre"), ligne.getString("matiere"), ligne.getString("symbole"),
						ligne.getString("couleur"), ligne.getString("miniature"), ligne.getInt("duree"),
						ligne.getBoolean("reservee_abonnes"), ligne.getInt("progression"),
						ligne.getBoolean("terminee"), ligne.getObject("date_maj", OffsetDateTime.class)))
				.list();
	}
}
