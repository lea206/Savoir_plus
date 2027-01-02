package com.savoirplus.rechercheliste.dto;

/** Un chapitre publié, avec sa matière et sa classe, pour remplir les menus de filtres. */
public record FiltreChapitreDto(
        Long chapitreId,
        String chapitreTitre,
        String classeNom,
        Long matiereId,
        String matiereNom
) { }