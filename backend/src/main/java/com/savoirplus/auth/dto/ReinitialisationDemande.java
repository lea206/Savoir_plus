package com.savoirplus.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

public record ReinitialisationDemande(
        @NotBlank(message = "Le lien est invalide.")
        String jeton,

        @NotBlank(message = "Le mot de passe est obligatoire.")
        @Size(min = 8, message = "Au moins 8 caractères.")
        @Pattern(regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[^A-Za-z0-9]).*$",
                 message = "Majuscule, minuscule, chiffre et caractère spécial obligatoires.")
        String motDePasse) {
}
