package com.savoirplus.lecture.controleur;

import com.savoirplus.lecture.dto.LectureDtos.*;
import com.savoirplus.lecture.service.LectureService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * Module lecture (Mvesso-André) : routes de l'API.
 *   GET    /api/lecons/{id}
 *   PUT    /api/lecons/{id}/progression
 *   POST   /api/lecons/{id}/jaime
 *   DELETE /api/lecons/{id}/jaime
 *   GET    /api/lecons/{id}/commentaires
 *   POST   /api/lecons/{id}/commentaires
 *   DELETE /api/lecons/{id}/commentaires/{commentaireId}
 *   GET    /api/lecons/{id}/video?jeton=            (jeton de lecture, voir JetonMedia)
 *   GET    /api/lecons/{id}/fichiers/{fichierId}?jeton=
 */
@RestController
@RequestMapping("/api/lecons/{id}")
public class LectureControleur {

    private final LectureService lectureService;

    public LectureControleur(LectureService lectureService) {
        this.lectureService = lectureService;
    }

    @GetMapping
    public LeconDetailsDto detailsLecon(
        @PathVariable("id") Long leconId,
        Authentication authentication,
        @RequestHeader(value = "X-Utilisateur-Id", required = false) Long headerUtilisateurId
    ) {
        return lectureService.obtenirDetailsLecon(leconId, resoudreUtilisateurId(authentication, headerUtilisateurId));
    }

    @PutMapping("/progression")
    public ProgressionDto mettreAJourProgression(
        @PathVariable("id") Long leconId,
        @Valid @RequestBody RequeteProgression requete,
        @RequestHeader(value = "User-Agent", required = false) String navigateur,
        Authentication authentication,
        @RequestHeader(value = "X-Utilisateur-Id", required = false) Long headerUtilisateurId
    ) {
        return lectureService.enregistrerProgression(
            leconId,
            resoudreUtilisateurId(authentication, headerUtilisateurId),
            requete.dernierePosition(),
            appareil(navigateur)
        );
    }

    @PostMapping("/jaime")
    public ReponseJAime aimer(
        @PathVariable("id") Long leconId,
        Authentication authentication,
        @RequestHeader(value = "X-Utilisateur-Id", required = false) Long headerUtilisateurId
    ) {
        return lectureService.aimerLecon(leconId, resoudreUtilisateurId(authentication, headerUtilisateurId));
    }

    @DeleteMapping("/jaime")
    public ReponseJAime nePlusAimer(
        @PathVariable("id") Long leconId,
        Authentication authentication,
        @RequestHeader(value = "X-Utilisateur-Id", required = false) Long headerUtilisateurId
    ) {
        return lectureService.retirerJAime(leconId, resoudreUtilisateurId(authentication, headerUtilisateurId));
    }

    @GetMapping("/commentaires")
    public List<CommentaireDto> listerCommentaires(
        @PathVariable("id") Long leconId,
        Authentication authentication,
        @RequestHeader(value = "X-Utilisateur-Id", required = false) Long headerUtilisateurId
    ) {
        return lectureService.listerCommentaires(leconId, resoudreUtilisateurId(authentication, headerUtilisateurId));
    }

    @PostMapping("/commentaires")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentaireDto ajouterCommentaire(
        @PathVariable("id") Long leconId,
        @Valid @RequestBody RequeteCommentaire requete,
        Authentication authentication,
        @RequestHeader(value = "X-Utilisateur-Id", required = false) Long headerUtilisateurId
    ) {
        return lectureService.ajouterCommentaire(
            leconId,
            resoudreUtilisateurId(authentication, headerUtilisateurId),
            requete.texte()
        );
    }

    @DeleteMapping("/commentaires/{commentaireId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerCommentaire(
        @PathVariable("id") Long leconId,
        @PathVariable Long commentaireId,
        Authentication authentication,
        @RequestHeader(value = "X-Utilisateur-Id", required = false) Long headerUtilisateurId
    ) {
        lectureService.supprimerCommentaire(
            leconId,
            commentaireId,
            resoudreUtilisateurId(authentication, headerUtilisateurId)
        );
    }

    /** Spring répond aux demandes partielles (Range), nécessaires pour avancer dans la vidéo. */
    @GetMapping("/video")
    public ResponseEntity<Resource> video(@PathVariable("id") Long leconId, @RequestParam String jeton) {
        Resource video = lectureService.video(leconId, jeton);
        String nom = String.valueOf(video.getFilename()).toLowerCase();
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(nom.endsWith(".webm") ? "video/webm" : "video/mp4"))
            .body(video);
    }

    @GetMapping("/fichiers/{fichierId}")
    public ResponseEntity<Resource> fichier(
        @PathVariable("id") Long leconId,
        @PathVariable Long fichierId,
        @RequestParam String jeton
    ) {
        LectureService.FichierALire fichier = lectureService.fichier(leconId, fichierId, jeton);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION,
                ContentDisposition.attachment().filename(fichier.nom(), StandardCharsets.UTF_8).build().toString())
            .contentType(MediaType.APPLICATION_OCTET_STREAM)
            .body(fichier.contenu());
    }

    private static String appareil(String navigateur) {
        if (navigateur == null) return null;
        if (navigateur.matches(".*(iPad|Tablet).*") || (navigateur.contains("Android") && !navigateur.contains("Mobile"))) {
            return "Tablette";
        }
        return navigateur.matches(".*(Mobi|Android|iPhone).*") ? "Téléphone" : "Ordinateur";
    }

    /**
     * Récupère l'identifiant utilisateur depuis le contexte Spring Security (Abondo)
     * ou, en attente de l'intégration JWT complète, depuis l'en-tête X-Utilisateur-Id.
     */
    private Long resoudreUtilisateurId(Authentication authentication, Long headerUtilisateurId) {
        if (authentication != null && authentication.isAuthenticated() && authentication.getName() != null) {
            try {
                return Long.parseLong(authentication.getName());
            } catch (NumberFormatException ignored) {
                // Le principal contient probablement un courriel avant l'intégration finale JWT.
            }
        }
        return headerUtilisateurId;
    }
}
