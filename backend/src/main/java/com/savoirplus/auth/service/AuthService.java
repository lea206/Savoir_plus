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
import com.savoirplus.utilisateurs.depot.ParametresPlateformeDepot;

import java.security.SecureRandom;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import com.savoirplus.auth.depot.JetonReinitialisationDepot;
import com.savoirplus.auth.dto.MotDePasseOublieDemande;
import com.savoirplus.auth.dto.ReinitialisationDemande;
import com.savoirplus.auth.entite.JetonReinitialisation;

/**
 * Module auth : connexion et inscription.
 */
@Service
public class AuthService {

	private final UtilisateurDepot utilisateurs;
	private final PasswordEncoder encodeur;
	private final ServiceJeton jetons;
        private static final Logger journal = LoggerFactory.getLogger(AuthService.class);
        private static final SecureRandom HASARD = new SecureRandom();
        private final JetonReinitialisationDepot jetonsReinitialisation;
        private final String adresseFrontend;
        private final ClassesInscription classes;
        private final ParametresPlateformeDepot parametres;
        

	public AuthService(
                UtilisateurDepot utilisateurs,
                PasswordEncoder encodeur, 
                ServiceJeton jetons,
                JetonReinitialisationDepot jetonsReinitialisation,
                @Value("${savoirplus.cors.origines}") String adresseFrontend,
                ClassesInscription classes,
                ParametresPlateformeDepot parametres
        ) {
	    this.utilisateurs = utilisateurs;
            this.encodeur = encodeur;
            this.jetons = jetons;
            this.jetonsReinitialisation = jetonsReinitialisation;
            this.adresseFrontend = adresseFrontend;
            this.classes = classes;
            this.parametres = parametres;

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
		boolean fermees = parametres.findById(1).map(p -> !p.getInscriptionsOuvertes()).orElse(false);
		if (fermees) {
			throw ErreurMetier.interdit("Les inscriptions sont fermées pour le moment.");
		}
		String courriel = normaliser(demande.courriel());
		if (utilisateurs.existsByCourriel(courriel)) {
			throw ErreurMetier.conflit("Un compte existe déjà avec ce courriel.");
		}

		if (classes.nom(demande.classeId()).isEmpty()) {
			throw ErreurMetier.invalide("Cette classe n'existe pas.");
		}

		Utilisateur utilisateur = new Utilisateur();
		utilisateur.setNom(demande.nom().trim());
		utilisateur.setPrenom(demande.prenom().trim());
		utilisateur.setCourriel(courriel);
		if (demande.telephone() != null) {
			utilisateur.setTelephone(demande.telephone().trim());
		}
		utilisateur.setMotDePasseHache(encodeur.encode(demande.motDePasse()));
		utilisateur.setRole(Role.ELEVE);
		utilisateur.setClasseId(demande.classeId());

		utilisateurs.save(utilisateur);
		return session(utilisateur);
	}
        @Transactional
        public void motDePasseOublie(MotDePasseOublieDemande demande) {
            utilisateurs.findByCourriel(normaliser(demande.courriel()))
                    .filter(Utilisateur::isActif)
                    .ifPresent(utilisateur -> {
                JetonReinitialisation jeton = new JetonReinitialisation();
                jeton.setValeur(genererValeur());
                jeton.setDateExpiration(Instant.now().plus(30, ChronoUnit.MINUTES));
                jeton.setUtilisateurId(utilisateur.getId());
                jetonsReinitialisation.save(jeton);

                // Pas de serveur de courriel dans le projet : le lien s'affiche dans la console.
                journal.info("Lien de réinitialisation pour {} : {}/reinitialisation?jeton={}",
                        utilisateur.getCourriel(), adresseFrontend, jeton.getValeur());
            });
        }

        @Transactional
        public void reinitialiser(ReinitialisationDemande demande) {
            JetonReinitialisation jeton = jetonsReinitialisation.findByValeur(demande.jeton())
                .filter(trouve -> !trouve.isUtilise())
                .filter(trouve -> trouve.getDateExpiration().isAfter(Instant.now()))
                .orElseThrow(() -> ErreurMetier.invalide("Lien invalide ou expiré."));

            Utilisateur utilisateur = utilisateurs.findById(jeton.getUtilisateurId())
                    .orElseThrow(() -> ErreurMetier.invalide("Lien invalide ou expiré."));

            utilisateur.setMotDePasseHache(encodeur.encode(demande.motDePasse()));
            jeton.setUtilise(true);
        }

        private static String genererValeur() {
            byte[] octets = new byte[32];
            HASARD.nextBytes(octets);
            return Base64.getUrlEncoder().withoutPadding().encodeToString(octets);
        }

	private ReponseSession session(Utilisateur utilisateur) {
		ClasseResume classe = utilisateur.getClasseId() == null
				? null
				: new ClasseResume(utilisateur.getClasseId(), classes.nom(utilisateur.getClasseId()).orElse(""));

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