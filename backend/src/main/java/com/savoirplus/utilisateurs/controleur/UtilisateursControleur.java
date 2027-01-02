package com.savoirplus.utilisateurs.controleur;

import com.savoirplus.auth.depot.UtilisateurDepot;
import com.savoirplus.auth.entite.Utilisateur;
import com.savoirplus.utilisateurs.depot.ParametresPlateformeDepot;
import com.savoirplus.auth.entite.Role;
import com.savoirplus.auth.service.ClassesInscription;
import com.savoirplus.socle.erreur.ErreurMetier;
import com.savoirplus.utilisateurs.dto.FicheUtilisateur.Resume;
import com.savoirplus.utilisateurs.entite.ParametresPlateforme;
import com.savoirplus.utilisateurs.service.UtilisateursService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/profil")
public class UtilisateursControleur {

    private final UtilisateurDepot utilisateurDepot;
    private final ParametresPlateformeDepot parametresDepot;
    private final PasswordEncoder passwordEncoder;
    private final ClassesInscription classes;
    private final UtilisateursService service;

    public UtilisateursControleur(UtilisateurDepot utilisateurDepot,
                                  ParametresPlateformeDepot parametresDepot,
                                  PasswordEncoder passwordEncoder,
                                  ClassesInscription classes,
                                  UtilisateursService service) {
        this.utilisateurDepot = utilisateurDepot;
        this.parametresDepot = parametresDepot;
        this.passwordEncoder = passwordEncoder;
        this.classes = classes;
        this.service = service;
    }

    // Récupère l'utilisateur connecté à partir du JWT (subject = id)
    private Utilisateur utilisateurConnecte(Jwt jwt) {
        Long id = Long.valueOf(jwt.getSubject());
        return utilisateurDepot.findById(id)
            .orElseThrow(() -> ErreurMetier.introuvable("Utilisateur introuvable."));
    }

    // GET /api/profil
    @GetMapping
    public Utilisateur getProfil(@AuthenticationPrincipal Jwt jwt) {
        return utilisateurConnecte(jwt);
    }

    // GET /api/profil/resume : classe, abonnement et chiffres clés
    @GetMapping("/resume")
    public Resume resume(@AuthenticationPrincipal Jwt jwt) {
        return service.resume(Long.valueOf(jwt.getSubject()));
    }

    // PUT /api/profil
    @PutMapping
    public Utilisateur updateProfil(@AuthenticationPrincipal Jwt jwt,
                                    @RequestBody Map<String, Object> body) {
        Utilisateur utilisateur = utilisateurConnecte(jwt);

        if (body.containsKey("nom")) utilisateur.setNom((String) body.get("nom"));
        if (body.containsKey("prenom")) utilisateur.setPrenom((String) body.get("prenom"));
        if (body.containsKey("courriel")) {
            // En minuscules, comme à la connexion ; l'unicité est garantie par la base (409).
            String courriel = String.valueOf(body.get("courriel")).trim().toLowerCase();
            if (!courriel.matches("[^@\\s]+@[^@\\s]+\\.[^@\\s]+")) throw ErreurMetier.invalide("Adresse électronique invalide.");
            utilisateur.setCourriel(courriel);
        }
        if (body.containsKey("telephone")) utilisateur.setTelephone((String) body.get("telephone"));
        if (body.containsKey("ville")) utilisateur.setVille((String) body.get("ville"));
        if (body.containsKey("etablissement")) utilisateur.setEtablissement((String) body.get("etablissement"));
        if (utilisateur.getRole() == Role.ADMIN && body.get("fonction") instanceof String fonction) utilisateur.setFonction(fonction.trim());
        if (body.containsKey("langue")) utilisateur.setLangue((String) body.get("langue"));
        if (body.containsKey("theme")) utilisateur.setTheme((String) body.get("theme"));
        if (body.containsKey("economieDonnees")) utilisateur.setEconomieDonnees((Boolean) body.get("economieDonnees"));
        if (body.containsKey("objectifHebdomadaire")) utilisateur.setObjectifHebdomadaire((Integer) body.get("objectifHebdomadaire"));
        if (body.get("dateDeNaissance") instanceof String date && !date.isBlank()) {
            utilisateur.setDateDeNaissance(java.time.LocalDate.parse(date));
        }
        // RG-4 : un élève a une seule classe, qu'il peut changer.
        if (utilisateur.getRole() == Role.ELEVE && body.get("classeId") instanceof Number classe) {
            if (classes.nom(classe.longValue()).isEmpty()) throw ErreurMetier.invalide("Cette classe n'existe pas.");
            utilisateur.setClasseId(classe.longValue());
        }
        // Ne jamais accepter role, actif, doubleAuthentification depuis le client.
        return utilisateurDepot.save(utilisateur);
    }

    // PUT /api/profil/mot-de-passe
    @PutMapping("/mot-de-passe")
    public ResponseEntity<Void> changerMotDePasse(@AuthenticationPrincipal Jwt jwt,
                                                  @RequestBody Map<String, String> body) {
        Utilisateur utilisateur = utilisateurConnecte(jwt);
        String ancien = body.get("ancienMotDePasse");
        String nouveau = body.get("nouveauMotDePasse");
        if (ancien == null || nouveau == null || !passwordEncoder.matches(ancien, utilisateur.getMotDePasseHache())) {
            throw ErreurMetier.invalide("Le mot de passe actuel est incorrect.");
        }
        if (nouveau.length() < 8) {
            throw ErreurMetier.invalide("Le nouveau mot de passe doit contenir au moins 8 caractères.");
        }
        utilisateur.setMotDePasseHache(passwordEncoder.encode(nouveau));
        utilisateurDepot.save(utilisateur);
        return ResponseEntity.ok().build();
    }

    // GET /api/profil/parametres — lisible par tout utilisateur connecté
    @GetMapping("/parametres")
    public ParametresPlateforme getParametres() {
        return parametresDepot.findById(1)
            .orElseGet(() -> parametresDepot.save(new ParametresPlateforme()));
    }
}