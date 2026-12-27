package com.charles.recettesfrigo.web;

import com.charles.recettesfrigo.domain.RecipePhoto;
import com.charles.recettesfrigo.dto.RecipePhotoDto;
import com.charles.recettesfrigo.service.RecipePhotoService;
import java.time.Duration;
import java.util.List;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/recipe-photos")
public class RecipePhotoController {

    private final RecipePhotoService recipePhotoService;

    public RecipePhotoController(RecipePhotoService recipePhotoService) {
        this.recipePhotoService = recipePhotoService;
    }

    /** Photos d'une recette (sans les images) : recipe = "mealdb:<idMeal>" ou "perso:<id>". */
    @GetMapping
    public List<RecipePhotoDto> findByRecipe(@RequestParam("recipe") String recipeKey) {
        return recipePhotoService.findByRecipe(recipeKey);
    }

    /** Envoi multipart : champ "recipe" et un ou plusieurs champs "files". */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public List<RecipePhotoDto> add(
            @RequestParam("recipe") String recipeKey, @RequestParam("files") List<MultipartFile> files) {
        return recipePhotoService.add(recipeKey, files);
    }

    /** L'image elle-meme ; une photo ne change jamais, le navigateur peut la garder. */
    @GetMapping("/{id}/image")
    public ResponseEntity<byte[]> image(@PathVariable Long id) {
        RecipePhoto photo = recipePhotoService.get(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(photo.getContentType()))
                .cacheControl(
                        CacheControl.maxAge(Duration.ofDays(365)).cachePrivate().immutable())
                .body(photo.getData());
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        recipePhotoService.delete(id);
    }
}
