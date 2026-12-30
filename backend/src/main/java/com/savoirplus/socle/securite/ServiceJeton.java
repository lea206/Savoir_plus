package com.savoirplus.socle.securite;

import java.time.Duration;
import java.time.Instant;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

/**
 * Crée le jeton JWT remis à un utilisateur quand il se connecte.
 */
@Service
public class ServiceJeton {

	private final JwtEncoder encodeur;

	public ServiceJeton(JwtEncoder encodeur) {
		this.encodeur = encodeur;
	}

	public String creer(Long utilisateurId, String role) {
		Instant maintenant = Instant.now();
		JwtClaimsSet contenu = JwtClaimsSet.builder()
				.subject(String.valueOf(utilisateurId))
				.claim("role", role)
				.issuedAt(maintenant)
				.expiresAt(maintenant.plus(Duration.ofDays(1)))
				.build();
		JwsHeader entete = JwsHeader.with(MacAlgorithm.HS256).build();
		return encodeur.encode(JwtEncoderParameters.from(entete, contenu)).getTokenValue();
	}
}
