package com.savoirplus.rechercheliste.depot;

/**
 * Accès à la table a_regarder_plus_tard.
 * À faire : étendre JpaRepository.
 */


// package com.savoirplus.rechercheliste.depot;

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
                   p.date_ajout       AS "dateAjout"
            FROM a_regarder_plus_tard p
            JOIN lecon l    ON l.id = p.lecon_id
            JOIN chapitre c ON c.id = l.chapitre_id
            WHERE p.utilisateur_id = :utilisateurId
              AND l.statut IN ('PUBLIEE', 'MASQUEE')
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
              AND l.statut IN ('PUBLIEE', 'MASQUEE')
              AND c.statut = 'PUBLIE'
            """, nativeQuery = true)
    boolean leconAffichable(@Param("leconId") Long leconId);
//     /** Provisoire : retrouve l'id d'un compte actif à partir de son courriel. */
//     @Query(value = """
//             SELECT u.id
//             FROM utilisateur u
//             WHERE u.courriel = :courriel
//               AND u.actif = TRUE
//             """, nativeQuery = true)
//     Optional<Long> trouverIdUtilisateurParCourriel(@Param("courriel") String courriel);
}