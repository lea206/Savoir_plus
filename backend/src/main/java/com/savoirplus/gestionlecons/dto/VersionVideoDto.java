package com.savoirplus.gestionlecons.dto;

import com.savoirplus.gestionlecons.entite.Qualite;

public record VersionVideoDto(
		Long id,
		Qualite qualite,
		String chemin,
		Long taille
) {
}
