package com.charles.recettesfrigo.repository;

import com.charles.recettesfrigo.domain.RecipePhoto;
import com.charles.recettesfrigo.dto.RecipePhotoDto;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RecipePhotoRepository extends JpaRepository<RecipePhoto, Long> {

    /** La liste sans les images (jamais chargees pour rien). */
    @Query("select new com.charles.recettesfrigo.dto.RecipePhotoDto(p.id, p.recipeKey, p.createdAt)"
            + " from RecipePhoto p where p.recipeKey = :recipeKey order by p.createdAt asc, p.id asc")
    List<RecipePhotoDto> findSummaries(@Param("recipeKey") String recipeKey);

    void deleteByRecipeKey(String recipeKey);
}
