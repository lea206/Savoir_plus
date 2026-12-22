package com.savoirplus.socle.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * CORS et miniatures publiques.
 * Pour la sécurité (Abondo) : appeler http.cors(Customizer.withDefaults()), qui utilise
 * corsConfigurationSource, et autoriser GET /medias/miniatures/** sans connexion.
 */
@Configuration
public class ConfigurationWeb implements WebMvcConfigurer {

	private final DossierMedias medias;

	public ConfigurationWeb(DossierMedias medias) {
		this.medias = medias;
	}

	/** Autorise le front-end à appeler l'API depuis une autre adresse. */
	@Bean
	CorsConfigurationSource corsConfigurationSource(@Value("${savoirplus.cors.origines}") List<String> origines) {
		CorsConfiguration cors = new CorsConfiguration();
		cors.setAllowedOrigins(origines);
		cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
		cors.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept", "Range"));

		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
		source.registerCorsConfiguration("/**", cors);
		return source;
	}

	/**
	 * Seules les miniatures sont publiques. Les vidéos et les fichiers joints passent par
	 * une route de l'API, qui vérifie d'abord l'accès aux leçons réservées (RG-13).
	 */
	@Override
	public void addResourceHandlers(ResourceHandlerRegistry registry) {
		registry.addResourceHandler("/medias/miniatures/**")
				.addResourceLocations(medias.miniatures().toUri().toString());
	}
}
