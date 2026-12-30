package com.savoirplus.gestionlecons.controleur;

import com.savoirplus.gestionlecons.dto.FichierJointDto;
import com.savoirplus.gestionlecons.dto.LeconDetailDto;
import com.savoirplus.gestionlecons.dto.LeconRequete;
import com.savoirplus.gestionlecons.dto.LeconResumeDto;
import com.savoirplus.gestionlecons.dto.ReferentielsLeconsDto;
import com.savoirplus.gestionlecons.dto.StatutLeconRequete;
import com.savoirplus.gestionlecons.entite.Qualite;
import com.savoirplus.gestionlecons.entite.StatutLecon;
import com.savoirplus.gestionlecons.service.GestionLeconsService;
import com.savoirplus.gestionlecons.service.GestionLeconsService.FichierTelechargement;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Administration des leçons (écrans 31, 32 et 33).
 * L'administrateur qui agit est celui de la connexion : la sécurité fournit son id
 * comme nom d'authentification (Principal.getName()), comme pour le module accueil.
 */
@RestController
@RequestMapping("/api/admin/lecons")
@PreAuthorize("hasRole('ADMIN')")
public class GestionLeconsControleur {

	private final GestionLeconsService gestionLeconsService;

	public GestionLeconsControleur(GestionLeconsService gestionLeconsService) {
		this.gestionLeconsService = gestionLeconsService;
	}

	@GetMapping
	public List<LeconResumeDto> lister(
			@RequestParam(required = false) StatutLecon statut,
			@RequestParam(required = false) Long classeId,
			@RequestParam(required = false) Long matiereId,
			@RequestParam(required = false) Boolean reserveeAbonnes,
			@RequestParam(required = false) String recherche
	) {
		return gestionLeconsService.listerLecons(statut, classeId, matiereId, reserveeAbonnes, recherche);
	}

	@GetMapping("/referentiels")
	public ReferentielsLeconsDto referentiels() {
		return gestionLeconsService.obtenirReferentiels();
	}

	@GetMapping("/{id}")
	public LeconDetailDto obtenir(@PathVariable Long id) {
		return gestionLeconsService.obtenirLecon(id);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public LeconDetailDto creer(@Valid @RequestBody LeconRequete requete, Principal admin) {
		return gestionLeconsService.creerLecon(requete, identifier(admin));
	}

	@PutMapping("/{id}")
	public LeconDetailDto modifier(
			@PathVariable Long id,
			@Valid @RequestBody LeconRequete requete,
			Principal admin
	) {
		return gestionLeconsService.modifierLecon(id, requete, identifier(admin));
	}

	@PatchMapping("/{id}/statut")
	public LeconDetailDto changerStatut(
			@PathVariable Long id,
			@Valid @RequestBody StatutLeconRequete requete,
			Principal admin
	) {
		return gestionLeconsService.changerStatut(id, requete.statut(), identifier(admin));
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void supprimer(@PathVariable Long id) {
		gestionLeconsService.supprimerLecon(id);
	}

	@PostMapping(value = "/{id}/video", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public LeconDetailDto televerserVideo(
			@PathVariable Long id,
			@RequestParam("fichier") MultipartFile fichier,
			@RequestParam(value = "qualite", required = false) Qualite qualite,
			Principal admin
	) {
		return gestionLeconsService.televerserVideo(id, fichier, qualite, identifier(admin));
	}

	@PostMapping(value = "/{id}/miniature", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public LeconDetailDto televerserMiniature(
			@PathVariable Long id,
			@RequestParam("fichier") MultipartFile fichier,
			Principal admin
	) {
		return gestionLeconsService.televerserMiniature(id, fichier, identifier(admin));
	}

	@PostMapping(value = "/{id}/fichiers", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@ResponseStatus(HttpStatus.CREATED)
	public FichierJointDto ajouterFichierJoint(
			@PathVariable Long id,
			@RequestParam("fichier") MultipartFile fichier,
			Principal admin
	) {
		return gestionLeconsService.ajouterFichierJoint(id, fichier, identifier(admin));
	}

	@DeleteMapping("/{id}/fichiers/{fichierId}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void supprimerFichierJoint(
			@PathVariable Long id,
			@PathVariable Long fichierId,
			Principal admin
	) {
		gestionLeconsService.supprimerFichierJoint(id, fichierId, identifier(admin));
	}

	@GetMapping("/{id}/video")
	public ResponseEntity<Resource> lireVideo(@PathVariable Long id) {
		Resource resource = gestionLeconsService.chargerRessourceVideo(id);
		MediaType type = MediaType.parseMediaType("video/mp4");
		String nom = resource.getFilename();
		if (nom != null && nom.toLowerCase().endsWith(".webm")) {
			type = MediaType.parseMediaType("video/webm");
		}
		return ResponseEntity.ok()
				.contentType(type)
				.body(resource);
	}

	@GetMapping("/{id}/fichiers/{fichierId}/telechargement")
	public ResponseEntity<Resource> telechargerFichierJoint(
			@PathVariable Long id,
			@PathVariable Long fichierId
	) {
		FichierTelechargement fichier = gestionLeconsService.chargerFichierJoint(id, fichierId);
		return ResponseEntity.ok()
				.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fichier.nomOriginal() + "\"")
				.contentType(MediaType.APPLICATION_OCTET_STREAM)
				.body(fichier.resource());
	}

	/** Numéro de l'administrateur connecté, d'après l'id porté par le jeton. */
	private Long identifier(Principal admin) {
		return admin == null ? null : gestionLeconsService.identifierAdmin(Long.parseLong(admin.getName()));
	}
}
