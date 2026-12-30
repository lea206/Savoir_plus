package com.savoirplus.auth.dto;

import com.savoirplus.auth.entite.Role;

public record UtilisateurConnecte(
        Long id, 
        String nom, 
        String prenom, 
        String courriel,
        Role role,
        ClasseResume classe
    ){}
