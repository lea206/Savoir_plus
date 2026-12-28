package com.savoirplus.accueil.dto;

import java.util.List;

/** Contenu de la page d'accueil publique (écran 01). */
public record Vitrine(
		long nombreLecons,
		long nombreClasses,
		long nombreSystemes,
		List<LeconResume> lecons,
		List<FormuleVitrine> formules) {
}
