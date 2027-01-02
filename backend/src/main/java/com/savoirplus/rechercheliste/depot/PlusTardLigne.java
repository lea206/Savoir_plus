package com.savoirplus.rechercheliste.depot;

// import java.time.OffsetDateTime;

/**
 * Une ligne renvoyée par la requête de la liste (lecture seule).
 * La requête SQL du fichier 3 renvoie des lignes avec plusieurs colonnes 
 * qui viennent de trois tables. Java a besoin d'un moule pour les recevoir : 
 * c'est une interface de projection. Chaque méthode getXxx() correspond à une 
 * colonne de la requête.
 */
public interface PlusTardLigne {
    Long getLeconId();
    String getTitre();
    String getMiniature();
    String getStatut();
    Boolean getReserveeAbonnes();
    Long getChapitreId();
    String getChapitreTitre();
    String getMatiereNom();
    String getSymbole();
    String getCouleur();
    // OffsetDateTime getDateAjout();
    String getDateAjout();
}