package com.savoirplus.lecture.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.OffsetDateTime;
import java.util.List;

/**
 * DTOs échangés par l'API du module lecture.
 */
public final class LectureDtos {

    private LectureDtos() {}

    public record FichierJointDto(Long id, String nom, String chemin, Long taille) {}

    public record LeconResumeDto(
        Long id,
        String titre,
        Integer duree,
        Integer ordre,
        Boolean reserveeAbonnes,
        String miniature,
        Boolean terminee,
        Integer dernierePosition
    ) {}

    public record ProgressionDto(
        Long leconId,
        Integer dernierePosition,
        Boolean terminee,
        OffsetDateTime dateMaj
    ) {}

    public record RequeteProgression(
        @NotNull(message = "La position est obligatoire.")
        @Min(value = 0, message = "La position ne peut pas être négative.")
        Integer dernierePosition
    ) {}

    public record ReponseJAime(
        boolean aime,
        long nombreJaimes
    ) {}

    public record CommentaireDto(
        Long id,
        String texte,
        OffsetDateTime dateCommentaire,
        Long utilisateurId,
        boolean estAuteur,
        String auteurNom,
        String statut
    ) {}

    public record RequeteCommentaire(
        @NotBlank(message = "Le commentaire ne peut pas être vide.")
        @Size(max = 500, message = "Le commentaire ne peut pas dépasser 500 caractères.")
        String texte
    ) {}

    public record LeconDetailsDto(
        Long id,
        String titre,
        String description,
        String enseignant,
        List<String> objectifs,
        String fichierVideo,
        String miniature,
        Integer duree,
        Integer ordre,
        Boolean reserveeAbonnes,
        OffsetDateTime datePublication,
        Integer nombreVues,
        Long chapitreId,
        long nombreJaimes,
        boolean aimeParMoi,
        long nombreCommentaires,
        ProgressionDto progression,
        List<FichierJointDto> fichiersJoints,
        List<LeconResumeDto> autresLeconsChapitre,
        /** Faux si la leçon est réservée et que l'élève n'a pas d'abonnement en cours. */
        boolean accesAutorise,
        String matiereNom,
        String matiereSymbole,
        String classeNom,
        String chapitreTitre,
        List<EtapeVideoDto> planVideo
    ) {}

    public record EtapeVideoDto(int tempsSecondes, String titre) {}
}
