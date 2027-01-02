package com.savoirplus.gestionlecons.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.savoirplus.gestionlecons.depot.EnseignantDepot;
import com.savoirplus.gestionlecons.depot.FichierJointDepot;
import com.savoirplus.gestionlecons.depot.LeconDepot;
import com.savoirplus.gestionlecons.depot.PartieVideoDepot;
import com.savoirplus.gestionlecons.depot.VersionVideoDepot;
import com.savoirplus.gestionlecons.dto.LeconDetailDto;
import com.savoirplus.gestionlecons.dto.LeconRequete;
import com.savoirplus.gestionlecons.dto.PartieVideoRequete;
import com.savoirplus.gestionlecons.entite.Enseignant;
import com.savoirplus.gestionlecons.entite.Lecon;
import com.savoirplus.gestionlecons.entite.Qualite;
import com.savoirplus.gestionlecons.entite.StatutLecon;
import com.savoirplus.gestionlecons.entite.VersionVideo;
import com.savoirplus.socle.config.DossierMedias;
import com.savoirplus.socle.erreur.ErreurMetier;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;

@ExtendWith(MockitoExtension.class)
class GestionLeconsServiceTest {

	@Mock
	private LeconDepot leconDepot;
	@Mock
	private EnseignantDepot enseignantDepot;
	@Mock
	private FichierJointDepot fichierJointDepot;
	@Mock
	private PartieVideoDepot partieVideoDepot;
	@Mock
	private VersionVideoDepot versionVideoDepot;

	@TempDir
	Path tempDir;

	private DossierMedias dossierMedias;
	private GestionLeconsService service;

	@BeforeEach
	void setUp() throws Exception {
		dossierMedias = new DossierMedias(tempDir);
		service = new GestionLeconsService(
				leconDepot,
				enseignantDepot,
				fichierJointDepot,
				partieVideoDepot,
				versionVideoDepot,
				dossierMedias,
				null
		);
	}

	@Test
	void creerLecon_publiee_enregistreDatePublicationEtParties() {
		Enseignant enseignant = new Enseignant();
		enseignant.setId(2L);
		enseignant.setNom("M. Kamga");
		enseignant.setFonction("Professeur de Mathématiques");

		when(leconDepot.findByChapitreIdOrderByOrdreAsc(10L)).thenReturn(List.of());
		when(enseignantDepot.findById(2L)).thenReturn(Optional.of(enseignant));
		when(leconDepot.save(any(Lecon.class))).thenAnswer(inv -> {
			Lecon l = inv.getArgument(0);
			l.setId(99L);
			return l;
		});
		when(fichierJointDepot.findByLeconIdOrderByIdAsc(99L)).thenReturn(List.of());
		when(partieVideoDepot.findByLeconIdOrderByOrdreAsc(99L)).thenReturn(List.of());
		when(versionVideoDepot.findByLeconIdOrderByIdAsc(99L)).thenReturn(List.of());

		LeconRequete requete = new LeconRequete(
				"Limites en l'infini",
				"Cours complet sur les limites.",
				900,
				1,
				List.of("limites", "analyse"),
				List.of("Calculer une limite"),
				StatutLecon.PUBLIEE,
				true,
				10L,
				2L,
				null,
				null,
				List.of(new PartieVideoRequete(1, "Introduction", 0))
		);

		LeconDetailDto detail = service.creerLecon(requete, 5L);

		assertEquals(99L, detail.id());
		assertEquals(StatutLecon.PUBLIEE, detail.statut());
		assertNotNull(detail.datePublication());
		assertEquals(5L, detail.adminId());
		verify(partieVideoDepot).save(any());
	}

	@Test
	void creerLecon_ordreExistantDansChapitre_leveConflit() {
		Lecon existante = new Lecon();
		existante.setId(1L);
		existante.setChapitreId(10L);
		existante.setOrdre(1);

		when(leconDepot.findByChapitreIdOrderByOrdreAsc(10L)).thenReturn(List.of(existante));

		LeconRequete requete = new LeconRequete(
				"Autre leçon",
				"Description",
				600,
				1,
				List.of(),
				List.of(),
				StatutLecon.BROUILLON,
				false,
				10L,
				1L,
				null,
				null,
				List.of()
		);

		ErreurMetier erreur = assertThrows(ErreurMetier.class, () -> service.creerLecon(requete, 1L));
		assertEquals(HttpStatus.CONFLICT, erreur.getStatut());
	}

