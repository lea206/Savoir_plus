package com.savoirplus.lecture.depot;

import com.savoirplus.lecture.entite.Commentaire;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Accès à la table commentaire.
 * Utilisé aussi par les modules utilisateurs (Megouo) et pilotage (Tchouli).
 */
public interface CommentaireDepot extends JpaRepository<Commentaire, Long> {
    List<Commentaire> findByLeconIdAndStatutOrderByDateCommentaireDesc(Long leconId, String statut);
    List<Commentaire> findByUtilisateurIdOrderByDateCommentaireDesc(Long utilisateurId);
    long countByLeconIdAndStatut(Long leconId, String statut);
}
