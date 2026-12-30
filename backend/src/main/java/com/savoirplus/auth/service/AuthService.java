package com.savoirplus.auth.service;

import java.time.Instant;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.savoirplus.auth.depot.UtilisateurDepot;
import com.savoirplus.auth.dto.ClasseResume;
import com.savoirplus.auth.dto.ConnexionDemande;
import com.savoirplus.auth.dto.InscriptionDemande;
import com.savoirplus.auth.dto.ReponseSession;
import com.savoirplus.auth.dto.UtilisateurConnecte;
import com.savoirplus.auth.entite.Role;
import com.savoirplus.auth.entite.Utilisateur;
import com.savoirplus.socle.erreur.ErreurMetier;
import com.savoirplus.socle.securite.ServiceJeton;

/**
 * Module auth : connexion et inscription.
 */
@Service
public class AuthService {

	private final UtilisateurDepot utilisateurs;
	private final PasswordEncoder encodeur;
	private final ServiceJeton jetons;

	public AuthService(UtilisateurDepot utilisateurs, PasswordEncoder encodeur, ServiceJeton jetons) {
		this.utilisateurs = utilisateurs;
		this.encodeur = encodeur;
		this.jetons = jetons;
	}

	@Transactional
	public ReponseSession connexion(ConnexionDemande demande) {
		Utilisateur utilisateur = utilisateurs.findByCourriel(normaliser(demande.courriel()))
				.filter(trouve -> encodeur.matches(demande.motDePasse(), trouve.getMotDePasseHache()))
				.orElseThrow(() -> new ErreurMetier(HttpStatus.UNAUTHORIZED, "Courriel ou mot de passe incorrect."));

		if (!utilisateur.isActif()) {
			throw ErreurMetier.interdit("Ce compte est désactivé.");
		}

		utilisateur.setDerniereConnexion(Instant.now());
		return session(utilisateur);
	}

	@Transactional
	public ReponseSession inscription(InscriptionDemande demande) {
		String courriel = normaliser(demande.courriel());
		if (utilisateurs.existsByCourriel(courriel)) {
			throw ErreurMetier.conflit("Un compte existe déjà avec ce courriel.");
		}

		Utilisateur utilisateur = new Utilisateur();
		utilisateur.setNom(demande.nom().trim());
		utilisateur.setPrenom(demande.prenom().trim());
		utilisateur.setCourriel(courriel);
		utilisateur.setMotDePasseHache(encodeur.encode(demande.motDePasse()));
		utilisateur.setRole(Role.ELEVE);
		utilisateur.setClasseId(demande.classeId());

		utilisateurs.save(utilisateur);
		return session(utilisateur);
	}

	private ReponseSession session(Utilisateur utilisateur) {
		ClasseResume classe = utilisateur.getClasseId() == null
				? null
				: new ClasseResume(utilisateur.getClasseId(), "");

		UtilisateurConnecte infos = new UtilisateurConnecte(
				utilisateur.getId(), utilisateur.getNom(), utilisateur.getPrenom(),
				utilisateur.getCourriel(), utilisateur.getRole(), classe);

		String jeton = jetons.creer(utilisateur.getId(), utilisateur.getRole().name());
		return new ReponseSession(jeton, infos);
	}

	private static String normaliser(String courriel) {
		return courriel.trim().toLowerCase();
	}
}