	@Test
	void changerStatut_versPubliee_renseigneDatePublication() {
		Lecon lecon = new Lecon();
		lecon.setId(12L);
		lecon.setChapitreId(3L);
		lecon.setStatut(StatutLecon.BROUILLON);

		when(leconDepot.findById(12L)).thenReturn(Optional.of(lecon));
		when(leconDepot.save(any(Lecon.class))).thenAnswer(inv -> inv.getArgument(0));
		when(fichierJointDepot.findByLeconIdOrderByIdAsc(12L)).thenReturn(List.of());
		when(partieVideoDepot.findByLeconIdOrderByOrdreAsc(12L)).thenReturn(List.of());
		when(versionVideoDepot.findByLeconIdOrderByIdAsc(12L)).thenReturn(List.of());

		LeconDetailDto detail = service.changerStatut(12L, StatutLecon.PUBLIEE, 1L);

		assertEquals(StatutLecon.PUBLIEE, detail.statut());
		assertNotNull(detail.datePublication());
	}

	@Test
	void televerserVideo_formatInvalide_leveErreurInvalide() {
		Lecon lecon = new Lecon();
		lecon.setId(7L);
		when(leconDepot.findById(7L)).thenReturn(Optional.of(lecon));

		MockMultipartFile fichierInvalide = new MockMultipartFile(
				"fichier",
				"virus.exe",
				"application/octet-stream",
				"data".getBytes()
		);

		ErreurMetier erreur = assertThrows(
				ErreurMetier.class,
				() -> service.televerserVideo(7L, fichierInvalide, Qualite.Q720P, 1L)
		);
		assertEquals(HttpStatus.BAD_REQUEST, erreur.getStatut());
	}

	@Test
	void televerserVideo_mp4_enregistreFichierEtVersion() throws Exception {
		Lecon lecon = new Lecon();
		lecon.setId(7L);
		lecon.setChapitreId(1L);
		lecon.setFichierVideo("");

		when(leconDepot.findById(7L)).thenReturn(Optional.of(lecon));
		when(versionVideoDepot.findByLeconIdOrderByIdAsc(7L)).thenReturn(List.of());
		when(versionVideoDepot.save(any(VersionVideo.class))).thenAnswer(inv -> inv.getArgument(0));
		when(leconDepot.save(any(Lecon.class))).thenAnswer(inv -> inv.getArgument(0));
		when(fichierJointDepot.findByLeconIdOrderByIdAsc(7L)).thenReturn(List.of());
		when(partieVideoDepot.findByLeconIdOrderByOrdreAsc(7L)).thenReturn(List.of());

		MockMultipartFile video = new MockMultipartFile(
				"fichier",
				"cours.mp4",
				"video/mp4",
				"video-bytes".getBytes()
		);

		LeconDetailDto detail = service.televerserVideo(7L, video, Qualite.Q720P, 1L);

		assertTrue(detail.fichierVideo().endsWith("_cours.mp4"));
		assertTrue(Files.exists(dossierMedias.fichier(dossierMedias.videos(), detail.fichierVideo())));
	}

	@Test
	void televerserVideo_remplaceUnCheminDeDemonstration() {
		Lecon lecon = new Lecon();
		lecon.setId(5L);
		lecon.setFichierVideo("videos/maths-tle-c/limites.mp4");
		VersionVideo ancienne = new VersionVideo();
		ancienne.setId(8L);
		ancienne.setLecon(lecon);
		ancienne.setQualite(Qualite.Q720P);
		ancienne.setChemin("videos/maths-tle-c/limites.mp4");

		when(leconDepot.findById(5L)).thenReturn(Optional.of(lecon));
		when(versionVideoDepot.findByLeconIdOrderByIdAsc(5L)).thenReturn(List.of(ancienne));

		service.televerserVideo(5L,
				new MockMultipartFile("fichier", "cours.mp4", "video/mp4", new byte[] { 1, 2, 3 }), Qualite.Q720P, 1L);

		assertTrue(Files.exists(dossierMedias.videos().resolve(lecon.getFichierVideo())));
	}

	@Test
	void supprimerLecon_supprimeDependancesEtLecon() {
		Lecon lecon = new Lecon();
		lecon.setId(15L);
		when(leconDepot.findById(15L)).thenReturn(Optional.of(lecon));
		when(fichierJointDepot.findByLeconIdOrderByIdAsc(15L)).thenReturn(List.of());
		when(versionVideoDepot.findByLeconIdOrderByIdAsc(15L)).thenReturn(List.of());

		service.supprimerLecon(15L);

		verify(partieVideoDepot).deleteByLeconId(15L);
		verify(fichierJointDepot).deleteByLeconId(15L);
		verify(versionVideoDepot).deleteByLeconId(15L);
		verify(leconDepot).delete(lecon);
	}
}
