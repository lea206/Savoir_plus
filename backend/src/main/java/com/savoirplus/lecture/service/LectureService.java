package com.savoirplus.lecture.service;

import com.savoirplus.gestionlecons.depot.FichierJointDepot;
import com.savoirplus.gestionlecons.depot.LeconDepot;
import com.savoirplus.gestionlecons.entite.FichierJoint;
import com.savoirplus.gestionlecons.entite.Lecon;
import com.savoirplus.gestionlecons.entite.StatutLecon;
import com.savoirplus.lecture.depot.CommentaireDepot;
import com.savoirplus.lecture.depot.JAimeDepot;
import com.savoirplus.lecture.depot.ProgressionDepot;
import com.savoirplus.lecture.dto.LectureDtos.*;
import com.savoirplus.lecture.entite.Commentaire;
import com.savoirplus.lecture.entite.JAime;
import com.savoirplus.lecture.entite.Progression;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.*;

/**
 * Module lecture (Mvesso-André) : règles de gestion.
 * - RG-6 : une leçon en brouillon n'est pas accessible aux élèves.
 * - RG-7 : un élève ne peut aimer une leçon qu'une seule fois.
 * - RG-9 : position enregistrée toutes les 10 s et à la pause ; terminée à >= 90 %.
 * - RG-10 : commentaire non vide, <= 500 caractères ; suppression par son auteur uniquement.
 */
@Service
public class LectureService {

    private static final double SEUIL_TERMINEE = 0.90;

    private final LeconDepot leconDepot;
    private final FichierJointDepot fichierJointDepot;
    private final ProgressionDepot progressionDepot;
    private final JAimeDepot jAimeDepot;
    private final CommentaireDepot commentaireDepot;

    public LectureService(
        LeconDepot leconDepot,
        FichierJointDepot fichierJointDepot,
        ProgressionDepot progressionDepot,
        JAimeDepot jAimeDepot,
        CommentaireDepot commentaireDepot
    ) {
        this.leconDepot = leconDepot;
        this.fichierJointDepot = fichierJointDepot;
        this.progressionDepot = progressionDepot;
        this.jAimeDepot = jAimeDepot;
        this.commentaireDepot = commentaireDepot;
    }

    private Lecon obtenirLeconPubliee(Long leconId) {
        Lecon lecon = leconDepot.findById(leconId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Leçon introuvable."));
        if (lecon.getStatut() != StatutLecon.PUBLIEE) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Cette leçon n'est pas disponible.");
        }
        return lecon;
    }

    @Transactional(readOnly = true)
    public LeconDetailsDto obtenirDetailsLecon(Long leconId, Long utilisateurId) {
        Lecon lecon = obtenirLeconPubliee(leconId);

        long nombreJaimes = jAimeDepot.countByLeconId(leconId);
        boolean aimeParMoi = utilisateurId != null && jAimeDepot.existsByUtilisateurIdAndLeconId(utilisateurId, leconId);
        long nombreCommentaires = commentaireDepot.countByLeconIdAndStatut(leconId, Commentaire.STATUT_PUBLIE);

        ProgressionDto progressionDto = null;
        if (utilisateurId != null) {
            progressionDto = progressionDepot.findByUtilisateurIdAndLeconId(utilisateurId, leconId)
                .map(p -> new ProgressionDto(p.getLeconId(), p.getDernierePosition(), p.getTerminee(), p.getDateMaj()))
                .orElse(null);
        }

        List<FichierJointDto> fichiers = fichierJointDepot.findByLeconIdOrderByIdAsc(leconId).stream()
            .map(this::versFichierDto)
            .toList();

        List<Lecon> leconsChapitre = leconDepot.findByChapitreIdAndStatutOrderByOrdreAsc(
            lecon.getChapitreId(), StatutLecon.PUBLIEE
        );

        Map<Long, Progression> progressionsMap = new HashMap<>();
        if (utilisateurId != null) {
            for (Progression p : progressionDepot.findByUtilisateurIdOrderByDateMajDesc(utilisateurId)) {
                progressionsMap.put(p.getLeconId(), p);
            }
        }

        List<LeconResumeDto> autresLecons = leconsChapitre.stream()
            .map(l -> {
                Progression p = progressionsMap.get(l.getId());
                return new LeconResumeDto(
                    l.getId(),
                    l.getTitre(),
                    l.getDuree(),
                    l.getOrdre(),
                    l.getReserveeAbonnes(),
                    l.getMiniature(),
                    p != null && Boolean.TRUE.equals(p.getTerminee()),
                    p != null ? p.getDernierePosition() : 0
                );
            })
            .toList();

        List<String> objectifs = convertirObjectifs(lecon.getObjectifs());
        String nomEnseignant = lecon.getEnseignant() != null ? lecon.getEnseignant().getNom() : null;

        return new LeconDetailsDto(
            lecon.getId(),
            lecon.getTitre(),
            lecon.getDescription(),
            nomEnseignant,
            objectifs,
            lecon.getFichierVideo(),
            lecon.getMiniature(),
            lecon.getDuree(),
            lecon.getOrdre(),
            lecon.getReserveeAbonnes(),
            lecon.getDatePublication(),
            lecon.getNombreVues(),
            lecon.getChapitreId(),
            nombreJaimes,
            aimeParMoi,
            nombreCommentaires,
            progressionDto,
            fichiers,
            autresLecons
        );
    }

