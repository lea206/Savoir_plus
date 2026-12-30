package com.savoirplus.gestionlecons.dto;

import com.savoirplus.gestionlecons.entite.StatutLecon;
import jakarta.validation.constraints.NotNull;

public record StatutLeconRequete(
		@NotNull(message = "Le statut est obligatoire.")
		StatutLecon statut
) {
}
