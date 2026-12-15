<template>
  <h2 style="margin:0">Liste de courses</h2>
  <p class="intro">
    Ce que tu as fini dans le frigo arrive ici tout seul. Coche au fur et à mesure dans le magasin,
    puis range tes achats dans le frigo d'un seul geste. Depuis une recette, le bouton 🛒 ajoute ce qui te manque.
  </p>

  <button type="button" class="picker-toggle" :class="{ secondary: pickerOpen }" :aria-expanded="pickerOpen" @click="pickerOpen = !pickerOpen">
    {{ pickerOpen ? '✕ Fermer la grille' : '➕ Ajouter des articles' }}
  </button>
  <FoodPicker
    v-if="pickerOpen"
    title="Touche un aliment pour l'ajouter aux courses"
    owned-label="déjà sur la liste"
    :existing-items="toBuy"
    :action="addFromGrid"
  />

  <LoadError v-if="loadError" :message="loadError" :retrying="loading" @retry="load" />
  <p v-if="error" class="error" role="alert">{{ error }}</p>
  <p v-if="message" class="ok">{{ message }}</p>
  <LoadingHint v-if="!loaded && !loadError">Chargement de la liste de courses…</LoadingHint>
  <p v-else-if="loaded && !items.length" class="empty-hint">
    Liste vide. Touche « Ajouter des articles », ou ajoute les ingrédients manquants depuis une recette.
  </p>

  <ul v-if="toBuy.length" class="list">
    <li v-for="item in toBuy" :key="item.id" class="article">
      <label>
        <input type="checkbox" :checked="item.checked" @change="toggle(item)" />
        <FoodImage :food="foodOf(item.name)" :size="40" />
        <span class="article-text">
          <span class="article-name">{{ item.name }}</span>
          <span v-if="item.quantity" class="article-qty">{{ item.quantity }}</span>
          <small v-if="item.recipeTitle" class="article-recipe">pour {{ item.recipeTitle }}</small>
        </span>
      </label>
      <button type="button" class="remove" :aria-label="`Retirer ${item.name}`" @click="remove(item)">✕</button>
    </li>
  </ul>

  <section v-if="bought.length" class="bought">
    <div class="bought-head">
      <h3>Dans le panier ({{ bought.length }})</h3>
      <div class="inline">
        <button type="button" :disabled="storing" @click="storeBought">
          {{ storing ? 'Rangement…' : '🧊 Ranger dans le frigo' }}
        </button>
        <button type="button" class="secondary" :disabled="storing" @click="clearBought">Retirer sans ranger</button>
      </div>
    </div>
    <ul class="list">
      <li v-for="item in bought" :key="item.id" class="article checked">
        <label>
          <input type="checkbox" :checked="item.checked" @change="toggle(item)" />
          <FoodImage :food="foodOf(item.name)" :size="40" />
          <span class="article-text">
            <span class="article-name">{{ item.name }}</span>
            <span v-if="item.quantity" class="article-qty">{{ item.quantity }}</span>
          </span>
        </label>
        <button type="button" class="remove" :aria-label="`Retirer ${item.name}`" @click="remove(item)">✕</button>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import api from '../services/api'
import FoodImage from '../components/FoodImage.vue'
import FoodPicker from '../components/FoodPicker.vue'
import { foodOf } from '../ingredients'
import { storeInFridge } from '../shopping'
import { showToast } from '../toast'
import { errorMessage } from '../services/errors'
import LoadError from '../components/LoadError.vue'
import LoadingHint from '../components/LoadingHint.vue'

const items = ref([])
const loaded = ref(false)
const loading = ref(false)
// Echec du chargement de la liste ; error = echec d'une action ponctuelle
const loadError = ref('')
const error = ref('')
const message = ref('')
// Grille d'ajout ouverte d'office quand la liste est vide (voir load)
const pickerOpen = ref(false)
const storing = ref(false)

const toBuy = computed(() => items.value.filter(i => !i.checked))
const bought = computed(() => items.value.filter(i => i.checked))

