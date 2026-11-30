<template>
  <span class="food-image" :style="{ '--size': `${size}px` }">
    <svg v-if="iconId" class="fluent" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <use :href="`#${iconId}`" />
    </svg>
    <CategoryIcon v-else :name="food.categoryKey ?? 'autres'" />
  </span>
</template>

<script setup>
import { computed } from 'vue'
import CategoryIcon from './CategoryIcon.vue'
import { foodIconId, loadFoodIcons } from '../foodIcons'

// Visuel d'un aliment : icone Fluent Emoji de son emoji, sinon icone de sa categorie.
// Tout est dans l'appli : rien a telecharger a l'affichage.
const props = defineProps({
  food: { type: Object, required: true },
  size: { type: Number, default: 56 }
})

loadFoodIcons()
const iconId = computed(() => foodIconId(props.food.emoji))
</script>

<style scoped>
.food-image {
  display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: var(--size); height: var(--size);
}
.fluent { width: 88%; height: 88%; }
.food-image :deep(.category-icon) { width: 86%; height: 86%; }
</style>
