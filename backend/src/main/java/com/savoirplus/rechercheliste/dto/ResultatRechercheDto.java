package com.savoirplus.rechercheliste.dto;

/** Une leçon trouvée par la recherche, telle que l'écran 15 la reçoit. */
public record ResultatRechercheDto(
        Long leconId,
        String titre,
        String miniature,
        String statut,
        boolean reserveeAbonnes,
        Integer duree,
        Long chapitreId,
        String chapitreTitre,
        Long matiereId,
        String matiereNom,
        String symbole,
        String couleur
) { }