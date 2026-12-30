package com.savoirplus.socle.config;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Dossiers où le serveur garde les fichiers envoyés. Ils sont créés au démarrage.
 */
@Component
public class DossierMedias {

	private final Path videos;
	private final Path miniatures;
	private final Path fichiers;

	public DossierMedias(@Value("${savoirplus.medias.dossier}") Path dossier) throws IOException {
		Path racine = dossier.toAbsolutePath().normalize();
		this.videos = Files.createDirectories(racine.resolve("videos"));
		this.miniatures = Files.createDirectories(racine.resolve("miniatures"));
		this.fichiers = Files.createDirectories(racine.resolve("fichiers"));
	}

	public Path videos() {
		return videos;
	}

	public Path miniatures() {
		return miniatures;
	}

	public Path fichiers() {
		return fichiers;
	}

	/**
	 * Chemin d'un fichier dans un de ces dossiers, par exemple fichier(videos(), "abc.mp4").
	 * Refuse un nom qui sortirait du dossier, comme "../secret".
	 */
	public Path fichier(Path dossier, String nom) {
		Path chemin = dossier.resolve(nom).normalize();
		if (!dossier.equals(chemin.getParent())) {
			throw new IllegalArgumentException("Nom de fichier invalide");
		}
		return chemin;
	}
}
