package com.charles.recettesfrigo.web;

import static org.assertj.core.api.Assertions.assertThat;

import com.charles.recettesfrigo.service.RecipeImportService;
import com.charles.recettesfrigo.service.ServiceUnavailableException;
import com.charles.recettesfrigo.service.TheMealDbClient;
import jakarta.persistence.EntityNotFoundException;
import java.net.ConnectException;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.transaction.CannotCreateTransactionException;

class ApiExceptionHandlerTest {

    private final ApiExceptionHandler handler = new ApiExceptionHandler();
    private final MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/fridge-items");

    @Test
    void uneRessourceIntrouvableRenvoie404AvecLeMessage() {
        var response = handler.handleNotFound(new EntityNotFoundException("Ingredient introuvable: 5"));

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(response.getBody()).containsEntry("error", "Ingredient introuvable: 5");
    }

    @Test
    void uneSaisieInvalideRenvoie400() {
        var response = handler.handleBadRequest(new IllegalArgumentException("Nom vide"));

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(response.getBody()).containsEntry("error", "Nom vide");
    }

    @Test
    void theMealDbInjoignablePourToutLeFrigoRenvoie503() {
        var response = handler.handleServiceUnavailable(new ServiceUnavailableException("TheMealDB est injoignable"));

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
        assertThat(response.getBody()).containsEntry("error", "TheMealDB est injoignable");
    }

    @Test
    void unImportDeRecetteImpossibleRenvoie422() {
        var response = handler.handleImportFailed(new RecipeImportService.RecipeImportException("Aucune recette"));

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
        assertThat(response.getBody()).containsEntry("error", "Aucune recette");
    }

    @Test
    void unEchecDAppelTheMealDbRenvoie502() {
        var response = handler.handleMealDbUnavailable(
                new TheMealDbClient.TheMealDbUnavailableException("Panne.", new ConnectException("refused")));

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_GATEWAY);
        assertThat(response.getBody().get("error")).startsWith("Panne.").contains("réessaie plus tard");
    }

    @Test
    void uneBaseInjoignableRenvoie503SansDetailTechnique() {
        var response = handler.handleDatabaseUnavailable(
                new CannotCreateTransactionException("Could not open JPA EntityManager: Connection refused"), request);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
        assertThat(response.getBody()).containsEntry("error", ApiExceptionHandler.DATABASE_UNAVAILABLE);
    }

    @Test
    void unDoublonEnBaseRenvoie409() {
        var response = handler.handleConflict(
                new DataIntegrityViolationException("duplicate key value violates unique constraint"), request);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(response.getBody().get("error")).doesNotContain("duplicate key");
    }

    @Test
    void uneErreurImprevueRenvoie500AvecUnMessageGenerique() {
        var response = handler.handleUnexpected(new NullPointerException("champ interne x"), request);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
        assertThat(response.getBody()).containsEntry("error", ApiExceptionHandler.INTERNAL_ERROR);
    }
}
