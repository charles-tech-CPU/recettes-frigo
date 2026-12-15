package com.charles.recettesfrigo.web;

import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.charles.recettesfrigo.service.FridgeItemService;
import com.charles.recettesfrigo.service.RecipeSuggestionService;
import com.charles.recettesfrigo.service.ServiceUnavailableException;
import jakarta.persistence.EntityNotFoundException;
import org.hamcrest.Matchers;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

/**
 * Codes HTTP et messages renvoyes par l'API de bout en bout (controleur + validation +
 * ApiExceptionHandler) : jamais de 500 generique ni de trace pour une erreur attendue.
 */
class ApiErrorResponsesTest {

    private final FridgeItemService fridgeItemService = mock(FridgeItemService.class);
    private final RecipeSuggestionService suggestionService = mock(RecipeSuggestionService.class);
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        LocalValidatorFactoryBean validator = new LocalValidatorFactoryBean();
        validator.afterPropertiesSet();
        mvc = MockMvcBuilders.standaloneSetup(
                        new FridgeItemController(fridgeItemService), new RecipeController(suggestionService))
                .setControllerAdvice(new ApiExceptionHandler())
                .setValidator(validator)
                .build();
    }

    @Test
    void unChampObligatoireVideRenvoie400AvecLeChamp() throws Exception {
        mvc.perform(post("/api/fridge-items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", Matchers.startsWith("Saisie invalide : name")));
    }

    @Test
    void unJsonMalFormeRenvoie400() throws Exception {
        mvc.perform(post("/api/fridge-items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", Matchers.startsWith("Requête illisible")));
    }

    @Test
    void uneDateAuMauvaisFormatRenvoie400() throws Exception {
        mvc.perform(post("/api/fridge-items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Lait\",\"expiresOn\":\"demain\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", Matchers.startsWith("Requête illisible")));
    }

    @Test
    void unIdentifiantNonNumeriqueRenvoie400() throws Exception {
        mvc.perform(delete("/api/fridge-items/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", Matchers.containsString("id")));
    }

    @Test
    void unParametreManquantRenvoie400() throws Exception {
        mvc.perform(get("/api/recipes/fridge-usage"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Paramètre « recipe » manquant."));
    }

    @Test
    void uneRessourceIntrouvableRenvoie404() throws Exception {
        when(suggestionService.findDetail("1"))
                .thenThrow(new EntityNotFoundException("Recette introuvable sur TheMealDB: 1"));

        mvc.perform(get("/api/recipes/1"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Recette introuvable sur TheMealDB: 1"));
    }

    @Test
    void theMealDbInjoignableRenvoie503() throws Exception {
        when(suggestionService.suggestFromFridge(anyInt()))
                .thenThrow(new ServiceUnavailableException("TheMealDB est injoignable pour le moment"));

        mvc.perform(get("/api/recipes/suggestions"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.error").value("TheMealDB est injoignable pour le moment"));
    }

    @Test
    void uneErreurImprevueRenvoie500SansDetailInterne() throws Exception {
        when(fridgeItemService.findAll()).thenThrow(new IllegalStateException("detail interne a ne pas exposer"));

        mvc.perform(get("/api/fridge-items"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.error").value(ApiExceptionHandler.INTERNAL_ERROR));
    }

    @Test
    void uneMethodeNonSupporteeGardeSonCode() throws Exception {
        mvc.perform(delete("/api/fridge-items"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.error").exists());
    }
}
