package com.charles.recettesfrigo.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;

class WebConfigTest {

    private static final String[] DEFAULTS = {"http://localhost:5178", "https://serveur-foyer.tail0af124.ts.net:8287"};

    /** Expose la configuration CORS enregistree (methode protegee de CorsRegistry). */
    private static final class InspectableCorsRegistry extends CorsRegistry {
        Map<String, CorsConfiguration> configurations() {
            return getCorsConfigurations();
        }
    }

    private static CorsConfiguration apiCors(String allowedOrigins) {
        InspectableCorsRegistry registry = new InspectableCorsRegistry();
        new WebConfig(allowedOrigins).addCorsMappings(registry);
        return registry.configurations().get("/api/**");
    }

    @Test
    void sansVariableLeFrontendViteLocalEtTailscaleSontAutorises() {
        CorsConfiguration api = apiCors("");

        assertThat(api.getAllowedOrigins()).containsExactly(DEFAULTS);
        assertThat(api.getAllowedOriginPatterns()).isNullOrEmpty();
        assertThat(api.checkOrigin("http://localhost:5178")).isEqualTo("http://localhost:5178");
        assertThat(api.checkOrigin("https://serveur-foyer.tail0af124.ts.net:8287"))
                .isEqualTo("https://serveur-foyer.tail0af124.ts.net:8287");
        assertThat(api.checkOrigin("https://autre-machine.tail0af124.ts.net:8287"))
                .isNull();
        assertThat(api.checkOrigin("http://autre-site.example")).isNull();
        assertThat(api.getAllowedMethods()).contains("GET", "POST", "PUT", "PATCH", "DELETE");
    }

    @Test
    void uneListeExacteRemplaceLesOriginesParDefaut() {
        CorsConfiguration api = apiCors("http://192.168.1.20:8187, https://serveur-foyer.tail0af124.ts.net:8287");

        assertThat(api.getAllowedOrigins())
                .containsExactly("http://192.168.1.20:8187", "https://serveur-foyer.tail0af124.ts.net:8287");
        assertThat(api.checkOrigin("http://192.168.1.20:8187")).isEqualTo("http://192.168.1.20:8187");
        assertThat(api.checkOrigin("http://192.168.1.21:8187")).isNull();
        assertThat(api.checkOrigin("http://localhost:5178")).isNull();
    }

    @Test
    void lesEntreesAvecWildcardSontIgnorees() {
        // Cas du bug : "http://*:8189" n'est pas une origine, elle ne doit rien autoriser
        CorsConfiguration api = apiCors("http://*:8189,https://serveur-foyer.tail0af124.ts.net:8287");

        assertThat(api.getAllowedOrigins()).containsExactly("https://serveur-foyer.tail0af124.ts.net:8287");
        assertThat(api.checkOrigin("http://localhost:8189")).isNull();
    }

    @Test
    void uneListeQueDeWildcardsRetombeSurLesOriginesParDefaut() {
        assertThat(WebConfig.parseOrigins("http://*:8189, https://*.ts.net:[*]"))
                .containsExactly(DEFAULTS);
    }

    @Test
    void decoupageDeLaListe() {
        assertThat(WebConfig.parseOrigins(" http://a.local:8187 , ,https://b.local:8287, "))
                .containsExactly("http://a.local:8187", "https://b.local:8287");
        assertThat(WebConfig.parseOrigins(null)).containsExactly(DEFAULTS);
        assertThat(WebConfig.parseOrigins(" , ")).containsExactly(DEFAULTS);
    }
}
