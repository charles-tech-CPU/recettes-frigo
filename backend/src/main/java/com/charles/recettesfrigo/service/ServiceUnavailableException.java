package com.charles.recettesfrigo.service;

/**
 * Service externe indisponible pour toute la requete (ex: TheMealDB injoignable pour tous
 * les ingredients du frigo) : renvoye au client en 503 avec ce message, pas en 500.
 */
public class ServiceUnavailableException extends RuntimeException {
    public ServiceUnavailableException(String message) {
        super(message);
    }
}
