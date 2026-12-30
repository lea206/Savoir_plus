package com.savoirplus.rechercheliste.dto;

import java.util.List;

/** La réponse complète : les résultats de la page demandée et les infos de pagination. */
public record ReponseRechercheDto(
        List<ResultatRechercheDto> resultats,
        int page,
        int taille,
        long total,
        int totalPages
) { }