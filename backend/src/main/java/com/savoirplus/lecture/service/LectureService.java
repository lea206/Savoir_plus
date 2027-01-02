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
import com.savoirplus.socle.config.DossierMedias;
import com.savoirplus.socle.erreur.ErreurMetier;
import com.savoirplus.utilisateurs.depot.ParametresPlateformeDepot;
import com.savoirplus.utilisateurs.entite.ParametresPlateforme;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.jdbc.core.simple.JdbcClient;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.OffsetDateTime;
import java.util.*;
import java.util.regex.Pattern;

/**
 * Module lecture (Mvesso-André) : règles de gestion.
 * - RG-6 : une leçon en brouillon n'est pas accessible aux élèves.
 * - RG-7 : un élève ne peut aimer une leçon qu'une seule fois.
 * - RG-9 : position enregistrée toutes les 10 s et à la pause ; terminée à >= 90 %.
 * - RG-13 : une leçon réservée n'est visionnable que par un élève ayant un abonnement en cours.
 * - RG-10 : commentaire non vide, <= 500 caractères ; suppression par son auteur uniquement.
 */
@Service
public class LectureService {

    private static final double SEUIL_TERMINEE = 0.90;

    /** Écart maximal entre deux enregistrements compté comme du visionnage (au-delà : saut dans la vidéo). */
    private static final int ECART_VISIONNAGE = 30;

    private static final Pattern LIEN = Pattern.compile("(?i)(https?://|www\\.|\\b[a-z0-9-]+\\.(com|cm|net|org|info|io|me|ly|gg|fr)\\b)");

    /** Numéro camerounais : 9 chiffres commençant par 6 ou 2, avec ou sans +237 et séparateurs. */
    private static final Pattern TELEPHONE = Pattern.compile("(?<!\\d)(?:\\+?237[ .-]?)?[62](?:[ .-]?\\d){8}(?!\\d)");

    private final LeconDepot leconDepot;
    private final FichierJointDepot fichierJointDepot;
    private final ProgressionDepot progressionDepot;
    private final JAimeDepot jAimeDepot;
    private final CommentaireDepot commentaireDepot;
    private final ParametresPlateformeDepot parametresDepot;
    private final JetonMedia jetonMedia;
    private final DossierMedias medias;
    private final JdbcClient jdbc;

    public LectureService(
        LeconDepot leconDepot,
        FichierJointDepot fichierJointDepot,
        ProgressionDepot progressionDepot,
        JAimeDepot jAimeDepot,
        CommentaireDepot commentaireDepot,
        ParametresPlateformeDepot parametresDepot,
        JetonMedia jetonMedia,
        DossierMedias medias,
        JdbcClient jdbc
    ) {
        this.leconDepot = leconDepot;
        this.fichierJointDepot = fichierJointDepot;
        this.progressionDepot = progressionDepot;
        this.jAimeDepot = jAimeDepot;
        this.commentaireDepot = commentaireDepot;
        this.parametresDepot = parametresDepot;
        this.jetonMedia = jetonMedia;
        this.medias = medias;
        this.jdbc = jdbc;
    }

