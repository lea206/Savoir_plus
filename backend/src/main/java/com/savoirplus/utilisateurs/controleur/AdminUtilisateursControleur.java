package com.savoirplus.utilisateurs.controleur;

import com.savoirplus.auth.depot.UtilisateurDepot;
import com.savoirplus.auth.entite.Utilisateur;
import com.savoirplus.utilisateurs.depot.ParametresPlateformeDepot;
import com.savoirplus.utilisateurs.entite.ParametresPlateforme;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/utilisateurs")
public class AdminUtilisateursControleur {

    private final UtilisateurDepot utilisateurDepot;
    private final ParametresPlateformeDepot parametresDepot;

    public AdminUtilisateursControleur(UtilisateurDepot utilisateurDepot,
                                       ParametresPlateformeDepot parametresDepot) {
        this.utilisateurDepot = utilisateurDepot;
        this.parametresDepot = parametresDepot;
    }

    // GET /api/admin/utilisateurs?page=0&taille=10
    @GetMapping
    public Page<Utilisateur> lister(@RequestParam(defaultValue = "0") int page,
                                    @RequestParam(defaultValue = "10") int taille) {
        return utilisateurDepot.findAll(PageRequest.of(page, taille));
    }

    // GET /api/admin/utilisateurs/{id}
    @GetMapping("/{id}")
    public Utilisateur detail(@PathVariable Long id) {
        return utilisateurDepot.findById(id)
            .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
    }

    // PATCH /api/admin/utilisateurs/{id}/desactiver
    @PatchMapping("/{id}/desactiver")
    public Utilisateur desactiver(@PathVariable Long id) {
        Utilisateur u = utilisateurDepot.findById(id).orElseThrow();
        u.setActif(false);
        return utilisateurDepot.save(u);
    }

    // PATCH /api/admin/utilisateurs/{id}/reactiver
    @PatchMapping("/{id}/reactiver")
    public Utilisateur reactiver(@PathVariable Long id) {
        Utilisateur u = utilisateurDepot.findById(id).orElseThrow();
        u.setActif(true);
        return utilisateurDepot.save(u);
    }

    // PUT /api/admin/utilisateurs/parametres — réservé aux admins (protégé par /api/admin/**)
    @PutMapping("/parametres")
    public ParametresPlateforme updateParametres(@RequestBody ParametresPlateforme p) {
        p.setId(1);
        return parametresDepot.save(p);
    }
}