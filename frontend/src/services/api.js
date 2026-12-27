import axios from 'axios'
import { describeFailure } from './errors'

// L'API tourne sur la meme machine que la page : on reprend l'hote courant pour
// que l'appli marche aussi depuis un autre appareil du reseau local.
// HTTPS via Tailscale si la page est en HTTPS (evite le "Mixed Content"), sinon HTTP en LAN.
const PORT_API_HTTP = 8085
const PORT_API_HTTPS = 8385

const API_BASE_URL = window.location.protocol === 'https:'
  ? `https://${window.location.hostname}:${PORT_API_HTTPS}/api`
  : `http://${window.location.hostname}:${PORT_API_HTTP}/api`

// Delais maximum (ms) : au-dela, l'appel est abandonne avec un message clair plutot que
// de laisser l'ecran bloque sur un reseau instable. Les appels qui passent par TheMealDB,
// MyMemory ou un site de recettes ont plus de marge : le serveur enchaine plusieurs requetes
// externes (une par ingredient du frigo pour les suggestions).
export const TIMEOUTS = {
  default: 15000,
  suggestions: 90000,
  recipeDetail: 60000,
  fridgeUsage: 30000,
  import: 30000,
  photos: 60000
}

const client = axios.create({ baseURL: API_BASE_URL, timeout: TIMEOUTS.default })

// Aucun echec silencieux : chaque appel rate est journalise (appel, parametres, resultat),
// meme quand l'ecran choisit de continuer sans (favoris, mise en avant de ce qui perime...)
client.interceptors.response.use(
  response => response,
  error => {
    console.error(describeFailure(error))
    return Promise.reject(error)
  }
)

export default {
  getFridgeItems() {
    return client.get('/fridge-items').then(r => r.data)
  },
  createFridgeItem(payload) {
    return client.post('/fridge-items', payload).then(r => r.data)
  },
  updateFridgeItem(id, payload) {
    return client.put(`/fridge-items/${id}`, payload).then(r => r.data)
  },
  deleteFridgeItem(id) {
    return client.delete(`/fridge-items/${id}`)
  },
  // Ingredient fini : retire du frigo et ajoute aux courses -> { shoppingItem } (null s'il y etait deja)
  consumeFridgeItem(id) {
    return client.post(`/fridge-items/${id}/consume`).then(r => r.data)
  },
  getSuggestions(limit = 12) {
    return client.get('/recipes/suggestions', { params: { limit }, timeout: TIMEOUTS.suggestions }).then(r => r.data)
  },
  getRecipeDetail(mealId) {
    return client.get(`/recipes/${mealId}`, { timeout: TIMEOUTS.recipeDetail }).then(r => r.data)
  },
  // Ingredients du frigo qu'utilise une recette : recipeKey = "mealdb:<id>" ou "perso:<id>"
  getFridgeUsage(recipeKey) {
    return client.get('/recipes/fridge-usage', { params: { recipe: recipeKey }, timeout: TIMEOUTS.fridgeUsage }).then(r => r.data)
  },

  // Recettes perso (eventuellement Thermomix)
  getMyRecipes() {
    return client.get('/my-recipes').then(r => r.data)
  },
  getMyRecipe(id) {
    return client.get(`/my-recipes/${id}`).then(r => r.data)
  },
  createMyRecipe(payload) {
    return client.post('/my-recipes', payload).then(r => r.data)
  },
  updateMyRecipe(id, payload) {
    return client.put(`/my-recipes/${id}`, payload).then(r => r.data)
  },
  deleteMyRecipe(id) {
    return client.delete(`/my-recipes/${id}`)
  },
  // Recette lue sur la page d'un lien, non enregistree : pre-remplit le formulaire
  importRecipe(url) {
    return client.post('/my-recipes/import', { url }, { timeout: TIMEOUTS.import }).then(r => r.data)
  },

  // Notes sur une recette : recipeKey = "mealdb:<id>" ou "perso:<id>"
  getNotes(recipeKey) {
    return client.get('/recipe-notes', { params: { recipe: recipeKey } }).then(r => r.data)
  },
  addNote(recipeKey, content) {
    return client.post('/recipe-notes', { recipeKey, content }).then(r => r.data)
  },
  deleteNote(id) {
    return client.delete(`/recipe-notes/${id}`)
  },

  // Photos d'une recette realisee : liste sans les images, envoi multipart (fichiers deja reduits)
  getPhotos(recipeKey) {
    return client.get('/recipe-photos', { params: { recipe: recipeKey } }).then(r => r.data)
  },
  addPhotos(recipeKey, blobs) {
    const form = new FormData()
    form.append('recipe', recipeKey)
    blobs.forEach((blob, i) => form.append('files', blob, `photo-${i + 1}.jpg`))
    return client.post('/recipe-photos', form, { timeout: TIMEOUTS.photos }).then(r => r.data)
  },
  photoUrl(id) {
    return `${API_BASE_URL}/recipe-photos/${id}/image`
  },
  deletePhoto(id) {
    return client.delete(`/recipe-photos/${id}`)
  },

  // Favoris : { recipeKey, title, imageUrl }
  getFavorites() {
    return client.get('/favorites').then(r => r.data)
  },
  addFavorite(favorite) {
    return client.post('/favorites', favorite).then(r => r.data)
  },
  removeFavorite(recipeKey) {
    return client.delete('/favorites', { params: { recipe: recipeKey } })
  },

  // Liste de courses
  getShoppingItems() {
    return client.get('/shopping-items').then(r => r.data)
  },
  // items = [{ name, quantity, recipeTitle }] ; renvoie ceux reellement ajoutes (pas les doublons)
  addShoppingItems(items) {
    return client.post('/shopping-items', { items }).then(r => r.data)
  },
  checkShoppingItem(id, checked) {
    return client.patch(`/shopping-items/${id}`, { checked }).then(r => r.data)
  },
  deleteShoppingItem(id) {
    return client.delete(`/shopping-items/${id}`)
  },
  deleteCheckedShoppingItems() {
    return client.delete('/shopping-items/checked')
  }
}