async function load() {
  loading.value = true
  try {
    items.value = await api.getShoppingItems()
    if (!loaded.value && !items.value.length) pickerOpen.value = true
    loadError.value = ''
    loaded.value = true
  } catch (e) {
    loadError.value = errorMessage(e, 'Impossible de charger la liste de courses.')
  } finally {
    loading.value = false
  }
}

// Un tap dans la grille : ajoute l'article (rien s'il est deja a acheter), avec "Annuler"
async function addFromGrid(food) {
  message.value = ''
  const added = await api.addShoppingItems([{ name: food.name, quantity: null, recipeTitle: null }])
  if (!added.length) {
    showToast(`${food.name} est déjà sur la liste`)
    return
  }
  items.value = [...items.value, ...added]
  showToast(`${food.name} ajouté aux courses`, { action: () => remove(added[0]) })
}

// Coche tout de suite a l'ecran (dans le magasin, pas le temps d'attendre), annule si l'appel echoue
async function toggle(item) {
  item.checked = !item.checked
  message.value = ''
  try {
    await api.checkShoppingItem(item.id, item.checked)
  } catch (e) {
    item.checked = !item.checked
    error.value = errorMessage(e, `Impossible de cocher « ${item.name} ».`)
  }
}

async function remove(item) {
  try {
    await api.deleteShoppingItem(item.id)
    items.value = items.value.filter(i => i.id !== item.id)
  } catch (e) {
    error.value = errorMessage(e, `Impossible de retirer « ${item.name} ».`)
  }
}

async function storeBought() {
  storing.value = true
  error.value = ''
  message.value = ''
  const articles = bought.value
  let stored = 0
  try {
    const fridgeItems = await api.getFridgeItems()
    for (const article of articles) {
      await storeInFridge(article, fridgeItems)
      await api.deleteShoppingItem(article.id)
      stored++
    }
    message.value = `${stored} article${stored > 1 ? 's' : ''} rangé${stored > 1 ? 's' : ''} dans le frigo.`
  } catch (e) {
    error.value = stored
      ? errorMessage(e, `${stored} article(s) rangé(s), puis une erreur : réessaie pour les autres.`)
      : errorMessage(e, 'Impossible de ranger les achats dans le frigo pour le moment.')
  } finally {
    storing.value = false
    await load()
  }
}

async function clearBought() {
  try {
    await api.deleteCheckedShoppingItems()
    await load()
  } catch (e) {
    error.value = errorMessage(e, 'Impossible de retirer les articles cochés.')
  }
}

onMounted(load)
</script>

<style scoped>
.intro { color: #9fb0c0; }
.picker-toggle { display: block; width: 100%; min-height: 52px; margin: 14px 0 16px; font-size: 16px; font-weight: 700; }
.error { color: #ff6b6b; }
.ok { color: #4ade80; }

.list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.article {
  display: flex; align-items: center; gap: 10px;
  padding: 6px 8px 6px 14px; border-radius: 12px;
  background: #1a2330; border: 1px solid #2a3644;
}
.article label { flex: 1; display: flex; align-items: center; gap: 14px; margin: 0; cursor: pointer; min-height: 48px; }
.article input[type="checkbox"] { width: 26px; height: 26px; min-height: 0; flex-shrink: 0; accent-color: #4ade80; }
.article-text { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; color: #e6ecf1; font-size: 16px; }
.article-name { font-weight: 600; }
.article-qty { color: #4ade80; font-size: 14px; }
.article-recipe { width: 100%; color: #9fb0c0; font-size: 12px; }
.article.checked .article-name { text-decoration: line-through; color: #9fb0c0; }
.article.checked .food-image { opacity: 0.5; }
.remove { flex-shrink: 0; width: 44px; min-height: 44px; padding: 0; background: transparent; border-color: #37485a; color: #9fb0c0; }

.bought { margin-top: 26px; }
.bought-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
.bought-head h3 { margin: 0; }
</style>
