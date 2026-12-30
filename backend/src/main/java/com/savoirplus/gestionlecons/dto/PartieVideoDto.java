package com.savoirplus.gestionlecons.dto;

public record PartieVideoDto(
		Long id,
		Integer ordre,
		String titre,
		Integer instant
) {
}