    private Lecon obtenirLeconPubliee(Long leconId) {
        Lecon lecon = leconDepot.findById(leconId)
            .orElseThrow(() -> new ErreurMetier(HttpStatus.NOT_FOUND, "Leçon introuvable."));
        if (lecon.getStatut() != StatutLecon.PUBLIEE) {
            throw new ErreurMetier(HttpStatus.NOT_FOUND, "Cette leçon n'est pas disponible.");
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

        boolean acces = peutRegarder(lecon, utilisateurId);
        String jeton = acces ? jetonMedia.creer(leconId, utilisateurId) : null;

        List<FichierJointDto> fichiers = fichierJointDepot.findByLeconIdOrderByIdAsc(leconId).stream()
            .map(f -> new FichierJointDto(f.getId(), f.getNom(),
                acces ? "/lecons/" + leconId + "/fichiers/" + f.getId() + "?jeton=" + jeton : null, f.getTaille()))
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

        Situation situation = situation(leconId);
        List<String> objectifs = convertirObjectifs(lecon.getObjectifs());
        String nomEnseignant = lecon.getEnseignant() != null ? lecon.getEnseignant().getNom() : null;

        return new LeconDetailsDto(
            lecon.getId(),
            lecon.getTitre(),
            lecon.getDescription(),
            nomEnseignant,
            objectifs,
            acces && cheminMedia(medias.videos(), lecon.getFichierVideo()).isPresent()
                ? "/lecons/" + leconId + "/video?jeton=" + jeton : null,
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
            autresLecons,
            acces,
            situation.matiere(),
            situation.symbole(),
            situation.classe(),
            situation.chapitre(),
            planVideo(leconId)
        );
    }

    @Transactional
    public ProgressionDto enregistrerProgression(Long leconId, Long utilisateurId, int positionDemandee, String appareil) {
        exigerUtilisateur(utilisateurId);
        Lecon lecon = obtenirLeconPubliee(leconId);
        exigerAcces(lecon, utilisateurId);

        int position = Math.max(0, positionDemandee);
        Integer duree = lecon.getDuree();
        if (duree != null && duree > 0 && position > duree) {
            position = duree;
        }

        boolean atteintSeuil = duree != null && duree > 0 && position >= Math.floor(duree * SEUIL_TERMINEE);

        Progression progression = progressionDepot.findByUtilisateurIdAndLeconId(utilisateurId, leconId)
            .orElseGet(() -> {
                // Première lecture par cet élève : une vue de plus.
                jdbc.sql("UPDATE lecon SET nombre_vues = nombre_vues + 1 WHERE id = ?").param(leconId).update();
                return new Progression(utilisateurId, leconId, 0, false);
            });

        int ecart = position - progression.getDernierePosition();
        if (ecart > 0 && ecart <= ECART_VISIONNAGE) {
            progression.setTempsVisionne(progression.getTempsVisionne() + ecart);
        }
        if (appareil != null) {
            progression.setAppareil(appareil);
        }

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

        // L'élève voit aussi ses propres commentaires en attente de validation.
        return jdbc.sql("""
                SELECT c.id, c.texte, c.date_commentaire, c.utilisateur_id, c.statut,
                       u.prenom || ' ' || LEFT(u.nom, 1) || '.' AS auteur
                FROM commentaire c JOIN utilisateur u ON u.id = c.utilisateur_id
                WHERE c.lecon_id = :lecon
                  AND (c.statut = 'PUBLIE' OR (c.statut = 'EN_ATTENTE' AND c.utilisateur_id = :moi))
                ORDER BY c.date_commentaire DESC
                """)
            .param("lecon", leconId)
            .param("moi", utilisateurId == null ? 0L : utilisateurId)
            .query((ligne, n) -> new CommentaireDto(
                ligne.getLong("id"),
                ligne.getString("texte"),
                ligne.getObject("date_commentaire", OffsetDateTime.class),
                ligne.getLong("utilisateur_id"),
                utilisateurId != null && utilisateurId == ligne.getLong("utilisateur_id"),
                ligne.getString("auteur"),
                ligne.getString("statut")
            ))
            .list();
    }

    @Transactional
    public CommentaireDto ajouterCommentaire(Long leconId, Long utilisateurId, String texteBrut) {
        exigerUtilisateur(utilisateurId);
        obtenirLeconPubliee(leconId);

        String texte = texteBrut == null ? "" : texteBrut.trim();
        if (texte.isEmpty()) {
            throw new ErreurMetier(HttpStatus.BAD_REQUEST, "Le commentaire ne peut pas être vide.");
        }
        if (texte.length() > 500) {
            throw new ErreurMetier(HttpStatus.BAD_REQUEST, "Le commentaire ne peut pas dépasser 500 caractères.");
        }

        ParametresPlateforme regles = parametresDepot.findById(1).orElseGet(ParametresPlateforme::new);
        if (Boolean.TRUE.equals(regles.getBloquerLiensExternes()) && LIEN.matcher(texte).find()) {
            throw ErreurMetier.invalide("Les liens ne sont pas autorisés dans les commentaires.");
        }
        if (Boolean.TRUE.equals(regles.getFiltrerNumeros()) && TELEPHONE.matcher(texte).find()) {
            throw ErreurMetier.invalide("Les numéros de téléphone ne sont pas autorisés dans les commentaires.");
        }

        Commentaire nouveau = new Commentaire(texte, utilisateurId, leconId);
        if (Boolean.TRUE.equals(regles.getValiderAvantPublication())) {
            nouveau.setStatut(Commentaire.STATUT_EN_ATTENTE);
        }
        Commentaire c = commentaireDepot.save(nouveau);
        return new CommentaireDto(c.getId(), c.getTexte(), c.getDateCommentaire(), c.getUtilisateurId(), true, "Moi", c.getStatut());
    }

    @Transactional
    public void supprimerCommentaire(Long leconId, Long commentaireId, Long utilisateurId) {
        exigerUtilisateur(utilisateurId);
        Commentaire commentaire = commentaireDepot.findById(commentaireId)
            .orElseThrow(() -> new ErreurMetier(HttpStatus.NOT_FOUND, "Commentaire introuvable."));

        if (!commentaire.getLeconId().equals(leconId)) {
            throw new ErreurMetier(HttpStatus.NOT_FOUND, "Commentaire introuvable pour cette leçon.");
        }
        if (!commentaire.getUtilisateurId().equals(utilisateurId)) {
            throw new ErreurMetier(HttpStatus.FORBIDDEN, "Vous ne pouvez supprimer que vos propres commentaires.");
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

    /** Part des leçons publiées d'une matière, dans une classe, terminées par l'élève (0 à 100). */
    @Transactional(readOnly = true)
    public double calculerTauxProgressionMatiere(Long utilisateurId, long classeId, long matiereId) {
        if (utilisateurId == null) return 0.0;
        return jdbc.sql("""
                SELECT COALESCE(100.0 * COUNT(*) FILTER (WHERE p.terminee) / NULLIF(COUNT(*), 0), 0)
                FROM lecon l
                JOIN chapitre ch ON ch.id = l.chapitre_id AND ch.statut = 'PUBLIE'
                LEFT JOIN progression p ON p.lecon_id = l.id AND p.utilisateur_id = :eleve
                WHERE l.statut = 'PUBLIEE' AND ch.classe_id = :classe AND ch.matiere_id = :matiere
                """)
            .param("eleve", utilisateurId)
            .param("classe", classeId)
            .param("matiere", matiereId)
            .query(Double.class)
            .single();
    }

    /** Vidéo d'une leçon, après vérification du jeton de lecture et de l'abonnement (RG-13). */
    @Transactional(readOnly = true)
    public Resource video(Long leconId, String jeton) {
        Lecon lecon = leconAutorisee(leconId, jeton);
        return cheminMedia(medias.videos(), lecon.getFichierVideo())
            .map(FileSystemResource::new)
            .orElseThrow(() -> ErreurMetier.introuvable("La vidéo de cette leçon n'est pas encore disponible."));
    }

    /** Fichier joint d'une leçon, avec les mêmes contrôles que la vidéo. */
    @Transactional(readOnly = true)
    public FichierALire fichier(Long leconId, Long fichierId, String jeton) {
        leconAutorisee(leconId, jeton);
        FichierJoint joint = fichierJointDepot.findByLeconIdOrderByIdAsc(leconId).stream()
            .filter(f -> f.getId().equals(fichierId))
            .findFirst()
            .orElseThrow(() -> ErreurMetier.introuvable("Fichier introuvable."));
        Path chemin = cheminMedia(medias.fichiers(), joint.getChemin())
            .orElseThrow(() -> ErreurMetier.introuvable("Ce fichier n'est pas encore disponible."));
        return new FichierALire(joint.getNom(), new FileSystemResource(chemin));
    }

    public record FichierALire(String nom, Resource contenu) {}

    private Lecon leconAutorisee(Long leconId, String jeton) {
        Long utilisateurId = jetonMedia.verifier(leconId, jeton)
            .orElseThrow(() -> ErreurMetier.interdit("Lien de lecture expiré. Recharge la page."));
        Lecon lecon = obtenirLeconPubliee(leconId);
        exigerAcces(lecon, utilisateurId);
        return lecon;
    }

    private void exigerAcces(Lecon lecon, Long utilisateurId) {
        if (!peutRegarder(lecon, utilisateurId)) {
            throw ErreurMetier.interdit("Cette leçon est réservée aux abonnés.");
        }
    }

    /** RG-13 et RG-14 : un abonnement résilié reste utilisable jusqu'à sa date de fin. */
    private boolean peutRegarder(Lecon lecon, Long utilisateurId) {
        if (utilisateurId == null) return false;
        return jdbc.sql("""
                SELECT EXISTS (
                    SELECT 1 FROM utilisateur u
                    WHERE u.id = :moi AND u.actif AND (:gratuite OR u.role = 'ADMIN' OR EXISTS (
                        SELECT 1 FROM abonnement a
                        WHERE a.utilisateur_id = u.id AND a.statut IN ('ACTIF', 'RESILIE')
                          AND a.date_debut <= CURRENT_DATE AND a.date_fin >= CURRENT_DATE)))
                """)
            .param("moi", utilisateurId)
            .param("gratuite", !Boolean.TRUE.equals(lecon.getReserveeAbonnes()))
            .query(Boolean.class)
            .single();
    }

    /** Fichier présent sur le serveur, ou vide : les données de démonstration citent des vidéos absentes. */
    private Optional<Path> cheminMedia(Path dossier, String nom) {
        if (nom == null || nom.isBlank()) return Optional.empty();
        try {
            return Optional.of(medias.fichier(dossier, nom)).filter(Files::isReadable);
        } catch (IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    private record Situation(String matiere, String symbole, String classe, String chapitre) {}

    private Situation situation(Long leconId) {
        return jdbc.sql("""
                SELECT m.nom AS matiere, m.symbole, CONCAT_WS(' ', c.nom, REPLACE(c.serie, 'Série ', '')) AS classe, ch.titre
                FROM lecon l JOIN chapitre ch ON ch.id = l.chapitre_id
                JOIN matiere m ON m.id = ch.matiere_id JOIN classe c ON c.id = ch.classe_id
                WHERE l.id = ?
                """)
            .param(leconId)
            .query((ligne, n) -> new Situation(ligne.getString("matiere"), ligne.getString("symbole"), ligne.getString("classe"), ligne.getString("titre")))
            .single();
    }

    private List<EtapeVideoDto> planVideo(Long leconId) {
        return jdbc.sql("SELECT instant, titre FROM partie_video WHERE lecon_id = ? ORDER BY ordre")
            .param(leconId)
            .query((ligne, n) -> new EtapeVideoDto(ligne.getInt("instant"), ligne.getString("titre")))
            .list();
    }

    private void exigerUtilisateur(Long utilisateurId) {
        if (utilisateurId == null) {
            throw new ErreurMetier(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        }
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
