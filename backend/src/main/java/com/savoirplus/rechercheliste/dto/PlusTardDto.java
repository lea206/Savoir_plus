package com.savoirplus.rechercheliste.dto;

// import java.time.OffsetDateTime;

/**
 * Une leçon de la liste « À regarder plus tard », telle que l'écran la reçoit.
 */
public record PlusTardDto(
        Long leconId,
        String titre,
        String miniature,
        String statut,
        boolean reserveeAbonnes,
        Long chapitreId,
        String chapitreTitre,
        String matiereNom,
        String symbole,
        String couleur,
        // OffsetDateTime dateAjout
        String dateAjout
) { }