package com.savoirplus.auth.depot;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.savoirplus.auth.entite.Utilisateur;

/**
 * Accès à la table utilisateur.
 */
public interface UtilisateurDepot extends JpaRepository<Utilisateur, Long> {

	Optional<Utilisateur> findByCourriel(String courriel);

	boolean existsByCourriel(String courriel);
        
        Optional<Utilisateur> findbyId(Long id);
}
