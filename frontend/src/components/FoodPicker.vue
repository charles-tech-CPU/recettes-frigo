<template>
  <section class="add-panel">
    <header class="add-head">
      <h3>{{ title }}</h3>
      <span class="catalog-size">{{ ALL_FOODS.length }} aliments</span>
    </header>

    <!-- Recherche : pour retrouver vite un aliment dans la grille -->
    <div class="search-box">
      <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2" />
        <path d="M16.5 16.5 L21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
      </svg>
      <input
        ref="searchInput"
        v-model="search"
        type="search"
        maxlength="80"
        autocomplete="off"
        placeholder="Retrouver un aliment : tomate, comté, pesto…"
        aria-label="Rechercher un aliment"
        @keydown.enter.prevent="addFirst"
        @keydown.esc="search = ''"
      />
      <button v-if="search" type="button" class="clear" aria-label="Effacer la recherche" @click="clearSearch">×</button>
    </div>

    <!-- Onglets : courants, tout, ou une categorie -->
    <div class="tabs" role="tablist">
      <button
        v-for="tab in TABS"
        :key="tab.key"
        type="button"
        role="tab"
        class="tab"
        :class="{ active: tab.key === tabKey }"
        :style="{ '--cat-color': tab.color }"
        :aria-selected="tab.key === tabKey"
        @click="chooseTab(tab.key)"
      >
        <CategoryIcon v-if="tab.icon" :name="tab.icon" />
        <span v-else class="tab-emoji" aria-hidden="true">{{ tab.emoji }}</span>
        {{ tab.label }}
      </button>
    </div>

    <p v-if="error" class="error" role="alert">{{ error }}</p>

    <!-- Vignettes : un tap = ajoute au frigo -->
    <div class="food-grid">
      <button
        v-for="food in visibleResults"
        :key="food.name"
        type="button"
        class="food-tile"
        :class="{ owned: inFridge(food.name), pending: pending.has(food.name) }"
        :style="{ '--cat-color': colorOf(food.categoryKey) }"
        :disabled="inFridge(food.name) || pending.has(food.name)"
        :aria-label="inFridge(food.name) ? `${food.name} : ${ownedLabel}` : `Ajouter ${food.name}`"
        @click="add(food)"
      >
        <FoodImage :food="food" :size="60" />
        <span class="tile-name">{{ food.name }}</span>
        <span v-if="inFridge(food.name)" class="tile-badge" aria-hidden="true">✓</span>
      </button>

      <button
        v-if="customName"
        type="button"
        class="food-tile custom"
        :disabled="pending.has(customName)"
        @click="addCustom"
      >
        <span class="custom-plus" aria-hidden="true">+</span>
        <span class="tile-name">Ajouter « {{ customName }} »</span>
      </button>
    </div>

    <p v-if="search && !results.length" class="hint">
      Pas dans le catalogue : touche « Ajouter « {{ customName }} » » pour l'ajouter tel quel.
    </p>
    <button v-if="hiddenCount" type="button" class="secondary more" @click="limit += PAGE">
      Voir {{ Math.min(hiddenCount, PAGE) }} de plus ({{ hiddenCount }} restants)
    </button>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import CategoryIcon from './CategoryIcon.vue'
import FoodImage from './FoodImage.vue'
import { CATEGORIES } from '../categories'
import { ALL_FOODS, catalogEntry, normalizeName, sameIngredient, searchFoods } from '../ingredients'
import { errorMessage } from '../services/errors'

// Grille d'aliments a toucher pour ajouter, sans clavier : au frigo ("Mon frigo") ou a la
// liste de courses ("Courses"). Le parent fait l'ajout : action(food) -> Promise.
const props = defineProps({
  title: { type: String, required: true },
  // Deja presents ({ name }) : coches et inactifs dans la grille
  existingItems: { type: Array, required: true },
  ownedLabel: { type: String, default: 'déjà ajouté' },
  action: { type: Function, required: true }
})

// Onglet par defaut : les aliments du quotidien, pour ajouter sans chercher
const COMMON = [
  'Tomates', 'Oignons', 'Carottes', 'Pommes de terre', 'Ail', 'Courgette', 'Poivron', 'Salade',
  'Champignons', 'Concombre', 'Brocoli', 'Épinards', 'Citron', 'Pomme', 'Banane', 'Orange',
  'Œufs', 'Lait', 'Beurre', 'Crème fraîche', 'Yaourt', 'Fromage râpé', 'Mozzarella', 'Parmesan',
  'Emmental', 'Blanc de poulet', 'Bœuf haché', 'Steak haché', 'Jambon', 'Lardons', 'Saucisse',
  'Saumon', 'Thon', 'Crevettes', 'Pâtes', 'Riz', 'Pain', 'Baguette', 'Farine', 'Sucre',
  "Huile d'olive", 'Moutarde', 'Ketchup', 'Sel', 'Poivre', 'Persil', 'Basilic', "Jus d'orange"
]
const COMMON_FOODS = COMMON.map(name => catalogEntry(name)).filter(Boolean)

const TABS = [
  { key: 'courants', label: 'Courants', emoji: '⭐', color: '#f5c451' },
  { key: 'tout', label: 'Tout', emoji: '🧺', color: '#7fd0ff' },
  ...CATEGORIES.map(c => ({ key: c.key, label: c.label, icon: c.key, color: c.color }))
]

const PAGE = 60

const searchInput = ref(null)
const tabKey = ref('courants')
const search = ref('')
const limit = ref(PAGE)
const error = ref('')
// Noms en cours d'ajout : la vignette est deja grisee pendant l'appel (reseau lent)
const pending = reactive(new Set())

const categoryFilter = computed(() => (tabKey.value === 'courants' || tabKey.value === 'tout' ? null : tabKey.value))

