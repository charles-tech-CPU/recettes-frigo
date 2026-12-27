package com.charles.recettesfrigo.service;

import com.charles.recettesfrigo.domain.RecipePhoto;
import com.charles.recettesfrigo.dto.RecipePhotoDto;
import com.charles.recettesfrigo.repository.RecipePhotoRepository;
import jakarta.persistence.EntityNotFoundException;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

/** Photos d'une recette realisee, une ou plusieurs a la fois. */
@Service
public class RecipePhotoService {

    static final Set<String> IMAGE_TYPES = Set.of("image/jpeg", "image/png", "image/webp");
    // L'ecran reduit les photos (environ 300 Ko) ; la limite ne sert qu'a refuser un envoi brut aberrant.
    static final long MAX_BYTES = 8L * 1024 * 1024;
    static final int MAX_FILES = 10;

    private final RecipePhotoRepository recipePhotoRepository;

    public RecipePhotoService(RecipePhotoRepository recipePhotoRepository) {
        this.recipePhotoRepository = recipePhotoRepository;
    }

    @Transactional(readOnly = true)
    public List<RecipePhotoDto> findByRecipe(String recipeKey) {
        RecipeKeys.check(recipeKey);
        return recipePhotoRepository.findSummaries(recipeKey);
    }

    /** Tout ou rien : un fichier refuse et aucune photo de l'envoi n'est gardee. */
    @Transactional
    public List<RecipePhotoDto> add(String recipeKey, List<MultipartFile> files) {
        RecipeKeys.check(recipeKey);
        if (files == null || files.isEmpty()) {
            throw new IllegalArgumentException("Aucune photo envoyée.");
        }
        if (files.size() > MAX_FILES) {
            throw new IllegalArgumentException("Au plus " + MAX_FILES + " photos à la fois.");
        }
        List<RecipePhotoDto> added = new ArrayList<>();
        for (MultipartFile file : files) {
            added.add(toDto(recipePhotoRepository.save(photo(recipeKey, file))));
        }
        return added;
    }

    @Transactional(readOnly = true)
    public RecipePhoto get(Long id) {
        return recipePhotoRepository
                .findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Photo introuvable: " + id));
    }

    public void delete(Long id) {
        recipePhotoRepository.deleteById(id);
    }

    private static RecipePhoto photo(String recipeKey, MultipartFile file) {
        String type = file.getContentType();
        if (type == null || !IMAGE_TYPES.contains(type)) {
            throw new IllegalArgumentException(
                    "Format non pris en charge (JPEG, PNG ou WebP) : " + file.getOriginalFilename());
        }
        if (file.isEmpty() || file.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException(
                    "Photo vide ou trop lourde (8 Mo au plus) : " + file.getOriginalFilename());
        }
        RecipePhoto photo = new RecipePhoto();
        photo.setRecipeKey(recipeKey);
        photo.setContentType(type);
        try {
            photo.setData(file.getBytes());
        } catch (IOException e) {
            throw new UncheckedIOException("Lecture de la photo impossible", e);
        }
        photo.setCreatedAt(OffsetDateTime.now());
        return photo;
    }

    private static RecipePhotoDto toDto(RecipePhoto photo) {
        return new RecipePhotoDto(photo.getId(), photo.getRecipeKey(), photo.getCreatedAt());
    }
}
