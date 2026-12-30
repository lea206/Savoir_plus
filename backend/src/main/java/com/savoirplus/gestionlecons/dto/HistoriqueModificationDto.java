package com.savoirplus.gestionlecons.dto;

import java.time.OffsetDateTime;

public record HistoriqueModificationDto(
		Long id,
		OffsetDateTime date,
		String description,
		String adminNom
) {
}
