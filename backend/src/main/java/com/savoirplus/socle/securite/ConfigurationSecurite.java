package com.savoirplus.socle.securite;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import java.nio.charset.StandardCharsets;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;


/**
*Regles de securite : routes publiques, routes reservees aux connectes et aux admin
* 
**/

@Configuration
public class ConfigurationSecurite{
    @Bean
    SecurityFilterChain filtres(HttpSecurity http) throws Exception{
        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(regles -> regles
                        .requestMatchers("/api/auth/**", "/error").permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        // Protégées par un jeton de lecture dans l'adresse (voir JetonMedia).
                        .requestMatchers(HttpMethod.GET, "/api/lecons/*/video", "/api/lecons/*/fichiers/*").permitAll()
                        .requestMatchers(HttpMethod.GET, "/medias/miniatures/**", "/api/vitrine/**", "/api/catalogue/**").permitAll()
                        .anyRequest().authenticated()
                        )
                .oauth2ResourceServer(o -> o.jwt(jwt -> jwt.jwtAuthenticationConverter(lireRole())));;
        return http.build();
    }
    
    @Bean
    PasswordEncoder encodeurMotDePasse(){
        return new BCryptPasswordEncoder();
    }
    
    @Bean
    SecretKey cleJwt(@Value("${savoirplus.jwt.secret}") String secret){
        return new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
    }
    
    @Bean
    JwtDecoder decodeurJwt(SecretKey cle){
        return NimbusJwtDecoder.withSecretKey(cle).macAlgorithm(MacAlgorithm.HS256).build();
    }
    
    private JwtAuthenticationConverter lireRole(){
        JwtGrantedAuthoritiesConverter roles = new JwtGrantedAuthoritiesConverter();
	roles.setAuthoritiesClaimName("role");
	roles.setAuthorityPrefix("ROLE_");
        JwtAuthenticationConverter convertisseur = new JwtAuthenticationConverter();
	convertisseur.setJwtGrantedAuthoritiesConverter(roles);
        return convertisseur;
    }
    @Bean
    JwtEncoder encodeurJwt(SecretKey cle) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(cle));
    }
}
