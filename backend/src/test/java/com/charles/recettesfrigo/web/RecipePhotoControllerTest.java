package com.charles.recettesfrigo.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.charles.recettesfrigo.domain.RecipePhoto;
import com.charles.recettesfrigo.service.RecipePhotoService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

@ExtendWith(MockitoExtension.class)
class RecipePhotoControllerTest {

    @Mock
    private RecipePhotoService recipePhotoService;

    @InjectMocks
    private RecipePhotoController controller;

    @Test
    void chaqueRouteDelegueAuService() {
        List<MultipartFile> files = List.of(new MockMultipartFile("files", "a.jpg", "image/jpeg", new byte[] {1}));

        controller.findByRecipe("perso:1");
        controller.add("perso:1", files);
        controller.delete(2L);

        verify(recipePhotoService).findByRecipe("perso:1");
        verify(recipePhotoService).add("perso:1", files);
        verify(recipePhotoService).delete(2L);
    }

    @Test
    void lImageEstRenvoyeeAvecSonTypeEtGardeeEnCache() {
        RecipePhoto photo = new RecipePhoto();
        photo.setContentType("image/webp");
        photo.setData(new byte[] {7, 8});
        when(recipePhotoService.get(3L)).thenReturn(photo);

        ResponseEntity<byte[]> response = controller.image(3L);

        assertThat(response.getHeaders().getContentType()).isEqualTo(MediaType.parseMediaType("image/webp"));
        assertThat(response.getHeaders().getCacheControl()).contains("max-age=31536000");
        assertThat(response.getBody()).containsExactly(7, 8);
    }
}
