package com.savoirplus.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Email;

public record MotDePasseOublieDemande(
        @NotBlank(message = "Le courriel est obligatoire.")
        @Email(message = "Adresse e-mail invalide.")
        String courriel) {
}
