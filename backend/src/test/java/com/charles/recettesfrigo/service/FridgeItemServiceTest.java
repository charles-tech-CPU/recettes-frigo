package com.charles.recettesfrigo.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.charles.recettesfrigo.domain.FridgeItem;
import com.charles.recettesfrigo.dto.FridgeConsumeResultDto;
import com.charles.recettesfrigo.dto.FridgeItemCreateDto;
import com.charles.recettesfrigo.dto.FridgeItemDto;
import com.charles.recettesfrigo.dto.ShoppingItemDto;
import com.charles.recettesfrigo.dto.ShoppingItemsAddDto;
import com.charles.recettesfrigo.repository.FridgeItemRepository;
import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class FridgeItemServiceTest {

    @Mock
    private FridgeItemRepository fridgeItemRepository;

    @Mock
    private ShoppingItemService shoppingItemService;

    @InjectMocks
    private FridgeItemService fridgeItemService;

    private static FridgeItem item(Long id, String name, String quantity, String category) {
        FridgeItem item = new FridgeItem();
        item.setId(id);
        item.setName(name);
        item.setQuantity(quantity);
        item.setCategory(category);
        return item;
    }

    @Test
    void lInventaireEstRenvoyeTrieParCategorie() {
        when(fridgeItemRepository.findAllByOrderByCategoryAscNameAsc())
                .thenReturn(List.of(item(2L, "Riz", "500g", "Epicerie"), item(1L, "Poulet", "2", "Viande")));

        assertThat(fridgeItemService.findAll()).extracting(FridgeItemDto::name).containsExactly("Riz", "Poulet");
    }

    @Test
    void ajouterUnIngredientNettoieLeNom() {
        when(fridgeItemRepository.save(any(FridgeItem.class))).thenAnswer(inv -> inv.getArgument(0));

        FridgeItemDto dto = fridgeItemService.create(new FridgeItemCreateDto("  Tomate ", "4", "Legumes", null));

        assertThat(dto.name()).isEqualTo("Tomate");
        assertThat(dto.quantity()).isEqualTo("4");
        assertThat(dto.category()).isEqualTo("Legumes");
    }

    @Test
    void modifierUnIngredientExistant() {
        when(fridgeItemRepository.findById(1L)).thenReturn(Optional.of(item(1L, "Poulet", "2", "Viande")));
        when(fridgeItemRepository.save(any(FridgeItem.class))).thenAnswer(inv -> inv.getArgument(0));

        FridgeItemDto dto = fridgeItemService.update(1L, new FridgeItemCreateDto("Poulet", "1", null, null));

        assertThat(dto.id()).isEqualTo(1L);
        assertThat(dto.quantity()).isEqualTo("1");
        assertThat(dto.category()).isNull();
    }

    @Test
    void modifierUnIngredientInconnuEchoue() {
        when(fridgeItemRepository.findById(9L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> fridgeItemService.update(9L, new FridgeItemCreateDto("X", null, null, null)))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("9");
    }

    @Test
    void supprimerDelegueAuRepository() {
        fridgeItemService.delete(3L);

        verify(fridgeItemRepository).deleteById(3L);
    }

    @Test
    void ajouterUnIngredientDejaPresentEchoueAvecUnMessageClair() {
        when(fridgeItemRepository.findByNameIgnoreCase("tomate"))
                .thenReturn(Optional.of(item(1L, "Tomate", "4", null)));

        assertThatThrownBy(() -> fridgeItemService.create(new FridgeItemCreateDto(" tomate ", "1", null, null)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Tomate");
    }

    @Test
    void modifierUnIngredientSansChangerSonNomEstAccepte() {
        FridgeItem tomate = item(1L, "Tomate", "4", null);
        when(fridgeItemRepository.findById(1L)).thenReturn(Optional.of(tomate));
        when(fridgeItemRepository.findByNameIgnoreCase("Tomate")).thenReturn(Optional.of(tomate));
        when(fridgeItemRepository.save(any(FridgeItem.class))).thenAnswer(inv -> inv.getArgument(0));

        assertThat(fridgeItemService
                        .update(1L, new FridgeItemCreateDto("Tomate", "3", null, null))
                        .quantity())
                .isEqualTo("3");
    }

    @Test
    void laDateDePeremptionEstEnregistree() {
        when(fridgeItemRepository.save(any(FridgeItem.class))).thenAnswer(inv -> inv.getArgument(0));

        FridgeItemDto dto = fridgeItemService.create(
                new FridgeItemCreateDto("Yaourt", "4 pièces", null, java.time.LocalDate.of(2026, 10, 20)));

        assertThat(dto.expiresOn()).isEqualTo(java.time.LocalDate.of(2026, 10, 20));
    }

    @Test
    void unIngredientFiniPartDuFrigoVersLaListeDeCourses() {
        FridgeItem tomates = item(4L, "Tomates", "2 pièces", "Légumes");
        when(fridgeItemRepository.findById(4L)).thenReturn(Optional.of(tomates));
        ShoppingItemDto article = new ShoppingItemDto(9L, "Tomates", null, null, false);
        when(shoppingItemService.addAll(any(ShoppingItemsAddDto.class))).thenReturn(List.of(article));

        FridgeConsumeResultDto result = fridgeItemService.consume(4L);

        verify(fridgeItemRepository).delete(tomates);
        verify(shoppingItemService)
                .addAll(new ShoppingItemsAddDto(List.of(new ShoppingItemsAddDto.Item("Tomates", null, null))));
        assertThat(result.shoppingItem()).isEqualTo(article);
    }

    @Test
    void unIngredientDejaAAcheterNEstPasAjouteDeuxFois() {
        when(fridgeItemRepository.findById(4L)).thenReturn(Optional.of(item(4L, "Lait", null, null)));
        when(shoppingItemService.addAll(any(ShoppingItemsAddDto.class))).thenReturn(List.of());

        assertThat(fridgeItemService.consume(4L).shoppingItem()).isNull();
    }

    @Test
    void consommerUnIngredientInconnuEchoue() {
        when(fridgeItemRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> fridgeItemService.consume(99L)).isInstanceOf(EntityNotFoundException.class);
    }
}
