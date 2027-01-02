package com.savoirplus.rechercheliste.depot;

/** Une ligne renvoyée par la requête de recherche (lecture seule). */
public interface RechercheLigne {
    Long getLeconId();
    String getTitre();
    String getMiniature();
    String getStatut();
    Boolean getReserveeAbonnes();
    Integer getDuree();
    Long getChapitreId();
    String getChapitreTitre();
    Long getMatiereId();
    String getMatiereNom();
    String getSymbole();
    String getCouleur();
}