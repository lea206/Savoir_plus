package com.savoirplus.utilisateurs.controleur;

import com.savoirplus.auth.depot.UtilisateurDepot;
import com.savoirplus.auth.entite.Utilisateur;
import com.savoirplus.utilisateurs.depot.ParametresPlateformeDepot;
import com.savoirplus.utilisateurs.entite.ParametresPlateforme;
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

    public UtilisateursControleur(UtilisateurDepot utilisateurDepot,
                                  ParametresPlateformeDepot parametresDepot,
                                  PasswordEncoder passwordEncoder) {
        this.utilisateurDepot = utilisateurDepot;
        this.parametresDepot = parametresDepot;
        this.passwordEncoder = passwordEncoder;
    }

    // Récupère l'utilisateur connecté à partir du JWT (subject = id)
    private Utilisateur utilisateurConnecte(Jwt jwt) {
        Long id = Long.valueOf(jwt.getSubject());
        return utilisateurDepot.findById(id)
            .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
    }

    // GET /api/profil
    @GetMapping
    public Utilisateur getProfil(@AuthenticationPrincipal Jwt jwt) {
        return utilisateurConnecte(jwt);
    }

    // PUT /api/profil
    @PutMapping
    public Utilisateur updateProfil(@AuthenticationPrincipal Jwt jwt,
                                    @RequestBody Map<String, Object> body) {
        Utilisateur utilisateur = utilisateurConnecte(jwt);

        if (body.containsKey("nom")) utilisateur.setNom((String) body.get("nom"));
        if (body.containsKey("prenom")) utilisateur.setPrenom((String) body.get("prenom"));
        if (body.containsKey("courriel")) utilisateur.setCourriel((String) body.get("courriel"));
        if (body.containsKey("telephone")) utilisateur.setTelephone((String) body.get("telephone"));
        if (body.containsKey("ville")) utilisateur.setVille((String) body.get("ville"));
        if (body.containsKey("etablissement")) utilisateur.setEtablissement((String) body.get("etablissement"));
        if (body.containsKey("langue")) utilisateur.setLangue((String) body.get("langue"));
        if (body.containsKey("theme")) utilisateur.setTheme((String) body.get("theme"));
        if (body.containsKey("economieDonnees")) utilisateur.setEconomieDonnees((Boolean) body.get("economieDonnees"));
        if (body.containsKey("objectifHebdomadaire")) utilisateur.setObjectifHebdomadaire((Integer) body.get("objectifHebdomadaire"));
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
            return ResponseEntity.badRequest().build();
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