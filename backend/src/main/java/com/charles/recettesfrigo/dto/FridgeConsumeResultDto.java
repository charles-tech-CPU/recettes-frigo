package com.charles.recettesfrigo.dto;

/**
 * Resultat du retrait d'un ingredient fini : l'article ajoute a la liste de courses,
 * null s'il y etait deja a acheter (pour que l'appli puisse annuler les deux).
 */
public record FridgeConsumeResultDto(ShoppingItemDto shoppingItem) {}
