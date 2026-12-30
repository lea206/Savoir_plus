package com.savoirplus.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ConnexionDemande(
            @NotBlank(message = "Le couriel est obligatoire") @Email(message = "address invalide")String courriel,
            @NotBlank(message = "le mot de passe est obligatoire") String motDePasse
        ){}
