package com.charles.recettesfrigo.dto;

import java.time.OffsetDateTime;

/** Une photo sans son contenu : l'image se lit a part (GET /api/recipe-photos/{id}/image). */
public record RecipePhotoDto(Long id, String recipeKey, OffsetDateTime createdAt) {}
