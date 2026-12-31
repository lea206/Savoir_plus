package com.savoirplus.auth.controleur;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.savoirplus.auth.dto.ClasseInscription;
import com.savoirplus.auth.dto.ConnexionDemande;
import com.savoirplus.auth.dto.InscriptionDemande;
import com.savoirplus.auth.dto.ReponseSession;
import com.savoirplus.auth.dto.MotDePasseOublieDemande;
import com.savoirplus.auth.dto.ReinitialisationDemande;
import com.savoirplus.auth.service.AuthService;
import com.savoirplus.auth.service.ClassesInscription;

import jakarta.validation.Valid;

/**
 * Module auth : routes de l'API.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthControleur {

    private final AuthService service;

    private final ClassesInscription classes;

    public AuthControleur(AuthService service, ClassesInscription classes) {
        this.service = service;
        this.classes = classes;
    }

    /** Liste publique des classes, pour le formulaire d'inscription. */
    @GetMapping("/classes")
    public List<ClasseInscription> classes() {
        return classes.lister();
    }

    @PostMapping("/connexion")
    public ReponseSession connexion(@Valid @RequestBody ConnexionDemande demande) {
        return service.connexion(demande);
    }

    @PostMapping("/inscription")
    @ResponseStatus(HttpStatus.CREATED)
    public ReponseSession inscription(@Valid @RequestBody InscriptionDemande demande) {
        return service.inscription(demande);
    }
    
    @PostMapping("/mot-de-passe-oublie")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void motDePasseOublie(@Valid @RequestBody MotDePasseOublieDemande demande) {
        service.motDePasseOublie(demande);
    }

    @PostMapping("/reinitialisation")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reinitialiser(@Valid @RequestBody ReinitialisationDemande demande) {
        service.reinitialiser(demande);
    }
}