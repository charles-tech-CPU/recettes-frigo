import { reactive } from 'vue'
import api from './services/api'
import { errorMessage } from './services/errors'

// Recettes favorites, partagees par tous les ecrans : chargees une fois, tenues a jour
// a chaque ajout/retrait. Une recette = { key: "mealdb:<id>" | "perso:<id>", title, imageUrl }.
// error : echec du chargement (affiche dans "Mes recettes", le reste de l'appli marche sans)
const state = reactive({ list: [], loaded: false, loading: false, error: '' })
let loading = null

function ensureLoaded() {
  if (state.loaded || loading) return loading
  state.loading = true
  loading = api.getFavorites()
    .then(list => {
      state.list = list
      state.loaded = true
      state.error = ''
    })
    .catch(e => {
      // appel deja journalise par le client API ; on reessaiera au prochain ecran
      state.error = errorMessage(e, 'Impossible de charger tes favoris.')
    })
    .finally(() => {
      loading = null
      state.loading = false
    })
  return loading
}

function isFavorite(key) {
  return state.list.some(f => f.recipeKey === key)
}

async function toggle(recipe) {
  if (isFavorite(recipe.key)) {
    await api.removeFavorite(recipe.key)
    state.list = state.list.filter(f => f.recipeKey !== recipe.key)
  } else {
    const favorite = await api.addFavorite({ recipeKey: recipe.key, title: recipe.title, imageUrl: recipe.imageUrl ?? null })
    state.list = [favorite, ...state.list]
  }
}

export function useFavorites() {
  ensureLoaded()
  return { favorites: state, isFavorite, toggle, reloadFavorites: ensureLoaded }
}