    @Transactional
    public ProgressionDto enregistrerProgression(Long leconId, Long utilisateurId, int positionDemandee) {
        exigerUtilisateur(utilisateurId);
        Lecon lecon = obtenirLeconPubliee(leconId);

        int position = Math.max(0, positionDemandee);
        Integer duree = lecon.getDuree();
        if (duree != null && duree > 0 && position > duree) {
            position = duree;
        }

        boolean atteintSeuil = duree != null && duree > 0 && position >= Math.floor(duree * SEUIL_TERMINEE);

        Progression progression = progressionDepot.findByUtilisateurIdAndLeconId(utilisateurId, leconId)
            .orElseGet(() -> new Progression(utilisateurId, leconId, 0, false));

        progression.setDernierePosition(position);
        progression.setTerminee(Boolean.TRUE.equals(progression.getTerminee()) || atteintSeuil);
        progression.setDateMaj(OffsetDateTime.now());

        Progression enregistree = progressionDepot.save(progression);
        return new ProgressionDto(
            enregistree.getLeconId(),
            enregistree.getDernierePosition(),
            enregistree.getTerminee(),
            enregistree.getDateMaj()
        );
    }

    @Transactional
    public ReponseJAime aimerLecon(Long leconId, Long utilisateurId) {
        exigerUtilisateur(utilisateurId);
        obtenirLeconPubliee(leconId);

        if (!jAimeDepot.existsByUtilisateurIdAndLeconId(utilisateurId, leconId)) {
            jAimeDepot.save(new JAime(utilisateurId, leconId));
        }
        return new ReponseJAime(true, jAimeDepot.countByLeconId(leconId));
    }

    @Transactional
    public ReponseJAime retirerJAime(Long leconId, Long utilisateurId) {
        exigerUtilisateur(utilisateurId);
        obtenirLeconPubliee(leconId);

        jAimeDepot.deleteByUtilisateurIdAndLeconId(utilisateurId, leconId);
        return new ReponseJAime(false, jAimeDepot.countByLeconId(leconId));
    }

    @Transactional(readOnly = true)
    public List<CommentaireDto> listerCommentaires(Long leconId, Long utilisateurId) {
        obtenirLeconPubliee(leconId);

        return commentaireDepot.findByLeconIdAndStatutOrderByDateCommentaireDesc(leconId, Commentaire.STATUT_PUBLIE).stream()
            .map(c -> new CommentaireDto(
                c.getId(),
                c.getTexte(),
                c.getDateCommentaire(),
                c.getUtilisateurId(),
                utilisateurId != null && utilisateurId.equals(c.getUtilisateurId())
            ))
            .toList();
    }

    @Transactional
    public CommentaireDto ajouterCommentaire(Long leconId, Long utilisateurId, String texteBrut) {
        exigerUtilisateur(utilisateurId);
        obtenirLeconPubliee(leconId);

        String texte = texteBrut == null ? "" : texteBrut.trim();
        if (texte.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le commentaire ne peut pas être vide.");
        }
        if (texte.length() > 500) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le commentaire ne peut pas dépasser 500 caractères.");
        }

        Commentaire c = commentaireDepot.save(new Commentaire(texte, utilisateurId, leconId));
        return new CommentaireDto(c.getId(), c.getTexte(), c.getDateCommentaire(), c.getUtilisateurId(), true);
    }

    @Transactional
    public void supprimerCommentaire(Long leconId, Long commentaireId, Long utilisateurId) {
        exigerUtilisateur(utilisateurId);
        Commentaire commentaire = commentaireDepot.findById(commentaireId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commentaire introuvable."));

        if (!commentaire.getLeconId().equals(leconId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Commentaire introuvable pour cette leçon.");
        }
        if (!commentaire.getUtilisateurId().equals(utilisateurId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vous ne pouvez supprimer que vos propres commentaires.");
        }
        commentaireDepot.delete(commentaire);
    }

    /** Méthode utilitaire destinée aux modules dépendants (catalogue, accueil). */
    @Transactional(readOnly = true)
    public double calculerTauxProgressionChapitre(Long utilisateurId, Long chapitreId) {
        if (utilisateurId == null) return 0.0;
        List<Lecon> lecons = leconDepot.findByChapitreIdAndStatutOrderByOrdreAsc(chapitreId, StatutLecon.PUBLIEE);
        if (lecons.isEmpty()) return 0.0;
        long terminees = lecons.stream()
            .filter(l -> progressionDepot.findByUtilisateurIdAndLeconId(utilisateurId, l.getId())
                .map(p -> Boolean.TRUE.equals(p.getTerminee()))
                .orElse(false))
            .count();
        return (terminees * 100.0) / lecons.size();
    }

    private void exigerUtilisateur(Long utilisateurId) {
        if (utilisateurId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        }
    }

    private FichierJointDto versFichierDto(FichierJoint f) {
        return new FichierJointDto(f.getId(), f.getNom(), f.getChemin(), f.getTaille());
    }

    private List<String> convertirObjectifs(String[] objectifs) {
        if (objectifs == null || objectifs.length == 0) return List.of();
        return Arrays.stream(objectifs)
            .filter(Objects::nonNull)
            .map(String::trim)
            .filter(s -> !s.isEmpty())
            .toList();
    }
}