const results = computed(() => {
  // Une recherche depuis "Courants" porte sur tout le catalogue
  if (!search.value.trim() && tabKey.value === 'courants') return COMMON_FOODS
  return searchFoods(search.value, categoryFilter.value)
})
const visibleResults = computed(() => results.value.slice(0, limit.value))
const hiddenCount = computed(() => Math.max(0, results.value.length - limit.value))

// Texte cherche qui ne correspond exactement a aucun aliment : ajout tel quel
const customName = computed(() => {
  const typed = search.value.trim()
  if (!typed) return ''
  if (ALL_FOODS.some(food => normalizeName(food.name) === normalizeName(typed))) return ''
  return typed.charAt(0).toUpperCase() + typed.slice(1)
})

function colorOf(categoryKey) {
  return CATEGORIES.find(c => c.key === categoryKey)?.color
}

function inFridge(name) {
  return props.existingItems.some(item => sameIngredient(item.name, name))
}

function chooseTab(key) {
  tabKey.value = key
  limit.value = PAGE
}

function clearSearch() {
  search.value = ''
  limit.value = PAGE
  searchInput.value?.focus()
}

// Un tap : ajoute l'aliment (sans quantite ni date, reglables ensuite)
async function add(food) {
  if (inFridge(food.name) || pending.has(food.name)) return
  error.value = ''
  pending.add(food.name)
  try {
    await props.action(food)
    // Apres une recherche, on repart d'une grille complete pour l'aliment suivant
    if (search.value) {
      search.value = ''
      limit.value = PAGE
    }
  } catch (e) {
    error.value = errorMessage(e, `Impossible d'ajouter « ${food.name} » pour le moment.`)
  } finally {
    pending.delete(food.name)
  }
}

// Aliment hors catalogue : rangé dans la categorie de l'onglet ouvert, sinon "Autres"
function addCustom() {
  add({ name: customName.value, categoryKey: categoryFilter.value ?? 'autres', emoji: null })
}

// Entree dans la recherche : premier aliment pas encore dans le frigo, sinon l'ajout tel quel
function addFirst() {
  if (!search.value.trim()) return
  const first = results.value.find(food => !inFridge(food.name))
  if (first) add(first)
  else if (customName.value) addCustom()
}
</script>

<style scoped>
.add-panel {
  background: #1a2330; border: 1px solid #2a3644; border-radius: 14px;
  padding: 16px 18px; margin-bottom: 26px;
}
.add-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.add-head h3 { margin: 0; font-size: 17px; }
.catalog-size { font-size: 13px; color: #9fb0c0; }

/* Recherche */
.search-box { position: relative; margin: 12px 0; }
.search-icon {
  position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
  width: 20px; height: 20px; color: #9fb0c0; pointer-events: none;
}
.search-box input { width: 100%; padding-left: 44px; padding-right: 48px; font-size: 17px; }
.search-box input::-webkit-search-cancel-button { display: none; }
.clear {
  position: absolute; right: 4px; top: 50%; transform: translateY(-50%);
  min-height: 40px; width: 40px; padding: 0; font-size: 22px;
  background: transparent; border: none; color: #9fb0c0;
}
.clear:active { transform: translateY(-50%) scale(0.95); }

/* Onglets */
.tabs {
  display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px;
  scrollbar-width: thin; scroll-snap-type: x proximity;
}
.tab {
  display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; scroll-snap-align: start;
  min-height: 42px; padding: 4px 14px 4px 8px; border-radius: 999px;
  background: #22303f; border: 1px solid #37485a; color: #e6ecf1; font-size: 14px;
}
.tab :deep(.category-icon) { width: 26px; height: 26px; }
.tab-emoji { width: 26px; text-align: center; font-size: 18px; }
.tab.active {
  border-color: var(--cat-color); font-weight: 700;
  background: color-mix(in srgb, var(--cat-color) 22%, #1a2330);
}

/* Vignettes */
.food-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 10px; margin-top: 12px;
}
.food-tile {
  position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px;
  min-height: 108px; padding: 10px 6px 8px; border-radius: 14px;
  background: #22303f; border: 1px solid #37485a; color: #e6ecf1;
  transition: border-color 0.12s ease, background 0.12s ease, opacity 0.12s ease;
}
.food-tile :deep(.food-image) {
  border-radius: 12px; background: color-mix(in srgb, var(--cat-color, #7fd0ff) 14%, #1a2330);
}
.food-tile:hover:not(:disabled) {
  border-color: var(--cat-color, #7fd0ff);
  background: color-mix(in srgb, var(--cat-color, #7fd0ff) 10%, #22303f);
}
.tile-name { font-size: 13px; line-height: 1.25; text-align: center; overflow-wrap: anywhere; }
.food-tile:disabled { cursor: default; }
.food-tile.owned { opacity: 0.4; }
.food-tile.pending { opacity: 0.6; border-color: var(--cat-color, #7fd0ff); }
.tile-badge {
  position: absolute; top: 6px; right: 6px;
  display: flex; align-items: center; justify-content: center;
  width: 22px; height: 22px; border-radius: 50%; font-size: 13px; font-weight: 700;
  background: #4ade80; color: #12181f;
}
.food-tile.custom { border-style: dashed; justify-content: center; }
.custom-plus {
  display: flex; align-items: center; justify-content: center;
  width: 60px; height: 60px; border-radius: 12px; font-size: 34px;
  background: #2a3644; color: #7fd0ff;
}

.more { display: block; margin: 14px auto 0; }
.hint { margin: 10px 0 0; font-size: 13px; color: #9fb0c0; }
.error { color: #ff6b6b; margin: 8px 0 0; }

@media (max-width: 560px) {
  .add-panel { padding: 14px 12px; }
  .food-grid { grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 8px; }
}
</style>
