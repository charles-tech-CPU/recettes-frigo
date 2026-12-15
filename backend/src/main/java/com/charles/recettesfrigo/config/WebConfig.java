package com.charles.recettesfrigo.config;

import java.util.Arrays;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Origines autorisees a appeler l'API, lues dans la variable d'environnement
 * CORS_ALLOWED_ORIGINS : la liste EXACTE des origines (schema + hote + port), separees par
 * des virgules, espaces toleres (ex: "http://localhost:5178,https://serveur-foyer.tail0af124.ts.net:8287").
 * <p>
 * Pas de wildcard : une entree contenant "*" (ex: "http://*:8187") est ignoree avec un
 * avertissement au demarrage. Les origines sont comparees telles quelles (allowedOrigins),
 * comme sur les autres applis du foyer (assistant-foyer), pour qu'une meme valeur de
 * variable se comporte partout de la meme facon.
 * <p>
 * Variable absente, vide ou sans origine exploitable : DEFAULT_ALLOWED_ORIGINS, soit le
 * serveur de dev Vite en local et l'appli servie en HTTPS via Tailscale.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private static final Logger log = LoggerFactory.getLogger(WebConfig.class);

    static final String DEFAULT_ALLOWED_ORIGINS = "http://localhost:5178,https://serveur-foyer.tail0af124.ts.net:8287";

    private final String[] allowedOrigins;

    public WebConfig(@Value("${app.cors.allowed-origins:}") String allowedOrigins) {
        this.allowedOrigins = parseOrigins(allowedOrigins);
        log.info("CORS : origines autorisees {}", Arrays.toString(this.allowedOrigins));
    }

    /**
     * Origines de la liste, sans espaces, entrees vides ni wildcards ; les origines par
     * defaut si la liste n'en contient aucune d'exploitable.
     */
    static String[] parseOrigins(String list) {
        List<String> entries = split(list);
        List<String> wildcards = entries.stream().filter(e -> e.contains("*")).toList();
        if (!wildcards.isEmpty()) {
            log.warn(
                    "CORS_ALLOWED_ORIGINS : entrees avec wildcard ignorees {} - "
                            + "donner la liste exacte des origines (ex: https://hote:8287)",
                    wildcards);
        }
        String[] origins = entries.stream().filter(e -> !e.contains("*")).toArray(String[]::new);
        if (origins.length == 0) {
            if (!entries.isEmpty()) {
                log.warn("CORS_ALLOWED_ORIGINS sans origine exploitable : origines par defaut utilisees");
            }
            return split(DEFAULT_ALLOWED_ORIGINS).toArray(String[]::new);
        }
        return origins;
    }

    private static List<String> split(String list) {
        if (list == null) {
            return List.of();
        }
        return Arrays.stream(list.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .toList();
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(allowedOrigins)
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS");
    }
}
