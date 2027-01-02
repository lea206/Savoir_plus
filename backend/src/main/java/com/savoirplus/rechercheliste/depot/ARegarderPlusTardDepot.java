package com.savoirplus.rechercheliste.depot;

/**
 * Accès à la table a_regarder_plus_tard.
 * À faire : étendre JpaRepository.
 */


// package com.savoirplus.rechercheliste.depot;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.savoirplus.rechercheliste.entite.ARegarderPlusTard;
import com.savoirplus.rechercheliste.entite.ARegarderPlusTardId;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface ARegarderPlusTardDepot
        extends JpaRepository<ARegarderPlusTard, ARegarderPlusTardId> {

    List<ARegarderPlusTard> findByIdUtilisateurId(Long utilisateurId);

    /** La liste d'un élève, avec titre, miniature et chapitre de chaque leçon. */
    @Query(value = """
            SELECT l.id               AS "leconId",
                   l.titre            AS "titre",
                   l.miniature        AS "miniature",
                   l.statut           AS "statut",
                   l.reservee_abonnes AS "reserveeAbonnes",
                   c.id               AS "chapitreId",
                   c.titre            AS "chapitreTitre",
                   m.nom              AS "matiereNom",
                   m.symbole          AS "symbole",
                   m.couleur          AS "couleur",
                   CAST(p.date_ajout AS TEXT) AS "dateAjout"
            FROM a_regarder_plus_tard p
            JOIN lecon l    ON l.id = p.lecon_id
            JOIN chapitre c ON c.id = l.chapitre_id
            JOIN matiere  m ON m.id = c.matiere_id
            WHERE p.utilisateur_id = :utilisateurId
              AND l.statut IN ('PUBLIEE')
              AND c.statut = 'PUBLIE'
            ORDER BY p.date_ajout DESC
            """, nativeQuery = true)
    List<PlusTardLigne> listerPourUtilisateur(@Param("utilisateurId") Long utilisateurId);

    /** Vrai si la leçon existe et a le droit d'être affichée aux élèves. */
    @Query(value = """
            SELECT COUNT(*) > 0
            FROM lecon l
            JOIN chapitre c ON c.id = l.chapitre_id
            WHERE l.id = :leconId
              AND l.statut IN ('PUBLIEE')
              AND c.statut = 'PUBLIE'
            """, nativeQuery = true)
    boolean leconAffichable(@Param("leconId") Long leconId);
//        /** Recherche de leçons (écran 15). Les paramètres vides sont ignorés. */
    @Query(value = """
            SELECT l.id               AS "leconId",
                   l.titre            AS "titre",
                   l.miniature        AS "miniature",
                   l.statut           AS "statut",
                   l.reservee_abonnes AS "reserveeAbonnes",
                   l.duree            AS "duree",
                   c.id               AS "chapitreId",
                   c.titre            AS "chapitreTitre",
                   m.id               AS "matiereId",
                   m.nom              AS "matiereNom",
                   m.symbole          AS "symbole",
                   m.couleur          AS "couleur"
            FROM lecon l
            JOIN chapitre c ON c.id = l.chapitre_id
            JOIN matiere  m ON m.id = c.matiere_id
            WHERE l.statut IN ('PUBLIEE')
              AND c.statut = 'PUBLIE'
              AND (CAST(:motif AS TEXT) IS NULL
                   OR l.titre ILIKE CAST(:motif AS TEXT)
                   OR l.description ILIKE CAST(:motif AS TEXT))
              AND (CAST(:matiereId AS BIGINT) IS NULL OR c.matiere_id = CAST(:matiereId AS BIGINT))
              AND (CAST(:chapitreId AS BIGINT) IS NULL OR l.chapitre_id = CAST(:chapitreId AS BIGINT))
            ORDER BY l.date_publication DESC NULLS LAST, l.id DESC
            """,
            countQuery = """
            SELECT COUNT(*)
            FROM lecon l
            JOIN chapitre c ON c.id = l.chapitre_id
            WHERE l.statut IN ('PUBLIEE')
              AND c.statut = 'PUBLIE'
              AND (CAST(:motif AS TEXT) IS NULL
                   OR l.titre ILIKE CAST(:motif AS TEXT)
                   OR l.description ILIKE CAST(:motif AS TEXT))
              AND (CAST(:matiereId AS BIGINT) IS NULL OR c.matiere_id = CAST(:matiereId AS BIGINT))
              AND (CAST(:chapitreId AS BIGINT) IS NULL OR l.chapitre_id = CAST(:chapitreId AS BIGINT))
            """,
            nativeQuery = true)
    Page<RechercheLigne> rechercher(@Param("motif") String motif,
                                    @Param("matiereId") Long matiereId,
                                    @Param("chapitreId") Long chapitreId,
                                    Pageable pageable);

        /** Chapitres publiés, pour les menus de la recherche. */
    @Query(value = """
            SELECT c.id    AS "chapitreId",
                   c.titre AS "chapitreTitre",
                   CONCAT_WS(' ', cl.nom, cl.serie) AS "classeNom",
                   m.id    AS "matiereId",
                   m.nom   AS "matiereNom"
            FROM chapitre c
            JOIN classe  cl ON cl.id = c.classe_id
            JOIN matiere m  ON m.id  = c.matiere_id
            WHERE c.statut = 'PUBLIE'
            ORDER BY m.nom, cl.ordre, c.ordre
            """, nativeQuery = true)
    List<FiltreChapitreLigne> listerChapitresPourFiltres();
}