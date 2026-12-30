package com.savoirplus.utilisateurs.controleur;

import com.savoirplus.auth.depot.UtilisateurDepot;
import com.savoirplus.auth.entite.Utilisateur;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/utilisateurs")
public class AdminUtilisateursControleur {

    private final UtilisateurDepot utilisateurDepot;

    public AdminUtilisateursControleur(UtilisateurDepot utilisateurDepot) {
        this.utilisateurDepot = utilisateurDepot;
    }

    @GetMapping
    public Page<Utilisateur> lister(@RequestParam(defaultValue = "0") int page,
                                    @RequestParam(defaultValue = "10") int taille) {
        return utilisateurDepot.findAll(PageRequest.of(page, taille));
    }

    @GetMapping("/{id}")
    public Utilisateur detail(@PathVariable Long id) {
        return utilisateurDepot.findById(id)
            .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
    }

    @PatchMapping("/{id}/desactiver")
    public Utilisateur desactiver(@PathVariable Long id) {
        Utilisateur u = utilisateurDepot.findById(id).orElseThrow();
        u.setActif(false);
        return utilisateurDepot.save(u);
    }

    @PatchMapping("/{id}/reactiver")
    public Utilisateur reactiver(@PathVariable Long id) {
        Utilisateur u = utilisateurDepot.findById(id).orElseThrow();
        u.setActif(true);
        return utilisateurDepot.save(u);
    }
}