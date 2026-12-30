package com.savoirplus.socle.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.file.Path;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class DossierMediasTests {

	@Test
	void creeLesDossiersEtRefuseDeSortir(@TempDir Path dossier) throws Exception {
		DossierMedias medias = new DossierMedias(dossier);

		assertThat(medias.videos()).isDirectory();
		assertThat(medias.fichier(medias.videos(), "lecon.mp4").getParent()).isEqualTo(medias.videos());
		assertThatThrownBy(() -> medias.fichier(medias.videos(), "../secret"))
				.isInstanceOf(IllegalArgumentException.class);
		assertThatThrownBy(() -> medias.fichier(medias.videos(), "/etc/passwd"))
				.isInstanceOf(IllegalArgumentException.class);
	}
}
