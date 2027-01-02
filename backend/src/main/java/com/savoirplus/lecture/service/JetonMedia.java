package com.savoirplus.lecture.service;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;

import javax.crypto.Mac;
import javax.crypto.SecretKey;

import org.springframework.stereotype.Component;

/**
 * Jeton de lecture mis dans l'adresse d'une vidéo. Une balise video ne peut pas envoyer
 * l'en-tête Authorization ; le jeton de session, lui, ne doit jamais figurer dans une adresse.
 * Celui-ci ne vaut que pour une leçon, un utilisateur et quelques heures.
 */
@Component
public class JetonMedia {

    private static final Duration VALIDITE = Duration.ofHours(4);

    private final SecretKey cle;

    public JetonMedia(SecretKey cle) {
        this.cle = cle;
    }

    public String creer(Long leconId, Long utilisateurId) {
        long expiration = Instant.now().plus(VALIDITE).getEpochSecond();
        return utilisateurId + "." + expiration + "." + signer(leconId, utilisateurId, expiration);
    }

    /** Id de l'utilisateur si le jeton est valable pour cette leçon, sinon vide. */
    public Optional<Long> verifier(Long leconId, String jeton) {
        String[] parties = jeton == null ? new String[0] : jeton.split("\\.");
        if (parties.length != 3) return Optional.empty();
        try {
            long utilisateurId = Long.parseLong(parties[0]);
            long expiration = Long.parseLong(parties[1]);
            boolean signe = MessageDigest.isEqual(
                signer(leconId, utilisateurId, expiration).getBytes(StandardCharsets.US_ASCII),
                parties[2].getBytes(StandardCharsets.US_ASCII));
            return signe && Instant.now().getEpochSecond() < expiration ? Optional.of(utilisateurId) : Optional.empty();
        } catch (NumberFormatException e) {
            return Optional.empty();
        }
    }

    private String signer(Long leconId, long utilisateurId, long expiration) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(cle);
            byte[] signature = mac.doFinal(
                ("media|" + leconId + "|" + utilisateurId + "|" + expiration).getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(signature);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }
}
