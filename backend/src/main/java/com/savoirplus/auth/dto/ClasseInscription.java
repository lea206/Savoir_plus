package com.savoirplus.auth.dto;

/** Classe proposée à l'inscription, avec son cycle et son système éducatif. */
public record ClasseInscription(Long id, String nom, Long cycleId, String cycle, Long systemeId, String systeme) {
}
