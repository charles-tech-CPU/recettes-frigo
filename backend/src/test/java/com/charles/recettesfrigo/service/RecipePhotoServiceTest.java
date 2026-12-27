package com.charles.recettesfrigo.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.charles.recettesfrigo.domain.RecipePhoto;
import com.charles.recettesfrigo.dto.RecipePhotoDto;
import com.charles.recettesfrigo.repository.RecipePhotoRepository;
import jakarta.persistence.EntityNotFoundException;
import java.time.OffsetDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

@ExtendWith(MockitoExtension.class)
class RecipePhotoServiceTest {

    @Mock
    private RecipePhotoRepository recipePhotoRepository;

    @InjectMocks
    private RecipePhotoService service;

    private static MockMultipartFile jpeg(String name) {
        return new MockMultipartFile("files", name, "image/jpeg", new byte[] {1, 2, 3});
    }

    @Test
    void ajouterPlusieursPhotosDUneRecette() {
        when(recipePhotoRepository.save(any(RecipePhoto.class))).thenAnswer(inv -> inv.getArgument(0));

        List<RecipePhotoDto> added = service.add("perso:3", List.of(jpeg("a.jpg"), jpeg("b.jpg")));

        assertThat(added).hasSize(2).allSatisfy(photo -> {
            assertThat(photo.recipeKey()).isEqualTo("perso:3");
            assertThat(photo.createdAt()).isNotNull();
        });
    }

    @Test
    void unFichierQuiNEstPasUneImageEstRefuse() {
        MultipartFile pdf = new MockMultipartFile("files", "menu.pdf", "application/pdf", new byte[] {1});

        assertThatThrownBy(() -> service.add("mealdb:52772", List.of(pdf)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("menu.pdf");
        verify(recipePhotoRepository, never()).save(any());
    }

    @Test
    void envoiVideTropGrosOuCleInvalideRefuses() {
        MultipartFile empty = new MockMultipartFile("files", "vide.jpg", "image/jpeg", new byte[0]);

        assertThatThrownBy(() -> service.add("perso:1", List.of())).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> service.add("perso:1", List.of(empty))).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> service.add("perso:1", Collections.nCopies(11, jpeg("x.jpg"))))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> service.add("autre:1", List.of(jpeg("x.jpg"))))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> service.findByRecipe("perso:x")).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void lesPhotosDUneRecetteSontListeesSansLeurContenu() {
        RecipePhotoDto photo = new RecipePhotoDto(5L, "perso:3", OffsetDateTime.now());
        when(recipePhotoRepository.findSummaries("perso:3")).thenReturn(List.of(photo));

        assertThat(service.findByRecipe("perso:3")).containsExactly(photo);
    }

    @Test
    void lirePuisSupprimerUnePhoto() {
        RecipePhoto photo = new RecipePhoto();
        photo.setId(5L);
        when(recipePhotoRepository.findById(5L)).thenReturn(Optional.of(photo));

        assertThat(service.get(5L)).isSameAs(photo);
        assertThatThrownBy(() -> service.get(6L)).isInstanceOf(EntityNotFoundException.class);

        service.delete(5L);
        verify(recipePhotoRepository).deleteById(5L);
    }
}
