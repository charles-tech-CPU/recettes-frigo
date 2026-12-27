package com.charles.recettesfrigo.web;

import com.charles.recettesfrigo.service.RecipeImportService;
import com.charles.recettesfrigo.service.ServiceUnavailableException;
import com.charles.recettesfrigo.service.TheMealDbClient;
import jakarta.persistence.EntityNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.transaction.CannotCreateTransactionException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

/**
 * Toutes les erreurs de l'API au meme format : {"error": "<message en francais>"} avec un
 * code HTTP qui dit ce qui s'est passe. Les erreurs attendues (introuvable, saisie
 * invalide, service externe en panne) gardent leur message ; une erreur imprevue est
 * journalisee avec sa trace et renvoyee en 500 avec un message generique, sans detail
 * interne expose au client.
 */
@RestControllerAdvice
public class ApiExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    static final String INTERNAL_ERROR = "Erreur inattendue du serveur. Réessaie dans un instant.";
    static final String DATABASE_UNAVAILABLE = "Base de données indisponible pour le moment. Réessaie dans un instant.";

    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(EntityNotFoundException ex) {
        return error(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(IllegalArgumentException ex) {
        return error(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    /** Champs refuses par @Valid : "title : must not be blank" -> liste lisible des champs. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleInvalidBody(MethodArgumentNotValidException ex) {
        String fields = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + " (" + error.getDefaultMessage() + ")")
                .distinct()
                .collect(Collectors.joining(", "));
        return error(
                HttpStatus.BAD_REQUEST,
                "Saisie invalide : " + (fields.isEmpty() ? "vérifie les champs" : fields) + ".");
    }

    /** Corps JSON absent ou mal forme, date ou nombre au mauvais format. */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleUnreadableBody(HttpMessageNotReadableException ex) {
        log.info("Requete illisible : {}", ex.getMostSpecificCause().getMessage());
        return error(HttpStatus.BAD_REQUEST, "Requête illisible : données absentes ou au mauvais format.");
    }

    /** "/api/fridge-items/abc" ou "?limit=douze" : parametre au mauvais format. */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, String>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        return error(HttpStatus.BAD_REQUEST, "Paramètre « " + ex.getName() + " » invalide : " + ex.getValue());
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<Map<String, String>> handleMissingParameter(MissingServletRequestParameterException ex) {
        return error(HttpStatus.BAD_REQUEST, "Paramètre « " + ex.getParameterName() + " » manquant.");
    }

    /** Contrainte d'unicite en base (ex: deux ajouts simultanes du meme favori). */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> handleConflict(
            DataIntegrityViolationException ex, HttpServletRequest request) {
        log.warn(
                "Contrainte en base violee sur {} {} : {}",
                request.getMethod(),
                request.getRequestURI(),
                ex.getMostSpecificCause().getMessage());
        return error(HttpStatus.CONFLICT, "Cet élément existe déjà ou est encore utilisé ailleurs.");
    }

    /** Photos au-dela de spring.servlet.multipart (8 Mo par photo, 40 Mo par envoi). */
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, String>> handleTooLarge(MaxUploadSizeExceededException ex) {
        return error(HttpStatus.PAYLOAD_TOO_LARGE, "Photos trop lourdes : envoie-les en plusieurs fois.");
    }

    /** PostgreSQL arrete, injoignable ou sature : 503 explicite plutot qu'une 500. */
    @ExceptionHandler({CannotCreateTransactionException.class, DataAccessException.class})
    public ResponseEntity<Map<String, String>> handleDatabaseUnavailable(Exception ex, HttpServletRequest request) {
        log.error("Acces a la base en echec sur {} {}", request.getMethod(), request.getRequestURI(), ex);
        return error(HttpStatus.SERVICE_UNAVAILABLE, DATABASE_UNAVAILABLE);
    }

    @ExceptionHandler(ServiceUnavailableException.class)
    public ResponseEntity<Map<String, String>> handleServiceUnavailable(ServiceUnavailableException ex) {
        return error(HttpStatus.SERVICE_UNAVAILABLE, ex.getMessage());
    }

    @ExceptionHandler(RecipeImportService.RecipeImportException.class)
    public ResponseEntity<Map<String, String>> handleImportFailed(RecipeImportService.RecipeImportException ex) {
        return error(HttpStatus.UNPROCESSABLE_ENTITY, ex.getMessage());
    }

    @ExceptionHandler(TheMealDbClient.TheMealDbUnavailableException.class)
    public ResponseEntity<Map<String, String>> handleMealDbUnavailable(
            TheMealDbClient.TheMealDbUnavailableException ex) {
        log.warn(
                "{} Cause : {}",
                ex.getMessage(),
                ex.getCause() == null ? "inconnue" : ex.getCause().toString());
        return error(HttpStatus.BAD_GATEWAY, ex.getMessage() + " TheMealDB ne répond pas : réessaie plus tard.");
    }

    /**
     * Le reste : erreurs du framework qui portent deja leur code (route inconnue, methode
     * non supportee...) gardees telles quelles, toute autre erreur journalisee et masquee.
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleUnexpected(Exception ex, HttpServletRequest request) {
        if (ex instanceof ErrorResponse errorResponse
                && errorResponse.getStatusCode().is4xxClientError()) {
            HttpStatusCode status = errorResponse.getStatusCode();
            return ResponseEntity.status(status)
                    .body(Map.of(
                            "error",
                            status.value() == 404 ? "Adresse inconnue." : "Requête refusée (" + status.value() + ")."));
        }
        log.error("Erreur inattendue sur {} {}", request.getMethod(), request.getRequestURI(), ex);
        return error(HttpStatus.INTERNAL_SERVER_ERROR, INTERNAL_ERROR);
    }

    private static ResponseEntity<Map<String, String>> error(HttpStatus status, String message) {
        return ResponseEntity.status(status)
                .body(Map.of("error", message == null ? status.getReasonPhrase() : message));
    }
}
