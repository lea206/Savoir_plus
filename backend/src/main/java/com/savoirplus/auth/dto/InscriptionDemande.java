package com.savoirplus.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

public record InscriptionDemande(
        @NotBlank(message = "le nom est obligatoire") @Size(max = 100)String nom,
        @NotBlank(message = "le prenom est obligatoire") @Size(max = 100)String prenom,
        @NotBlank(message = "Le courriel est obligatoire") @Email(message = "addresse invalide") @Size(max=180)String courriel,
        @NotBlank(message = "le mot de passe est obligatoire") 
            @Size(min=8, max=72, message="le mot de passe doit avoir minimum 8 caractere et maximum 72")
            @Pattern(regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[^A-Za-z0-9]).*$",
                    message = "une majuscule, une minuscule, un chiffre et un caractère spécial"
                    )String motDePasse,
        @Pattern(regexp = "^\\s*(\\+?237[\\s.-]?)?6([\\s.-]?\\d){8}\\s*$", message = "Numéro invalide. Exemple : 6XX XX XX XX.") String telephone,
        @NotNull(message = "choisi ta classe")Long classeId
    ){}
