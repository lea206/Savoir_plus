package com.savoirplus.gestionlecons.dto;

public record FichierJointDto(
		Long id,
		String nom,
		String type,
		Long taille,
		String chemin
) {
}
