package com.savoirplus.utilisateurs.controleur;

import com.savoirplus.auth.depot.UtilisateurDepot;
import com.savoirplus.auth.entite.Utilisateur;
import com.savoirplus.utilisateurs.depot.ParametresPlateformeDepot;
import com.savoirplus.rechercheliste.dto.LeconVueDto;
import com.savoirplus.rechercheliste.service.HistoriqueService;
import com.savoirplus.socle.erreur.ErreurMetier;
import com.savoirplus.utilisateurs.dto.FicheUtilisateur.Commentaire;
import com.savoirplus.utilisateurs.dto.FicheUtilisateur.Liste;
import com.savoirplus.utilisateurs.dto.FicheUtilisateur.Paiement;
import com.savoirplus.utilisateurs.dto.FicheUtilisateur.Resume;
import com.savoirplus.utilisateurs.entite.ParametresPlateforme;
import com.savoirplus.utilisateurs.service.UtilisateursService;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/admin/utilisateurs")
public class AdminUtilisateursControleur {

    private final UtilisateurDepot utilisateurDepot;
    private final ParametresPlateformeDepot parametresDepot;
    private final UtilisateursService service;
    private final HistoriqueService historique;

    public AdminUtilisateursControleur(UtilisateurDepot utilisateurDepot,
                                       ParametresPlateformeDepot parametresDepot,
                                       UtilisateursService service,
                                       HistoriqueService historique) {
        this.utilisateurDepot = utilisateurDepot;
        this.parametresDepot = parametresDepot;
        this.service = service;
        this.historique = historique;
    }

    // GET /api/admin/utilisateurs?q=&role=ELEVE&classe=3&actif=true&page=0&taille=10
    @GetMapping
    public Liste lister(@RequestParam(required = false) String q,
                        @RequestParam(required = false) String role,
                        @RequestParam(required = false) Long classe,
                        @RequestParam(required = false) Boolean actif,
                        @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "10") int taille) {
        return service.lister(q, role, classe, actif, page, taille);
    }

    // GET /api/admin/utilisateurs/{id}
    @GetMapping("/{id}")
    public Utilisateur detail(@PathVariable Long id) {
        return utilisateurDepot.findById(id)
            .orElseThrow(() -> ErreurMetier.introuvable("Utilisateur introuvable."));
    }

    // GET /api/admin/utilisateurs/{id}/resume : classe, abonnement et chiffres clés
    @GetMapping("/{id}/resume")
    public Resume resume(@PathVariable Long id) {
        return service.resume(id);
    }

    @GetMapping("/{id}/historique")
    public List<LeconVueDto> historique(@PathVariable Long id) {
        return historique.lister(id);
    }

    @GetMapping("/{id}/paiements")
    public List<Paiement> paiements(@PathVariable Long id) {
        return service.paiements(id);
    }

    @GetMapping("/{id}/commentaires")
    public List<Commentaire> commentaires(@PathVariable Long id) {
        return service.commentaires(id);
    }

    // PATCH /api/admin/utilisateurs/{id}/desactiver
    @PatchMapping("/{id}/desactiver")
    public Utilisateur desactiver(@PathVariable Long id, Principal admin) {
        if (id.toString().equals(admin.getName())) {
            throw ErreurMetier.invalide("Tu ne peux pas désactiver ton propre compte.");
        }
        Utilisateur u = utilisateurDepot.findById(id)
            .orElseThrow(() -> ErreurMetier.introuvable("Utilisateur introuvable."));
        u.setActif(false);
        return utilisateurDepot.save(u);
    }

    // PATCH /api/admin/utilisateurs/{id}/reactiver
    @PatchMapping("/{id}/reactiver")
    public Utilisateur reactiver(@PathVariable Long id) {
        Utilisateur u = utilisateurDepot.findById(id)
            .orElseThrow(() -> ErreurMetier.introuvable("Utilisateur introuvable."));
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